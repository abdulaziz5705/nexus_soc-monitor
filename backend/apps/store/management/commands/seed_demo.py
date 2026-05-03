# import random
# from django.core.management.base import BaseCommand
# from apps.store.models import Category, Product
# from apps.core.models import User, Profile
#
#
# CATEGORIES = [
#     ("Electronics", "electronics", "Enterprise hardware, accessories, and connected infrastructure."),
#     ("Office Supplies", "office-supplies", "Operational equipment for modern office teams."),
#     ("Industrial Parts", "industrial-parts", "Physical components used in technical environments."),
#     ("Software Licenses", "software-licenses", "Commercial software and security subscriptions."),
#     ("Networking", "networking", "Connectivity, routing, and switching equipment."),
#     ("Security", "security", "Security-focused devices and operational tooling."),
# ]
#
# PRODUCTS = [
#     ("Enterprise SSD 2TB", "electronics", "High-performance NVMe SSD for enterprise workloads.", 299.99),
#     ("Managed Network Switch 24-Port", "networking", "Layer 3 managed switch with VLAN support.", 489.00),
#     ("UPS 1500VA", "electronics", "Uninterruptible power supply with surge protection.", 175.50),
#     ("Ergonomic Mesh Chair", "office-supplies", "Adjustable lumbar support and breathable mesh back.", 349.00),
#     ("Standing Desk Electric", "office-supplies", "Height-adjustable sit-stand desk with dual motor.", 599.00),
#     ("USB-C Docking Station", "electronics", "12-in-1 dock with 4K HDMI, Ethernet, and SD card slots.", 89.99),
#     ("Industrial Label Printer", "office-supplies", "Thermal label printer with USB and Ethernet.", 220.00),
#     ("Fiber Patch Cable 10m", "networking", "OM3 multimode LC-LC duplex fiber cable.", 24.99),
#     ("Server Rack Cabinet 42U", "industrial-parts", "19-inch rack enclosure with lockable side panels.", 750.00),
#     ("Antivirus Business License", "software-licenses", "1-year business subscription for 25 endpoints.", 199.00),
#     ("VPN Gateway Appliance", "security", "Dedicated hardware VPN gateway with AES-256 encryption.", 380.00),
#     ("Thermal Paste 20g", "industrial-parts", "High-conductivity compound for CPU and GPU cooling.", 12.99),
#     ("SIEM Connector Pack", "software-licenses", "License bundle for third-party logging integrations.", 129.00),
#     ("Security Camera Indoor Pro", "security", "1080p monitoring camera with low-light support.", 159.00),
#     ("Smart Door Access Panel", "security", "Badge-based access controller for secure entry points.", 410.00),
#     ("Cat6 Patch Panel 24-Port", "networking", "Rack-mount patch panel for structured cabling.", 64.50),
#     ("Conference Room Speakerphone", "office-supplies", "USB/Bluetooth meeting speaker with echo cancellation.", 145.00),
#     ("Password Vault Team License", "software-licenses", "Credential vault subscription for small teams.", 249.00),
# ]
#
#
# class Command(BaseCommand):
#     help = "Seed demo categories, products, customer account, and SOC analyst account."
#
#     def handle(self, *args, **options):
#         category_map = {}
#
#         self.stdout.write(self.style.NOTICE("Seeding categories..."))
#         for name, slug, description in CATEGORIES:
#             category, _ = Category.objects.get_or_create(
#                 slug=slug,
#                 defaults={
#                     "name": name,
#                     "description": description,
#                 },
#             )
#             category_map[slug] = category
#             self.stdout.write(f"  - {name}")
#
#         self.stdout.write(self.style.NOTICE("Seeding products..."))
#         for index, (name, category_slug, description, price) in enumerate(PRODUCTS, start=1):
#             sku = f"NX-{1000 + index}"
#             Product.objects.get_or_create(
#                 sku=sku,
#                 defaults={
#                     "name": name,
#                     "slug": f"{category_slug}-{index}-{name.lower().replace(' ', '-').replace(',', '')[:40]}",
#                     "category": category_map[category_slug],
#                     "description": description,
#                     "price": price,
#                     "stock": random.randint(8, 120),
#                     "image_url": "",
#                     "is_active": True,
#                 },
#             )
#             self.stdout.write(f"  - {name}")
#
#         self.stdout.write(self.style.NOTICE("Creating demo customer..."))
#         if not User.objects.filter(email="demo@nexus.demo").exists():
#             user = User.objects.create_user(
#                 email="demo@nexus.demo",
#                 username="demouser",
#                 password="DemoUser2025!",
#                 first_name="Demo",
#                 last_name="User",
#                 role="customer",
#             )
#             Profile.objects.create(user=user, company="Demo Corp")
#             self.stdout.write("  - demo@nexus.demo / DemoUser2025!")
#         else:
#             self.stdout.write("  - demo customer already exists")
#
#         self.stdout.write(self.style.NOTICE("Creating SOC analyst..."))
#         if not User.objects.filter(email="analyst@nexus.demo").exists():
#             analyst = User.objects.create_user(
#                 email="analyst@nexus.demo",
#                 username="socanalyst",
#                 password="Analyst2025!",
#                 first_name="SOC",
#                 last_name="Analyst",
#                 role="staff",
#                 is_staff=True,
#             )
#             Profile.objects.create(user=analyst, company="Nexus SOC")
#             self.stdout.write("  - analyst@nexus.demo / Analyst2025!")
#         else:
#             self.stdout.write("  - SOC analyst already exists")
#
#         self.stdout.write(self.style.SUCCESS("Demo data seeded successfully."))

from django.core.management.base import BaseCommand
from apps.store.models import Category, Product
from apps.core.models import User
import random

