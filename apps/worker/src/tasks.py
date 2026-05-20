"""Celery tasks for ingestion and AI enrichment."""
import json
import os
import uuid
from datetime import datetime, timezone

import psycopg2
from src.celery_app import app

DATABASE_URL = os.getenv(
    "DATABASE_URL", "postgresql://garageiq:garageiq@localhost:5432/garageiq"
)
GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")


def get_conn():
    return psycopg2.connect(DATABASE_URL)


@app.task(name="tasks.ingest_area")
def ingest_area(area: str, emirate: str):
    """Seed-style ingestion for pilot areas (production: Google Places / Outscraper)."""
    conn = get_conn()
    cur = conn.cursor()
    slug = f"ingested-{area.lower().replace(' ', '-')}-{emirate.lower()}"
    garage_id = str(uuid.uuid4())
    cur.execute(
        """
        INSERT INTO garages (id, source_provider, name, slug, profile_completeness, is_active)
        VALUES (%s, 'ingestion', %s, %s, 'new', true)
        ON CONFLICT (slug) DO NOTHING
        RETURNING id
        """,
        (garage_id, f"{area} Auto Center", slug),
    )
    row = cur.fetchone()
    if row:
        gid = row[0]
        cur.execute(
            """
            INSERT INTO garage_locations (id, garage_id, area, city, emirate, country, latitude, longitude)
            VALUES (%s, %s, %s, %s, %s, 'UAE', 25.2, 55.3)
            ON CONFLICT (garage_id) DO NOTHING
            """,
            (str(uuid.uuid4()), gid, area, emirate, emirate),
        )
        enrich_garage.delay(gid)
    conn.commit()
    cur.close()
    conn.close()
    return {"area": area, "emirate": emirate, "status": "ingested"}


@app.task(name="tasks.enrich_garage")
def enrich_garage(garage_id: str):
    """Enrich garage profile from reviews using rules or Groq."""
    conn = get_conn()
    cur = conn.cursor()
    cur.execute(
        "SELECT COUNT(*) FROM garage_reviews WHERE garage_id = %s",
        (garage_id,),
    )
    count = cur.fetchone()[0]

    completeness = "new"
    if count >= 5:
        completeness = "full"
    elif count >= 2:
        completeness = "limited"

    trust = min(0.95, 0.5 + count * 0.08)
    cur.execute(
        """
        INSERT INTO garage_scores (id, garage_id, trust_score, speed_score, price_score,
          review_confidence_score, overall_score, model_version, updated_at)
        VALUES (%s, %s, %s, 0.7, 0.5, %s, %s, 'worker-v1', %s)
        ON CONFLICT (garage_id) DO UPDATE SET
          trust_score = EXCLUDED.trust_score,
          review_confidence_score = EXCLUDED.review_confidence_score,
          overall_score = EXCLUDED.overall_score,
          updated_at = EXCLUDED.updated_at
        """,
        (
            str(uuid.uuid4()),
            garage_id,
            trust,
            0.9 if completeness == "full" else 0.3 if completeness == "limited" else 0,
            trust,
            datetime.now(timezone.utc),
        ),
    )
    cur.execute(
        "UPDATE garages SET profile_completeness = %s WHERE id = %s",
        (completeness, garage_id),
    )
    conn.commit()
    cur.close()
    conn.close()
    return {"garage_id": garage_id, "completeness": completeness, "review_count": count}


@app.task(name="tasks.log_llm_call")
def log_llm_call(payload: dict):
    """LLM call logging per EngStandards §11.4."""
    print(json.dumps({"event": "llm_call", **payload}))
    return payload
