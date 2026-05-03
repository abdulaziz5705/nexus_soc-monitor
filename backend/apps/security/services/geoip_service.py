import os
import geoip2.database
from django.conf import settings


def get_geo_data(ip: str) -> dict:
    db_path = getattr(settings, "GEOIP_DB_PATH", "")

    if not db_path or not os.path.exists(db_path):
        return {
            "country": "Unknown",
            "city": "",
            "lat": None,
            "lng": None,
        }

    try:
        reader = geoip2.database.Reader(db_path)
        response = reader.city(ip)
        return {
            "country": response.country.name or "Unknown",
            "city": response.city.name or "",
            "lat": response.location.latitude,
            "lng": response.location.longitude,
        }
    except Exception:
        return {
            "country": "Unknown",
            "city": "",
            "lat": None,
            "lng": None,
        }