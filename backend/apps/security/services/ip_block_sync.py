import logging
import requests
from django.conf import settings
from apps.security.models import BlockedIP

logger = logging.getLogger("security")


class IPBlockSyncService:
    """
    Periodically polls the SOC platform for active IP block decisions
    and syncs them to the local BlockedIP table.
    Run via Celery beat every 30 seconds.
    """

    def __init__(self):
        self.endpoint = getattr(settings, "SOC_API_ENDPOINT", "")
        self.token = getattr(settings, "SOC_API_TOKEN", "")

    def sync(self) -> int:
        if not self.endpoint or not self.token:
            return 0

        try:
            response = requests.get(
                f"{self.endpoint}/api/blocks/active/",
                headers={"Authorization": f"Bearer {self.token}"},
                timeout=5,
            )
            response.raise_for_status()
            blocks = response.json()

            synced = 0
            for block in blocks:
                ip = block.get("ip_address")
                if not ip:
                    continue
                _, created = BlockedIP.objects.update_or_create(
                    ip_address=ip,
                    defaults={
                        "reason": block.get("reason", "SOC platform directive"),
                        "severity": block.get("severity", "high"),
                        "is_active": True,
                        "source": "soc_platform",
                    },
                )
                if created:
                    synced += 1
                    logger.info(f"New block synced from SOC: {ip}")

            return synced

        except Exception as exc:
            logger.error(f"IP block sync failed: {exc}")
            return 0
