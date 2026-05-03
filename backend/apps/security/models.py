import uuid
from django.db import models


class SecurityEvent(models.Model):
    SEVERITY_CHOICES = [
        ("low", "Low"),
        ("medium", "Medium"),
        ("high", "High"),
        ("critical", "Critical"),
    ]

    ATTACK_TYPE_CHOICES = [
        ("sql_injection", "SQL Injection"),
        ("xss", "Cross-Site Scripting"),
        ("brute_force", "Brute Force"),
        ("path_traversal", "Path Traversal"),
        ("command_injection", "Command Injection"),
        ("honeypot", "Honeypot Probe"),
        ("suspicious_ua", "Suspicious User-Agent"),
        ("suspicious_upload", "Suspicious Upload"),
        ("idor_probe", "IDOR Probe"),
        ("rate_limit", "Rate Limit Violation"),
        ("unknown", "Unknown"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    correlation_id = models.UUIDField(default=uuid.uuid4, editable=False)
    occurred_at = models.DateTimeField(auto_now_add=True)
    source_ip = models.GenericIPAddressField()
    method = models.CharField(max_length=10)
    path = models.CharField(max_length=1000)
    query_string = models.TextField(blank=True, default="")
    body_excerpt = models.TextField(blank=True, default="")
    user_agent = models.TextField(blank=True, default="")
    attack_type = models.CharField(max_length=50, choices=ATTACK_TYPE_CHOICES)
    severity = models.CharField(max_length=20, choices=SEVERITY_CHOICES)
    confidence = models.FloatField(default=0.0)
    block_recommended = models.BooleanField(default=False)
    honeypot_triggered = models.BooleanField(default=False)
    response_status = models.PositiveIntegerField(default=200)
    user_id = models.UUIDField(null=True, blank=True)
    sent_to_soc = models.BooleanField(default=False)
    sent_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-occurred_at"]
        indexes = [
            models.Index(fields=["source_ip"]),
            models.Index(fields=["attack_type"]),
            models.Index(fields=["severity"]),
            models.Index(fields=["occurred_at"]),
        ]

    def __str__(self):
        return f"{self.attack_type} from {self.source_ip} [{self.severity}]"


class BlockedIP(models.Model):
    SOURCE_CHOICES = [
        ("soc_platform", "SOC Platform"),
        ("auto", "Auto-detected"),
        ("manual", "Manual"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    ip_address = models.GenericIPAddressField(unique=True)
    reason = models.TextField()
    severity = models.CharField(max_length=20, default="high")
    blocked_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField(null=True, blank=True)
    is_active = models.BooleanField(default=True)
    source = models.CharField(max_length=30, choices=SOURCE_CHOICES, default="soc_platform")

    class Meta:
        ordering = ["-blocked_at"]

    def __str__(self):
        return f"Blocked: {self.ip_address} ({self.reason[:50]})"


class LoginAttempt(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    ip_address = models.GenericIPAddressField()
    username = models.CharField(max_length=254)
    success = models.BooleanField()
    user_agent = models.TextField(blank=True, default="")
    attempted_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-attempted_at"]
        indexes = [models.Index(fields=["ip_address", "attempted_at"])]

    def __str__(self):
        result = "OK" if self.success else "FAIL"
        return f"Login {result}: {self.username} from {self.ip_address}"


class HoneypotHit(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    ip_address = models.GenericIPAddressField()
    path = models.CharField(max_length=500)
    method = models.CharField(max_length=10)
    user_agent = models.TextField(blank=True, default="")
    hit_at = models.DateTimeField(auto_now_add=True)
    security_event = models.OneToOneField(
        SecurityEvent, on_delete=models.SET_NULL, null=True, blank=True, related_name="honeypot_hit"
    )

    class Meta:
        ordering = ["-hit_at"]

    def __str__(self):
        return f"Honeypot: {self.ip_address} -> {self.path}"

