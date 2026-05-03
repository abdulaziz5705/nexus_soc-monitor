import logging
import requests
from django.conf import settings
from django.utils import timezone

logger = logging.getLogger("security")


class SOCSender:
    """
    Sends structured security events to the external SOC platform API.
    Fails gracefully — never crashes the main application.
    """

    def __init__(self):
        self.endpoint = getattr(settings, "SOC_API_ENDPOINT", "")
        self.token = getattr(settings, "SOC_API_TOKEN", "")
        self.timeout = 5

    def send(self, event) -> bool:
        if not self.endpoint or not self.token:
            logger.warning("SOC endpoint or token not configured. Event not sent.")
            return False

        payload = self._build_payload(event)
        try:
            response = requests.post(
                f"{self.endpoint}/api/events/ingest/",
                json=payload,
                headers={
                    "Authorization": f"Bearer {self.token}",
                    "Content-Type": "application/json",
                    "X-Source-App": "nexus-demo-app",
                    "X-Source-Version": "1.0.0",
                },
                timeout=self.timeout,
            )
            response.raise_for_status()

            event.sent_to_soc = True
            event.sent_at = timezone.now()
            event.save(update_fields=["sent_to_soc", "sent_at"])

            logger.info(f"Event {event.id} sent to SOC. Status: {response.status_code}")
            return True

        except requests.Timeout:
            logger.error(f"SOC send timeout for event {event.id}")
        except requests.ConnectionError:
            logger.error(f"SOC connection error for event {event.id} — platform unreachable")
        except requests.HTTPError as e:
            logger.error(f"SOC HTTP error for event {event.id}: {e}")
        except Exception as e:
            logger.error(f"Unexpected SOC send error for event {event.id}: {e}")

        return False

    def _build_payload(self, event) -> dict:
        return {
            "correlation_id": str(event.correlation_id),
            "timestamp": event.occurred_at.isoformat(),
            "source_app": "nexus-demo-app",
            "source_app_version": "1.0.0",
            "ip_address": event.source_ip,
            "request_method": event.method,
            "path": event.path,
            "query_string": event.query_string,
            "body_excerpt": event.body_excerpt,
            "user_agent": event.user_agent,
            "authenticated_user": str(event.user_id) if event.user_id else None,
            "attack_type": event.attack_type,
            "severity": event.severity,
            "confidence_score": round(event.confidence, 3),
            "block_recommended": event.block_recommended,
            "honeypot_triggered": event.honeypot_triggered,
            "response_status": event.response_status,
        }
