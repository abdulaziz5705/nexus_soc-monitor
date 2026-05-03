import logging
import requests
from django.conf import settings

logger = logging.getLogger("security")

# Hujum turlari o'zbekcha/aniq nomi
ATTACK_NAMES = {
    "sql_injection": "SQL Injection",
    "xss": "XSS (Cross-Site Scripting)",
    "brute_force": "Brute Force (Ko'p urinish)",
    "path_traversal": "Path Traversal",
    "command_injection": "Command Injection",
    "honeypot_trigger": "Honeypot Qo'zg'atildi",
    "honeypot": "Honeypot Qo'zg'atildi",
    "suspicious_ua": "Shubhali User-Agent",
    "suspicious_upload": "Shubhali Fayl Yuklash",
    "idor_probe": "IDOR Zaifligi",
    "rate_limit": "Rate Limit Buzilishi",
    "unknown": "Noma'lum Hujum",
}

# Jiddiylik darajasi emoji
SEVERITY_EMOJI = {
    "low": "🟡",
    "medium": "🟠",
    "high": "🔴",
    "critical": "🚨",
}


def send_telegram_alert(event) -> bool:
    """
    SecurityEvent obyektini qabul qiladi va faqat HUJUM DETECT bo'lganda
    Telegram'ga alert yuboradi.

    .env:
      TELEGRAM_BOT_TOKEN=...
      TELEGRAM_CHAT_ID=...
    """
    bot_token ='8783739791:AAGEuaz8U3Nt0aA2VMUfSGHCdnhd5Xsl2eQ'
    chat_id =5058509646

    if not bot_token or not chat_id:
      logger.warning("Telegram bot sozlanmagan: TELEGRAM_BOT_TOKEN yoki TELEGRAM_CHAT_ID yo'q.")
      return False

    attack_type = getattr(event, "attack_type", "unknown") or "unknown"
    severity = (getattr(event, "severity", "medium") or "medium").lower()
    source_ip = getattr(event, "source_ip", "Unknown")
    occurred_at = getattr(event, "occurred_at", None)
    method = getattr(event, "method", "GET")
    path = getattr(event, "path", "/")
    query_string = getattr(event, "query_string", "") or ""
    body_excerpt = getattr(event, "body_excerpt", "") or ""
    confidence = getattr(event, "confidence", None)

    attack_name = ATTACK_NAMES.get(attack_type, attack_type)
    sev_emoji = SEVERITY_EMOJI.get(severity, "⚠️")

    if confidence is None:
        confidence_text = "Noma'lum"
    else:
        try:
            confidence_text = f"{float(confidence) * 100:.0f}%"
        except Exception:
            confidence_text = "Noma'lum"

    country = _get_country(source_ip)

    time_text = (
        occurred_at.strftime("%Y-%m-%d %H:%M:%S")
        if occurred_at else
        "Noma'lum"
    )

    text = (
        f"{sev_emoji} <b>XAVFSIZLIK HODISASI</b>\n"
        f"{'─' * 18}\n"
        f"🌐 <b>IP manzil:</b> <code>{source_ip}</code>\n"
        f"🗺 <b>Davlat:</b> {country}\n"
        f"⚔️ <b>Hujum turi:</b> {attack_name}\n"
        f"📊 <b>Jiddiylik:</b> {severity.upper()}\n"
        f"🎯 <b>Ishonchlilik:</b> {confidence_text}\n"
        f"🔗 <b>So'rov:</b> <code>{method} {path}</code>\n"
        f"🕐 <b>Vaqt:</b> {time_text}\n"
    )

    if query_string:
        text += f"📝 <b>Query:</b> <code>{query_string[:200]}</code>\n"

    if body_excerpt:
        text += f"📦 <b>Body:</b> <code>{body_excerpt[:200]}</code>\n"

    url = f"https://api.telegram.org/bot{bot_token}/sendMessage"
    payload = {
        "chat_id": chat_id,
        "text": text,
        "parse_mode": "HTML",
    }

    try:
        resp = requests.post(url, json=payload, timeout=8)
        resp.raise_for_status()
        logger.info("Telegram alert yuborildi: %s / %s", source_ip, attack_type)
        return True
    except requests.Timeout:
        logger.error("Telegram: timeout")
    except requests.ConnectionError:
        logger.error("Telegram: ulanish xatosi")
    except requests.HTTPError as exc:
        logger.error("Telegram HTTP xatosi: %s / body=%s", exc, getattr(resp, "text", ""))
    except Exception as exc:
        logger.exception("Telegram: kutilmagan xato: %s", exc)

    return False


def _get_country(ip: str) -> str:
    """GeoIP orqali davlatni aniqlaydi. Ishlamasa 'Noma'lum' qaytaradi."""
    try:
        from apps.security.services.geoip_service import get_country_for_ip
        return get_country_for_ip(ip) or "Noma'lum"
    except Exception:
        pass

    try:
        resp = requests.get(f"http://ip-api.com/json/{ip}?fields=country", timeout=3)
        data = resp.json()
        return data.get("country", "Noma'lum")
    except Exception:
        return "Noma'lum"