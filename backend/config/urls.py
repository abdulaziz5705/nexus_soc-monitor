from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path("django-admin/", admin.site.urls),
    path("api/auth/", include("apps.core.urls")),
    path("api/store/", include("apps.store.urls")),
    path("api/reviews/", include("apps.reviews.urls")),
    path("api/uploads/", include("apps.uploads.urls")),
    path("api/security/", include("apps.security.urls")),
    path("", include("apps.honeypot.urls")),
    path("api/security/", include("apps.security.urls")),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
