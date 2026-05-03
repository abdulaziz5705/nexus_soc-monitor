from rest_framework import serializers
from .models import Category, Product, Order, OrderItem


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ["id", "name", "slug", "description"]


class ProductSerializer(serializers.ModelSerializer):
    category = CategorySerializer(read_only=True)
    category_id = serializers.PrimaryKeyRelatedField(
        queryset=Category.objects.all(),
        source="category",
        write_only=True,
        required=False,
    )
    image = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = [
            "id",
            "category",
            "category_id",
            "name",
            "slug",
            "description",
            "price",
            "stock",
            "image",
            "image_url",
            "sku",
            "is_active",
            "created_at",
        ]
        read_only_fields = ["id", "created_at", "image"]

    def get_image(self, obj):
        request = self.context.get("request")

        # 1. uploaded image bo‘lsa shu ustun
        if hasattr(obj, "image") and obj.image:
            if request:
                return request.build_absolute_uri(obj.image.url)
            return obj.image.url

        # 2. fallback sifatida image_url
        if obj.image_url:
            return obj.image_url

        return None


class OrderItemSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source="product.name", read_only=True)

    class Meta:
        model = OrderItem
        fields = ["id", "product", "product_name", "quantity", "unit_price"]


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    user_email = serializers.CharField(source="user.email", read_only=True)

    class Meta:
        model = Order
        fields = [
            "id",
            "user_email",
            "status",
            "total",
            "shipping_address",
            "notes",
            "items",
            "placed_at",
        ]
        read_only_fields = ["id", "user_email", "placed_at"]


class CreateOrderSerializer(serializers.Serializer):
    items = serializers.ListField(child=serializers.DictField())
    shipping_address = serializers.CharField(required=False, default="")
    notes = serializers.CharField(required=False, default="")