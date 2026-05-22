"""
Scrapes real UAE garages from Google Maps via Apify, inserts into DB, queues enrichment.

Usage:
  cd apps/worker
  python seed_from_apify.py
"""
import os, time, uuid, re, datetime, json
from decimal import Decimal
from dotenv import load_dotenv

load_dotenv()

import requests
from sqlalchemy import text
from src.db import Garage, SessionLocal

APIFY_TOKEN = os.getenv("APIFY_TOKEN", "")
ACTOR_ID    = "compass~crawler-google-places"
APIFY_BASE  = "https://api.apify.com/v2"

SEARCH_QUERIES = [
    "car garage Dubai",
    "auto repair shop Dubai",
    "car service center Sharjah",
    "auto garage Abu Dhabi",
    "tyre shop Dubai",
    "BMW specialist Dubai",
    "car AC repair Dubai",
    "car garage Ajman",
    "auto repair Deira Dubai",
    "car workshop Al Quoz Dubai",
]

EMIRATE_MAP = {
    "dubai": "Dubai", "sharjah": "Sharjah",
    "abu dhabi": "Abu Dhabi", "abudhabi": "Abu Dhabi", "abu-dhabi": "Abu Dhabi",
    "ajman": "Ajman",
    "ras al khaimah": "Ras Al Khaimah", "ras-al-khaimah": "Ras Al Khaimah", "rak": "Ras Al Khaimah",
    "fujairah": "Fujairah",
    "umm al quwain": "Umm Al Quwain", "umm-al-quwain": "Umm Al Quwain", "uaq": "Umm Al Quwain",
    "al ain": "Abu Dhabi", "al-ain": "Abu Dhabi", "alain": "Abu Dhabi",
}

AREA_MAP = {
    "al quoz": "Al Quoz", "al-quoz": "Al Quoz", "alquoz": "Al Quoz",
    "al qouz": "Al Quoz", "al quoz industrial": "Al Quoz",
    "al quoz 1": "Al Quoz", "al quoz 2": "Al Quoz", "al quoz 3": "Al Quoz", "al quoz 4": "Al Quoz",
    "deira": "Deira", "al rigga": "Deira", "naif": "Deira",
    "bur dubai": "Bur Dubai", "karama": "Bur Dubai",
    "al barsha": "Al Barsha", "al-barsha": "Al Barsha", "albarsha": "Al Barsha",
    "al barsha 1": "Al Barsha", "al barsha 2": "Al Barsha",
    "jumeirah": "Jumeirah",
    "jlt": "Jumeirah Lake Towers", "jumeirah lake towers": "Jumeirah Lake Towers",
    "jvc": "Jumeirah Village Circle", "jumeirah village circle": "Jumeirah Village Circle",
    "sheikh zayed road": "Sheikh Zayed Road", "szr": "Sheikh Zayed Road",
    "dip": "Dubai Investment Park", "dubai investment park": "Dubai Investment Park",
    "dip 1": "Dubai Investment Park", "dip 2": "Dubai Investment Park",
    "al qusais": "Al Qusais", "al-qusais": "Al Qusais", "qusais": "Al Qusais",
    "al rashidiya": "Al Rashidiya",
    "musaffah": "Musaffah", "mussafah": "Musaffah",
    "al nahda": "Al Nahda", "al-nahda": "Al Nahda", "al nahdha": "Al Nahda",
    "ras al khor": "Ras Al Khor", "ras-al-khor": "Ras Al Khor",
    "khalifa city": "Khalifa City", "khalifah city": "Khalifa City",
}

CATEGORY_MAP = {
    "tyre": "Tyres & Wheels", "tire": "Tyres & Wheels", "wheel": "Tyres & Wheels",
    "alignment": "Wheel Alignment", "tracking": "Wheel Alignment",
    "balancing": "Wheel Balancing",
    "ac ": "AC Repair", "air con": "AC Repair", "air conditioning": "AC Repair",
    "electrical": "Electrical & Diagnostics", "diagnostic": "Electrical & Diagnostics",
    "oil": "Oil Change", "lube": "Oil Change",
    "gearbox": "Gearbox Repair", "transmission": "Transmission",
    "clutch": "Clutch Repair",
    "suspension": "Suspension", "shock": "Suspension", "strut": "Suspension",
    "radiator": "Radiator & Cooling", "coolant": "Radiator & Cooling",
    "brake": "Brake Service",
    "exhaust": "Exhaust & Muffler", "muffler": "Exhaust & Muffler",
    "battery": "Battery Replacement",
    "body": "Body Work", "dent": "Body Work", "panel": "Body Work",
    "paint": "Paint", "respray": "Paint",
    "windscreen": "Windscreen & Glass", "glass": "Windscreen & Glass", "tint": "Windscreen & Glass",
    "insurance": "Insurance Repair",
    "detail": "Detailing & Car Wash", "wash": "Detailing & Car Wash", "polish": "Detailing & Car Wash",
    "inspection": "Pre-purchase Inspection",
    "tasjeel": "Registration Inspection", "waraqaa": "Registration Inspection", "rta": "Registration Inspection",
    "electric": "EV & Hybrid Repair", "hybrid": "EV & Hybrid Repair", "ev ": "EV & Hybrid Repair",
    "off-road": "Off-road Modification", "offroad": "Off-road Modification", "lift kit": "Off-road Modification",
    "engine": "Engine Repair",
    "auto repair": "General Service", "car repair": "General Service",
    "mechanic": "General Service", "workshop": "General Service", "garage": "General Service",
}


