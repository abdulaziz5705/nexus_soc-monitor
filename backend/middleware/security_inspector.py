import threading
import logging
from django.http import HttpResponse
from django.template.loader import render_to_string

logger = logging.getLogger("security")


class SecurityInspectorMiddleware:
    """
    Inspects every request for security threats.
    - Blocks IPs on the blocklist immediately (synchronous)
    - Runs attack detection synchronously to ensure it always works
    """

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        ip = self._get_client_ip(request)

        # 1. Check if IP is blocked BEFORE processing request
        if self._is_blocked(ip):
            logger.warning(f"Blocked IP attempted access: {ip} -> {request.path}")
            try:
                html = render_to_string("errors/403_blocked.html", {"ip": ip})
            except Exception:
                html = f"""
                <html>
                <head><title>403 - Kirish Taqiqlangan</title></head>
                <body style="background:#0a0f1a;color:#fff;font-family:monospace;text-align:center;padding:80px 20px;">
                  <h1 style="color:#ef4444;">&#x1F6AB; Kirishingiz Bloklangan</h1>
                  <p>Sizning IP manzilingiz (<strong style="color:#f87171;">{ip}</strong>) xavfsizlik tizimi tomonidan bloklandi.</p>
                  <p style="color:#6b7280;font-size:13px;">Ushbu hodisa qayd etildi va SOC platformasiga yuborildi.</p>
                </body>
                </html>
                """
            return HttpResponse(html, status=403, content_type="text/html")

        # 2. Process the request normally
        response = self.get_response(request)

        # 3. Run security analysis synchronously — never gets lost
        try:
            self._analyze_request(request, ip, response.status_code)
        except Exception as exc:
            logger.error(f"Security analysis error: {exc}", exc_info=True)

        return response

    def _is_blocked(self, ip: str) -> bool:
        try:
            from apps.security.models import BlockedIP
            return BlockedIP.objects.filter(ip_address=ip, is_active=True).exists()
        except Exception:
            return False

    def _analyze_request(self, request, ip: str, status_code: int):
        """Run all detectors against this request and save event if threat found."""
        try:
            from apps.security.services.event_builder import EventBuilder
            builder = EventBuilder(request, ip, status_code)
            event = builder.analyze()

            if event:
                event.save()
                logger.info(
                    f"[SECURITY EVENT] {event.attack_type.upper()} | "
                    f"severity={event.severity} | ip={ip} | path={request.path} | "
                    f"confidence={event.confidence:.0%}"
                )

                # Try to send to SOC
                try:
                    from apps.security.services.soc_sender import SOCSender
                    SOCSender().send(event)
                except Exception as soc_err:
                    logger.error(f"SOC send failed: {soc_err}")

                # Send Telegram alert (non-blocking thread)
                try:
                    from apps.security.services.telegram_alert import send_telegram_alert
                    threading.Thread(
                        target=send_telegram_alert,
                        args=(event,),
                        daemon=True
                    ).start()
                except Exception as tg_err:
                    logger.error(f"Telegram alert failed: {tg_err}")

        except Exception as exc:
            logger.error(f"_analyze_request error: {exc}", exc_info=True)

    def _get_client_ip(self, request) -> str:
        """
        Real IP manzilini olish.
        VM / reverse proxy orqali kelganda X-Forwarded-For headerini tekshiradi.
        127.0.0.1 bo'lsa, boshqa headerlardan real IP qidiradi.
        """
        # 1. X-Forwarded-For — nginx/proxy orqasidagi real IP
        forwarded = request.META.get("HTTP_X_FORWARDED_FOR", "")
        if forwarded:
            ip = forwarded.split(",")[0].strip()
            if ip and ip not in ("127.0.0.1", "::1"):
                return ip

        # 2. X-Real-IP — nginx proxy_set_header X-Real-IP $remote_addr
        real_ip = request.META.get("HTTP_X_REAL_IP", "").strip()
        if real_ip and real_ip not in ("127.0.0.1", "::1"):
            return real_ip

        # 3. CF-Connecting-IP — Cloudflare orqali kelganda
        cf_ip = request.META.get("HTTP_CF_CONNECTING_IP", "").strip()
        if cf_ip:
            return cf_ip

        # 4. REMOTE_ADDR — to'g'ridan-to'g'ri ulanish
        return request.META.get("REMOTE_ADDR", "0.0.0.0")