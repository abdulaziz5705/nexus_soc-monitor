from django.utils import timezone
from datetime import timedelta
from .sqli import DetectionResult


def detect(ip: str, window_seconds: int = 60, threshold: int = 5) -> DetectionResult:
    """
    Detects brute force by counting failed login attempts from an IP
    within the rolling time window.
    """
    try:
        from apps.security.models import LoginAttempt
        since = timezone.now() - timedelta(seconds=window_seconds)
        fail_count = LoginAttempt.objects.filter(
            ip_address=ip,
            success=False,
            attempted_at__gte=since,
        ).count()

        if fail_count >= threshold:
            confidence = min(0.70 + (fail_count - threshold) * 0.05, 0.99)
            return DetectionResult(
                detected=True,
                attack_type="brute_force",
                confidence=round(confidence, 2),
                evidence=f"{fail_count} failed attempts in {window_seconds}s",
                severity="high",
                block_recommended=fail_count >= threshold * 2,
            )
    except Exception:
        pass

    return DetectionResult(detected=False, attack_type="", confidence=0.0, evidence="")
