from django.urls import path
from . import views

urlpatterns = [
    path("login/", views.soc_login, name="soc-login"),
    path("logout/", views.soc_logout, name="soc-logout"),

    path("events/", views.recent_events, name="security-events"),
    path("events/stats/", views.event_stats, name="security-stats"),
    path("blocked/", views.blocked_ips, name="blocked-ips"),
    path("attack-map/", views.attack_map_data, name="attack-map"),

    path("webhook/block/", views.receive_block_command, name="block-webhook"),
    path("webhook/unblock/", views.unblock_ip, name="unblock-webhook"),

    path("webhook/block/", views.receive_block_command),
    path("webhook/unblock/", views.unblock_ip),
    path("blocked/", views.get_blocked_ips),

]