def slugify(name: str) -> str:
    return re.sub(r"-+", "-", re.sub(r"[^a-z0-9]+", "-", name.lower())).strip("-")


def map_emirate(raw: str) -> str:
    if not raw:
        return "Dubai"
    low = raw.strip().lower()
    # Exact match first
    if low in EMIRATE_MAP:
        return EMIRATE_MAP[low]
    # Substring match fallback
    for key, val in EMIRATE_MAP.items():
        if key in low:
            return val
    return raw.strip().title()


def map_area(raw: str) -> str:
    if not raw:
        return ""
    low = raw.strip().lower()
    if low in AREA_MAP:
        return AREA_MAP[low]
    # Substring match fallback
    for key, val in AREA_MAP.items():
        if key in low:
            return val
    return raw.strip().title()


def map_category(cat: str) -> str:
    if not cat:
        return "General Repair"
    low = cat.lower()
    for key, val in CATEGORY_MAP.items():
        if key in low:
            return val
    return "General Repair"


def run_actor() -> str:
    print("🚀  Starting Apify Google Maps Scraper…")
    res = requests.post(
        f"{APIFY_BASE}/acts/{ACTOR_ID}/runs",
        params={"token": APIFY_TOKEN},
        json={
            "searchStringsArray": SEARCH_QUERIES,
            "maxCrawledPlacesPerSearch": 40,
            "language": "en",
            "countryCode": "ae",
            "includeReviews": True,
            "maxReviews": 5,
        },
        timeout=30,
    )
    res.raise_for_status()
    run_id = res.json()["data"]["id"]
    print(f"    Run ID: {run_id}")
    return run_id


def wait_for_run(run_id: str) -> str:
    print("⏳  Waiting for run to finish (this takes 3-8 min)…", flush=True)
    while True:
        r = requests.get(
            f"{APIFY_BASE}/actor-runs/{run_id}",
            params={"token": APIFY_TOKEN},
            timeout=15,
        )
        status = r.json()["data"]["status"]
        dataset_id = r.json()["data"].get("defaultDatasetId", "")
        print(f"    status={status}", end="\r", flush=True)
        if status == "SUCCEEDED":
            print()
            return dataset_id
        if status in ("FAILED", "ABORTED", "TIMED-OUT"):
            raise RuntimeError(f"Actor run {status}")
        time.sleep(15)


def fetch_results(dataset_id: str) -> list[dict]:
    print("📥  Fetching results…")
    res = requests.get(
        f"{APIFY_BASE}/datasets/{dataset_id}/items",
        params={"token": APIFY_TOKEN, "format": "json", "limit": 2000},
        timeout=60,
    )
    res.raise_for_status()
    items = res.json()
    print(f"    Got {len(items)} raw items")
    return items


def is_uae_garage(item: dict) -> bool:
    country = (item.get("countryCode") or item.get("country") or "").upper()
    if country and country not in ("AE", "UAE", "UNITED ARAB EMIRATES"):
        return False
    cats = " ".join([item.get("categoryName", ""), *item.get("categories", [])]).lower()
    garage_keywords = ["garage", "repair", "workshop", "tyre", "tire", "mechanic",
                       "auto", "car service", "motor", "wheel", "body shop"]
    return any(k in cats for k in garage_keywords)


