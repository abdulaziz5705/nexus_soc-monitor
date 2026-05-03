import logging
from tasks.celery import app

logger = logging.getLogger("security")


@app.task(bind=True, max_retries=3, default_retry_delay=10)
def send_event_to_soc(self, event_id: str):
    """Async task: send a SecurityEvent to the external SOC platform."""
    try:
        from apps.security.models import SecurityEvent
        from apps.security.services.soc_sender import SOCSender

        event = SecurityEvent.objects.get(id=event_id)
        if event.sent_to_soc:
            return  # Already sent

        success = SOCSender().send(event)
        if not success:
            raise Exception("SOC send returned False")

    except Exception as exc:
        logger.error(f"send_event_to_soc failed for {event_id}: {exc}")
        raise self.retry(exc=exc)


@app.task
def sync_ip_blocks():
    """Periodic task: pull active IP blocks from SOC platform."""
    from apps.security.services.ip_block_sync import IPBlockSyncService
    synced = IPBlockSyncService().sync()
    logger.info(f"IP block sync complete. New blocks: {synced}")


@app.task
def cleanup_old_events():
    """Periodic task: remove events older than 30 days to keep DB lean."""
    from django.utils import timezone
    from datetime import timedelta
    from apps.security.models import SecurityEvent

    cutoff = timezone.now() - timedelta(days=30)
    deleted, _ = SecurityEvent.objects.filter(occurred_at__lt=cutoff).delete()
    logger.info(f"Cleaned up {deleted} old security events.")
