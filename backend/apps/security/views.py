import hmac
import hashlib
import logging

from django.conf import settings
from django.contrib.auth import authenticate
from rest_framework import status, serializers
from rest_framework.authtoken.models import Token
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response

from apps.core.serializers import UserSerializer
from .models import SecurityEvent, BlockedIP

logger = logging.getLogger("security")


class SecurityEventSerializer(serializers.ModelSerializer):
    class Meta:
        model = SecurityEvent
        fields = "__all__"


class BlockedIPSerializer(serializers.ModelSerializer):
    class Meta:
        model = BlockedIP
        fields = "__all__"


@api_view(["POST"])
@permission_classes([AllowAny])
def soc_login(request):
    email = request.data.get("email", "").strip().lower()
    password = request.data.get("password", "")

    if not email or not password:
        return Response(
            {"detail": "Email and password are required."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    user = authenticate(request, username=email, password=password)

    if not user:
        return Response(
            {"detail": "Invalid SOC credentials."},
            status=status.HTTP_401_UNAUTHORIZED,
        )

    if user.role not in ["staff", "admin"] and not user.is_staff and not user.is_superuser:
        return Response(
            {"detail": "Access denied. SOC analysts only."},
            status=status.HTTP_403_FORBIDDEN,
        )

    token, _ = Token.objects.get_or_create(user=user)

    return Response({
        "token": token.key,
        "user": UserSerializer(user).data,
    })


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def soc_logout(request):
    if hasattr(request.user, "auth_token"):
        request.user.auth_token.delete()
    return Response({"detail": "SOC logout successful."})


@api_view(["GET"])
@permission_classes([AllowAny])
def recent_events(request):
    limit = min(int(request.query_params.get("limit", 50)), 200)
    events = SecurityEvent.objects.all()[:limit]
    return Response(SecurityEventSerializer(events, many=True).data)


@api_view(["GET"])
@permission_classes([AllowAny])
def blocked_ips(request):
    blocks = BlockedIP.objects.filter(is_active=True)
    return Response(BlockedIPSerializer(blocks, many=True).data)


@api_view(["GET"])
@permission_classes([AllowAny])
def event_stats(request):
    from django.db.models import Count
    from django.utils import timezone
    from datetime import timedelta

    since = timezone.now() - timedelta(hours=24)
    total = SecurityEvent.objects.filter(occurred_at__gte=since).count()
    by_severity = (
        SecurityEvent.objects.filter(occurred_at__gte=since)
        .values("severity")
        .annotate(count=Count("id"))
    )
    by_type = (
        SecurityEvent.objects.filter(occurred_at__gte=since)
        .values("attack_type")
        .annotate(count=Count("id"))
        .order_by("-count")[:5]
    )
    blocked_count = BlockedIP.objects.filter(is_active=True).count()

    return Response({
        "total_events_24h": total,
        "blocked_ips": blocked_count,
        "by_severity": list(by_severity),
        "top_attack_types": list(by_type),
    })


@api_view(["POST"])
@permission_classes([AllowAny])
def receive_block_command(request):
    secret = getattr(settings, "SOC_BLOCK_WEBHOOK_SECRET", "")
    if secret:
        signature = request.headers.get("X-SOC-Signature", "")
        body = request.body
        expected = hmac.new(secret.encode(), body, hashlib.sha256).hexdigest()
        if not hmac.compare_digest(f"sha256={expected}", signature):
            return Response({"detail": "Invalid signature."}, status=status.HTTP_403_FORBIDDEN)

    ip = request.data.get("ip_address")
    reason = request.data.get("reason", "SOC platform block directive")
    sev = request.data.get("severity", "high")

    if not ip:
        return Response({"detail": "ip_address is required."}, status=status.HTTP_400_BAD_REQUEST)

    obj, created = BlockedIP.objects.update_or_create(
        ip_address=ip,
        defaults={
            "reason": reason,
            "severity": sev,
            "is_active": True,
            "source": "soc_platform",
        },
    )
    logger.info(f"IP block received from SOC: {ip} reason={reason}")
    return Response({"status": "blocked", "ip": ip, "created": created})


@api_view(["POST"])
@permission_classes([AllowAny])
def unblock_ip(request):
    ip = request.data.get("ip_address")
    if not ip:
        return Response({"detail": "ip_address is required."}, status=400)
    BlockedIP.objects.filter(ip_address=ip).update(is_active=False)
    return Response({"status": "unblocked", "ip": ip})

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response


@api_view(["GET"])
@permission_classes([AllowAny])
def attack_map_data(request):
    demo_attacks = [
        {
            "ip": "185.220.101.1",
            "country": "Germany",
            "lat": 52.52,
            "lng": 13.40,
            "attack_type": "Brute Force",
            "severity": "high",
            "timestamp": "2026-04-12 10:32:11",
        },
        {
            "ip": "45.83.12.90",
            "country": "Russia",
            "lat": 55.75,
            "lng": 37.61,
            "attack_type": "SQL Injection",
            "severity": "critical",
            "timestamp": "2026-04-12 10:33:48",
        },
        {
            "ip": "103.21.244.0",
            "country": "India",
            "lat": 28.61,
            "lng": 77.20,
            "attack_type": "XSS Attempt",
            "severity": "medium",
            "timestamp": "2026-04-12 10:35:03",
        },
        {
            "ip": "102.89.45.2",
            "country": "Nigeria",
            "lat": 9.08,
            "lng": 7.53,
            "attack_type": "Credential Stuffing",
            "severity": "high",
            "timestamp": "2026-04-12 10:36:21",
        },
        {
            "ip": "200.10.5.9",
            "country": "Brazil",
            "lat": -15.79,
            "lng": -47.88,
            "attack_type": "Suspicious Scan",
            "severity": "low",
            "timestamp": "2026-04-12 10:37:44",
        },
    ]
    return Response(demo_attacks)

from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from .models import BlockedIP

# 🔴 BLOCK IP
@api_view(["POST"])
def receive_block_command(request):
    ip = request.data.get("ip_address")
    reason = request.data.get("reason", "")
    severity = request.data.get("severity", "high")

    if not ip:
        return Response({"error": "IP required"}, status=400)

    obj, created = BlockedIP.objects.get_or_create(
        ip_address=ip,
        defaults={
            "reason": reason,
            "severity": severity
        }
    )

    return Response({
        "message": "IP blocked",
        "ip": ip
    })


# 🟢 UNBLOCK IP
@api_view(["POST"])
def unblock_ip(request):
    ip = request.data.get("ip_address")

    if not ip:
        return Response({"error": "IP required"}, status=400)

    BlockedIP.objects.filter(ip_address=ip).delete()

    return Response({
        "message": "IP unblocked",
        "ip": ip
    })


# 📊 GET BLOCKED LIST (SOC uchun)
@api_view(["GET"])
def get_blocked_ips(request):
    ips = BlockedIP.objects.all().values(
        "ip_address", "reason", "severity", "created_at"
    )
    return Response(list(ips))