CATEGORIES = [
    ("Electronics", "electronics"),
    ("Office Supplies", "office-supplies"),
    ("Industrial Parts", "industrial-parts"),
    ("Software Licenses", "software-licenses"),
]

# (name, category_slug, description, price, image_url)
PRODUCTS = [
    (
        "Enterprise SSD 2TB",
        "electronics",
        "High-performance NVMe SSD for enterprise workloads. Read speeds up to 7000MB/s.",
        299.99,
        "https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=600&q=80",
    ),
    (
        "Managed Network Switch 24-Port",
        "electronics",
        "Layer 3 managed switch with VLAN support, PoE+, and web-based management.",
        489.00,
        "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=600&q=80",
    ),
    (
        "UPS 1500VA",
        "electronics",
        "Uninterruptible power supply with surge protection and automatic voltage regulation.",
        175.50,
        "https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&q=80",
    ),
    (
        "Ergonomic Mesh Chair",
        "office-supplies",
        "Adjustable lumbar support, breathable mesh back, 4D armrests.",
        349.00,
        "https://images.unsplash.com/photo-1580480055273-228ff5388ef8?w=600&q=80",
    ),
    (
        "Standing Desk Electric",
        "office-supplies",
        "Height-adjustable sit-stand desk with dual motor and memory presets.",
        599.00,
        "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=600&q=80",
    ),
    (
        "USB-C Docking Station",
        "electronics",
        "12-in-1 hub with 4K HDMI, Ethernet, SD card reader, and 100W PD.",
        89.99,
        "https://images.unsplash.com/photo-1591337676887-a217a6970a8a?w=600&q=80",
    ),
    (
        "Industrial Label Printer",
        "office-supplies",
        "Thermal label printer, 203 dpi, USB + Ethernet, prints up to 4 inches wide.",
        220.00,
        "https://images.unsplash.com/photo-1612815154858-60aa4c59eaa6?w=600&q=80",
    ),
    (
        "Fiber Patch Cable 10m",
        "industrial-parts",
        "OM3 multimode LC-LC duplex fiber cable, 10 gigabit rated.",
        24.99,
        "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=600&q=80",
    ),
    (
        "Server Rack Cabinet 42U",
        "industrial-parts",
        "19-inch rack enclosure, lockable side panels, cable management included.",
        750.00,
        "https://images.unsplash.com/photo-1580894732444-8ecded7900cd?w=600&q=80",
    ),
    (
        "Antivirus Business License",
        "software-licenses",
        "1-year license for 25 endpoints with central management console.",
        199.00,
        "https://images.unsplash.com/photo-1563986768609-322da13575f3?w=600&q=80",
    ),
    (
        "VPN Gateway Appliance",
        "electronics",
        "Dedicated hardware VPN with AES-256 encryption, supports 500 concurrent tunnels.",
        380.00,
        "https://images.unsplash.com/photo-1614064641938-3bbee52942c7?w=600&q=80",
    ),
    (
        "Thermal Paste 20g",
        "industrial-parts",
        "High-conductivity compound for CPU/GPU cooling, 12.5 W/mK thermal conductivity.",
        12.99,
        "https://images.unsplash.com/photo-1555617766-b2d9a8f21f01?w=600&q=80",
    ),
]


class Command(BaseCommand):
    help = "Seed the database with demo categories, products, and users."

    def add_arguments(self, parser):
        parser.add_argument(
            "--reset",
            action="store_true",
            help="Delete existing products before seeding",
        )

    def handle(self, *args, **options):

        if options["reset"]:
            Product.objects.all().delete()
            self.stdout.write("  Existing products deleted.")

        # Categories
        cat_map = {}
        for name, slug in CATEGORIES:
            cat, created = Category.objects.get_or_create(
                slug=slug, defaults={"name": name}
            )
            cat_map[slug] = cat
            self.stdout.write(f"  {'Created' if created else 'Exists'} category: {name}")

        # Products
        skus = set()
        for i, (name, cat_slug, desc, price, image_url) in enumerate(PRODUCTS, start=1):
            sku = f"NX-{1000 + i}"
            while sku in skus:
                sku = f"NX-{random.randint(1000, 9999)}"
            skus.add(sku)

            slug = name.lower().replace(" ", "-").replace(",", "").replace("/", "-")[:50]

            product, created = Product.objects.get_or_create(
                sku=sku,
                defaults={
                    "name": name,
                    "slug": slug,
                    "category": cat_map.get(cat_slug),
                    "description": desc,
                    "price": price,
                    "stock": random.randint(5, 100),
                    "image_url": image_url,
                    "is_active": True,
                },
            )

            if not created and not product.image_url:
                product.image_url = image_url
                product.save(update_fields=["image_url"])
                self.stdout.write(f"  Updated image: {name}")
            else:
                self.stdout.write(f"  {'Created' if created else 'Exists'} product: {name}")

        # Admin user
        if not User.objects.filter(email="admin@nexus.demo").exists():
            User.objects.create_superuser(
                email="admin@nexus.demo",
                username="nexusadmin",
                password="DemoAdmin2025!",
                role="admin",
            )
            self.stdout.write("  Admin: admin@nexus.demo / DemoAdmin2025!")
        else:
            self.stdout.write("  Admin already exists.")

        # Demo user
        if not User.objects.filter(email="demo@nexus.demo").exists():
            from apps.core.models import Profile
            u = User.objects.create_user(
                email="demo@nexus.demo",
                username="demouser",
                password="DemoUser2025!",
                first_name="Demo",
                last_name="User",
            )
            Profile.objects.create(user=u, company="Demo Corp")
            self.stdout.write("  Demo user: demo@nexus.demo / DemoUser2025!")
        else:
            self.stdout.write("  Demo user already exists.")

        self.stdout.write(self.style.SUCCESS("\nDemo data seeded successfully."))