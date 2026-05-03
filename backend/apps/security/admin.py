from django.contrib import admin
from .models import SecurityEvent, BlockedIP


@admin.register(SecurityEvent)
class SecurityEventAdmin(admin.ModelAdmin):
    list_display = ("id", "attack_type", "severity", "source_ip", "occurred_at")
    list_filter = ("severity", "attack_type", "occurred_at")
    search_fields = ("attack_type", "source_ip", "message")
    ordering = ("-occurred_at",)


@admin.register(BlockedIP)
class BlockedIPAdmin(admin.ModelAdmin):
    list_display = ("id", "ip_address", "severity", "is_active")
    list_filter = ("severity", "is_active")
    search_fields = ("ip_address", "reason")
    ordering = ("-id",)