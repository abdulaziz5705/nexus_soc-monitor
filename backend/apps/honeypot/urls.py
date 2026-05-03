from django.urls import path
from .views import HoneypotView

urlpatterns = [
    path(".env",                    HoneypotView.as_view(), {"trap": "env_file"}),
    path(".git/config",             HoneypotView.as_view(), {"trap": "git_config"}),
    path("wp-login.php",            HoneypotView.as_view(), {"trap": "wordpress"}),
    path("wp-admin/",               HoneypotView.as_view(), {"trap": "wordpress"}),
    path("phpmyadmin/",             HoneypotView.as_view(), {"trap": "phpmyadmin"}),
    path("pma/",                    HoneypotView.as_view(), {"trap": "phpmyadmin"}),
    path("backup.zip",              HoneypotView.as_view(), {"trap": "backup_file"}),
    path("backup.sql",              HoneypotView.as_view(), {"trap": "backup_file"}),
    path("db.sql",                  HoneypotView.as_view(), {"trap": "backup_file"}),
    path("config.php",              HoneypotView.as_view(), {"trap": "php_config"}),
    path("_debug/",                 HoneypotView.as_view(), {"trap": "debug_route"}),
    path("console/",                HoneypotView.as_view(), {"trap": "debug_route"}),
    path("aws/credentials",         HoneypotView.as_view(), {"trap": "aws_credentials"}),
    path(".aws/credentials",        HoneypotView.as_view(), {"trap": "aws_credentials"}),
    path("api/v1/admin/dump/",      HoneypotView.as_view(), {"trap": "api_admin_dump"}),
    path("admin/login/",            HoneypotView.as_view(), {"trap": "django_admin"}),
]