def import_items(items: list[dict]):
    db = SessionLocal()

    inserted_garages = 0
    inserted_reviews = 0
    skipped = 0
    seen_place_ids: set[str] = set()

    for item in items:
        if not is_uae_garage(item):
            skipped += 1
            continue

        place_id = item.get("placeId") or item.get("id") or ""
        if not place_id or place_id in seen_place_ids:
            skipped += 1
            continue
        seen_place_ids.add(place_id)

        # Skip if already in DB by place_id
        existing = db.query(Garage).filter(Garage.external_source_id == place_id).first()
        if existing:
            skipped += 1
            continue

        name = (item.get("title") or item.get("name") or "").strip()
        if not name:
            skipped += 1
            continue

        # Build slug (unique)
        base_slug = slugify(name)
        slug = base_slug
        counter = 1
        while db.query(Garage).filter(Garage.slug == slug).first():
            slug = f"{base_slug}-{counter}"
            counter += 1

        phone = (item.get("phone") or item.get("phoneUnformatted") or "").strip() or None
        website = (item.get("website") or "").strip() or None
        category = map_category(item.get("categoryName", ""))
        image_url = (item.get("imageUrl") or
                     (item.get("images") or [{}])[0].get("imageUrl")) or None

        # Location — normalize to canonical forms for consistent text-match search
        raw_area = (item.get("neighborhood") or item.get("district") or
                    item.get("area") or "").strip()
        raw_emirate = (item.get("state") or item.get("city") or
                       item.get("countryCode", "")).strip()
        emirate = map_emirate(raw_emirate)
        area = map_area(raw_area) or emirate
        city = emirate
        lat = float(item.get("location", {}).get("lat") or
                    item.get("latitude") or 0)
        lng = float(item.get("location", {}).get("lng") or
                    item.get("longitude") or 0)
        address = (item.get("address") or item.get("street") or "").strip() or None

        # Create garage via raw SQL (ORM model is a subset of the full table)
        garage_id = str(uuid.uuid4())
        db.execute(text("""
            INSERT INTO garages
              (id, external_source_id, source_provider, name, slug,
               phone, website_url, primary_category, image_url,
               is_active, is_verified, created_at, updated_at)
            VALUES (
              :id, :eid, 'google_places', :name, :slug,
              :phone, :website, :category, :image_url,
              true, false, now(), now()
            )
        """), {
            "id": garage_id, "eid": place_id, "name": name, "slug": slug,
            "phone": phone, "website": website, "category": category,
            "image_url": image_url,
        })

        # Insert location with PostGIS
        db.execute(text("""
            INSERT INTO garage_locations
              (id, garage_id, address_line, area, city, emirate, country,
               latitude, longitude, geo_point)
            VALUES (
              uuid_generate_v4(), :gid, :addr, :area, :city, :emirate, 'UAE',
              :lat, :lng,
              ST_SetSRID(ST_MakePoint(:lng, :lat), 4326)
            )
        """), {
            "gid": garage_id, "addr": address,
            "area": area, "city": city, "emirate": emirate,
            "lat": lat, "lng": lng,
        })

        # Insert reviews
        raw_reviews = item.get("reviews") or []
        for r in raw_reviews[:5]:
            review_id = f"gp_{place_id}_{r.get('publishAt') or r.get('publishedAtDate') or uuid.uuid4().hex[:8]}"
            text_body = (r.get("text") or r.get("textTranslated") or "").strip()
            if not text_body:
                continue
            try:
                rating = Decimal(str(r.get("stars") or r.get("rating") or 0))
            except Exception:
                rating = Decimal("0")
            try:
                ts = r.get("publishAt") or r.get("publishedAtDate")
                review_date = (datetime.datetime.fromisoformat(ts.replace("Z", "+00:00"))
                               if ts else datetime.datetime.now(datetime.timezone.utc))
            except Exception:
                review_date = datetime.datetime.now(datetime.timezone.utc)

            db.execute(text("""
                INSERT INTO garage_reviews
                  (id, garage_id, source_provider, source_review_id,
                   author_name, rating, review_text, review_date, raw_payload)
                VALUES (
                  :id, :gid, 'google_places', :rid,
                  :author, :rating, :body, :date, cast(:payload as json)
                )
                ON CONFLICT (source_provider, source_review_id) DO NOTHING
            """), {
                "id": str(uuid.uuid4()), "gid": garage_id, "rid": review_id,
                "author": r.get("name") or "Anonymous",
                "rating": float(rating), "body": text_body,
                "date": review_date, "payload": json.dumps(r),
            })
            inserted_reviews += 1

        db.commit()
        inserted_garages += 1
        print(f"  ✅  {name} ({emirate}) — {len(raw_reviews)} reviews")

    print(f"\n✅  Done: {inserted_garages} garages, {inserted_reviews} reviews, {skipped} skipped")
    db.close()
    return inserted_garages


def queue_enrichment():
    from src.tasks.enrichment import enrich_garage_profile
    db = SessionLocal()
    from src.db import GarageReview as GR
    garages = db.query(Garage).filter(
        Garage.source_provider == "google_places",
        Garage.is_active == True,
    ).all()
    queued = 0
    for g in garages:
        count = db.query(GR).filter(GR.garage_id == g.id).count()
        if count >= 1:
            enrich_garage_profile.delay(g.id)
            queued += 1
    db.close()
    print(f"🔁  Queued enrichment for {queued} garages")


if __name__ == "__main__":
    run_id    = run_actor()
    dataset   = wait_for_run(run_id)
    items     = fetch_results(dataset)
    inserted  = import_items(items)
    if inserted:
        queue_enrichment()
    else:
        print("No new garages inserted — nothing to enrich")
