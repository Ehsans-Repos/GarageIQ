import logging
import os
import uuid
import datetime
from decimal import Decimal
import requests
from src.celery_app import celery_app
from src.db import SessionLocal, Garage, GarageReview
from src.tasks.enrichment import enrich_garage_profile

logger = logging.getLogger(__name__)

PLACES_API_KEY = os.getenv('GOOGLE_PLACES_API_KEY')
PLACES_DETAIL_URL = 'https://maps.googleapis.com/maps/api/place/details/json'


def fetch_place_reviews(place_id: str) -> list[dict]:
    """
    Calls Google Places Details API and returns raw review dicts.
    Returns at most 5 reviews (Google's free-tier limit).
    """
    if not PLACES_API_KEY:
        raise RuntimeError('GOOGLE_PLACES_API_KEY not set')
    resp = requests.get(PLACES_DETAIL_URL, params={
        'place_id': place_id,
        'fields': 'name,rating,reviews',
        'key': PLACES_API_KEY,
    }, timeout=10)
    resp.raise_for_status()
    data = resp.json()
    if data.get('status') != 'OK':
        raise RuntimeError(f"Places API error: {data.get('status')} — {data.get('error_message', '')}")
    return data.get('result', {}).get('reviews', [])


@celery_app.task(name='sync_google_reviews')
def sync_google_reviews():
    """
    Weekly task: fetches Google Places reviews for every active garage
    that has an external_source_id (Google Place ID), deduplicates,
    inserts new reviews, then queues enrichment.
    """
    logger.info("Starting Google Places review sync…")

    db = SessionLocal()
    try:
        garages = (
            db.query(Garage)
            .filter(Garage.is_active == True, Garage.external_source_id.isnot(None))
            .all()
        )
        logger.info(f"Syncing {len(garages)} garages with a Place ID.")

        total_inserted = 0
        for garage in garages:
            try:
                reviews = fetch_place_reviews(garage.external_source_id)
            except Exception as e:
                logger.warning(f"Skipped {garage.name}: {e}")
                continue

            inserted = 0
            for r in reviews:
                source_review_id = r.get('time') and f"gp_{garage.external_source_id}_{r['time']}"
                if not source_review_id:
                    continue

                exists = db.query(GarageReview).filter(
                    GarageReview.garage_id == garage.id,
                    GarageReview.source_review_id == source_review_id,
                ).first()
                if exists:
                    continue

                review_date = datetime.datetime.fromtimestamp(
                    r['time'], tz=datetime.timezone.utc
                ) if r.get('time') else datetime.datetime.now(datetime.timezone.utc)

                db.add(GarageReview(
                    id=str(uuid.uuid4()),
                    garage_id=garage.id,
                    source_provider='google_places',
                    source_review_id=source_review_id,
                    author_name=r.get('author_name', 'Anonymous'),
                    rating=Decimal(str(r.get('rating', 0))),
                    review_text=r.get('text', ''),
                    review_date=review_date,
                    raw_payload=r,
                ))
                inserted += 1

            if inserted:
                db.commit()
                total_inserted += inserted
                logger.info(f"{garage.name}: +{inserted} reviews → queuing enrichment")
                enrich_garage_profile.delay(garage_id=garage.id)
            else:
                logger.info(f"{garage.name}: no new reviews")

        logger.info(f"Sync complete. Inserted {total_inserted} reviews across {len(garages)} garages.")
        return {'status': 'success', 'inserted': total_inserted}

    except Exception as exc:
        db.rollback()
        logger.error(f"Sync failed: {exc}")
        raise
    finally:
        db.close()


@celery_app.task(name='sync_single_garage')
def sync_single_garage(garage_id: str):
    """Manually trigger review sync + enrichment for a single garage by ID."""
    db = SessionLocal()
    try:
        garage = db.query(Garage).filter(Garage.id == garage_id).first()
        if not garage:
            return {'status': 'error', 'message': 'Garage not found'}
        if not garage.external_source_id:
            return {'status': 'skipped', 'message': 'No Google Place ID set'}

        reviews = fetch_place_reviews(garage.external_source_id)
        inserted = 0
        for r in reviews:
            source_review_id = r.get('time') and f"gp_{garage.external_source_id}_{r['time']}"
            if not source_review_id:
                continue
            exists = db.query(GarageReview).filter(
                GarageReview.garage_id == garage.id,
                GarageReview.source_review_id == source_review_id,
            ).first()
            if exists:
                continue
            review_date = datetime.datetime.fromtimestamp(
                r['time'], tz=datetime.timezone.utc
            ) if r.get('time') else datetime.datetime.now(datetime.timezone.utc)
            db.add(GarageReview(
                id=str(uuid.uuid4()),
                garage_id=garage.id,
                source_provider='google_places',
                source_review_id=source_review_id,
                author_name=r.get('author_name', 'Anonymous'),
                rating=Decimal(str(r.get('rating', 0))),
                review_text=r.get('text', ''),
                review_date=review_date,
                raw_payload=r,
            ))
            inserted += 1

        if inserted:
            db.commit()
            enrich_garage_profile.delay(garage_id=garage.id)

        return {'status': 'success', 'inserted': inserted, 'garage': garage.name}
    except Exception as exc:
        db.rollback()
        logger.error(f"Single sync failed for {garage_id}: {exc}")
        raise
    finally:
        db.close()
