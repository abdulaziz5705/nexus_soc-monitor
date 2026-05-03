import logging
from django.conf import settings
from apps.security.models import SecurityEvent
from apps.security.detectors import sqli, xss, traversal, cmd_injection, brute_force, useragent

logger = logging.getLogger("security")

# Paths that should never generate events (noise reduction)
IGNORED_PATHS = {"/favicon.ico", "/static/", "/media/", "/healthz/"}


class EventBuilder:
    """
    Orchestrates all detectors against a single request.
    Returns a SecurityEvent instance (unsaved) if a threat is detected, else None.
    """

    def __init__(self, request, ip: str, status_code: int = 200):
        self.request = request
        self.ip = ip
        self.status_code = status_code
        self.path = request.path
        self.method = request.method
        self.query_string = request.META.get("QUERY_STRING", "")
        self.user_agent = request.META.get("HTTP_USER_AGENT", "")
        self.body_excerpt = self._get_body_excerpt()

    def _get_body_excerpt(self) -> str:
        try:
            if self.request.method in ("POST", "PUT", "PATCH"):
                body = self.request.body.decode("utf-8", errors="replace")
                return body[:500]
        except Exception:
            pass
        return ""

    def _build_combined_payload(self) -> str:
        return f"{self.path} {self.query_string} {self.body_excerpt}"

    def analyze(self):
        # Skip noise paths
        for ignored in IGNORED_PATHS:
            if self.path.startswith(ignored):
                return None

        payload = self._build_combined_payload()
        result = None

        # Run detectors in priority order
        checks = [
            lambda: traversal.detect(self.path, self.query_string),
            lambda: sqli.detect(payload),
            lambda: cmd_injection.detect(payload),
            lambda: xss.detect(payload),
            lambda: useragent.detect(self.user_agent),
            lambda: brute_force.detect(
                self.ip,
                window_seconds=getattr(settings, "BRUTE_FORCE_WINDOW_SECONDS", 60),
                threshold=getattr(settings, "BRUTE_FORCE_THRESHOLD", 5),
            ) if self.path.endswith("/login/") else None,
        ]

        for check in checks:
            try:
                r = check()
                if r and r.detected:
                    result = r
                    break  # Use the highest-priority detection
            except Exception as exc:
                logger.warning(f"Detector error: {exc}")

        if result and result.detected:
            user_id = None
            if hasattr(self.request, "user") and self.request.user.is_authenticated:
                user_id = self.request.user.id

            event = SecurityEvent(
                source_ip=self.ip,
                method=self.method,
                path=self.path,
                query_string=self.query_string[:500],
                body_excerpt=self.body_excerpt[:500],
                user_agent=self.user_agent[:500],
                attack_type=result.attack_type,
                severity=result.severity,
                confidence=result.confidence,
                block_recommended=result.block_recommended,
                honeypot_triggered=False,
                response_status=self.status_code,
                user_id=user_id,
            )
            return event

        return None
