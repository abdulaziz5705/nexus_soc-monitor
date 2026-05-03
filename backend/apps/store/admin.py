from django.contrib import admin
from django.utils.html import format_html
from .models import Category, Product

@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ("id", "name", "slug")
    search_fields = ("name", "slug")
    prepopulated_fields = {"slug": ("name",)}


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ("id", "image_preview", "name", "category", "sku", "price", "stock", "is_active")
    list_filter = ("is_active", "category")
    search_fields = ("name", "sku", "description")
    prepopulated_fields = {"slug": ("name",)}

    def image_preview(self, obj):
        if getattr(obj, "image", None):
            return format_html('<img src="{}" width="45" height="45" style="border-radius:8px; object-fit:cover;" />', obj.image.url)
        return "No image"

    image_preview.short_description = "Preview"