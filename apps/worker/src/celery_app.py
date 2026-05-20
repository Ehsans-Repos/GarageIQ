import os
from celery import Celery

redis_url = os.getenv("REDIS_URL", "redis://localhost:6379/0")

app = Celery("garageiq", broker=redis_url, backend=redis_url)
app.conf.task_routes = {
    "tasks.ingest_area": {"queue": "garage-ingestion"},
    "tasks.enrich_garage": {"queue": "garage-enrichment"},
}
app.autodiscover_tasks(["src"], force=True)
