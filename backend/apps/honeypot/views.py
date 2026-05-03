import logging
from django.http import HttpResponse
from django.views import View
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_exempt

from apps.security.models import SecurityEvent, HoneypotHit

logger = logging.getLogger("security")

HONEYPOT_SEVERITY = {
    "env_file": "critical",
    "django_admin": "medium",
    "wordpress": "medium",
    "phpmyadmin": "high",
    "backup_file": "critical",
    "php_config": "high",
    "debug_route": "high",
    "api_admin_dump": "critical",
    "git_config": "critical",
    "aws_credentials": "critical",
}


@method_decorator(csrf_exempt, name="dispatch")
class HoneypotView(View):
    trap = "unknown"

    def setup(self, request, *args, **kwargs):
        super().setup(request, *args, **kwargs)
        self.trap = kwargs.pop("trap", "unknown")

    def dispatch(self, request, *args, **kwargs):
        ip = self._get_ip(request)
        severity = HONEYPOT_SEVERITY.get(self.trap, "medium")

        logger.warning(
            f"HONEYPOT HIT: trap={self.trap} ip={ip} "
            f"path={request.path} ua={request.META.get('HTTP_USER_AGENT', '')[:80]}"
        )

        # Create SecurityEvent
        event = SecurityEvent.objects.create(
            source_ip=ip,
            method=request.method,
            path=request.path,
            query_string=request.META.get("QUERY_STRING", "")[:500],
            body_excerpt="",
            user_agent=request.META.get("HTTP_USER_AGENT", "")[:500],
            attack_type="honeypot",
            severity=severity,
            confidence=1.0,
            block_recommended=True,
            honeypot_triggered=True,
            response_status=404,
        )

        # Create HoneypotHit record
        HoneypotHit.objects.create(
            ip_address=ip,
            path=request.path,
            method=request.method,
            user_agent=request.META.get("HTTP_USER_AGENT", "")[:500],
            security_event=event,
        )

        # Dispatch to SOC
        try:
            from tasks.security_tasks import send_event_to_soc
            send_event_to_soc.delay(str(event.id))
        except Exception:
            from apps.security.services.soc_sender import SOCSender
            SOCSender().send(event)

        # Return believable 404 (don't tip off the attacker)
        return HttpResponse(
            "<html><body><h1>Not Found</h1><p>The requested URL was not found on this server.</p></body></html>",
            status=404,
            content_type="text/html",
        )

    def _get_ip(self, request) -> str:
        forwarded = request.META.get("HTTP_X_FORWARDED_FOR")
        if forwarded:
            return forwarded.split(",")[0].strip()
        return request.META.get("REMOTE_ADDR", "0.0.0.0")
