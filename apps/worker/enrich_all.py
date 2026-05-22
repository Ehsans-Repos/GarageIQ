"""
Run from apps/worker/:
  python enrich_all.py

Queues enrichment tasks for every active garage that has reviews.
Requires .env with DATABASE_URL, REDIS_URL, GROQ_API_KEY.
"""
from dotenv import load_dotenv
load_dotenv()

from src.db import SessionLocal, Garage, GarageReview
from src.tasks.enrichment import enrich_garage_profile

db = SessionLocal()
try:
    garages = db.query(Garage).filter(Garage.is_active == True).all()
    queued = 0
    skipped = 0
    for g in garages:
        review_count = db.query(GarageReview).filter(GarageReview.garage_id == g.id).count()
        if review_count >= 1:
            enrich_garage_profile.delay(g.id)
            print(f"  Queued: {g.name} ({review_count} reviews)")
            queued += 1
        else:
            print(f"  Skipped (no reviews): {g.name}")
            skipped += 1
    print(f"\nDone. Queued {queued}, skipped {skipped}.")
finally:
    db.close()
