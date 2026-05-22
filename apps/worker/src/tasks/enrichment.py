import logging
import os
import time
import uuid
from src.celery_app import celery_app
from src.schemas.intelligence import GarageIntelligence
from src.db import SessionLocal, Garage, GarageReview, GarageScore, GarageTag, GarageService, GarageBrandSpecialization, LlmCallLog
import requests
from groq import Groq

logger = logging.getLogger(__name__)

@celery_app.task(name='enrich_garage_profile', bind=True, max_retries=3)
def enrich_garage_profile(self, garage_id: str):
    """
    Fetches raw reviews for the garage, sends them to Groq API (Llama 3),
    validates the output using Pydantic (GarageIntelligence), and writes 
    the aggregated scores/tags back to PostgreSQL.
    """
    logger.info(f"Starting enrichment for garage: {garage_id}")
    
    db = SessionLocal()
    try:
        # 1. Fetch raw reviews from DB
        garage = db.query(Garage).filter(Garage.id == garage_id).first()
        if not garage:
            logger.error(f"Garage not found: {garage_id}")
            return {"status": "error", "message": "Garage not found"}

        reviews = db.query(GarageReview).filter(GarageReview.garage_id == garage_id).all()
        if not reviews:
            logger.warning(f"No reviews found for garage: {garage_id}")
            return {"status": "skipped", "message": "No reviews to analyze"}

        review_blob = "\n---\n".join([f"Rating: {r.rating}\nText: {r.review_text}" for r in reviews])

        # 2. Call Groq API with Llama 3 70B
        client = Groq(api_key=os.getenv("GROQ_API_KEY"))
        
        system_prompt = """You are an automotive intelligence agent. Analyze UAE car garage reviews and return ONLY valid JSON matching this exact schema — no extra keys, no markdown:
{
  "summary": "<1-2 sentence summary of the garage>",
  "price_band": "<one of: budget, mid_range, premium, unknown>",
  "scores": {
    "trust_score": <0.0-1.0>,
    "speed_score": <0.0-1.0>,
    "price_score": <0.0-1.0>,
    "luxury_score": <0.0-1.0>,
    "budget_score": <0.0-1.0>,
    "review_confidence_score": <0.0-1.0>
  },
  "services": [{"service_name": "<name from approved list only>", "confidence": <0.0-1.0>}],
  "brands": [{"brand_name": "<brand from approved list only>", "confidence": <0.0-1.0>}],
  "tags": [{"tag_type": "<best_for|avoid_for|vibe>", "tag_value": "<tag text>", "confidence": <0.0-1.0>}]
}

APPROVED SERVICES (use exact strings only):
AC Repair, Diagnostics, Tyres & Wheels, Wheel Alignment, Wheel Balancing, Transmission, Gearbox Repair, Clutch Repair, Suspension, Electrical & Diagnostics, Oil Change, Engine Repair, Radiator & Cooling, Brake Service, Exhaust & Muffler, Battery Replacement, Body Work, Paint, Windscreen & Glass, Insurance Repair, Detailing & Car Wash, Pre-purchase Inspection, Registration Inspection, EV & Hybrid Repair, Off-road Modification, General Service

APPROVED BRANDS (use exact strings only):
Toyota, Honda, Nissan, Mitsubishi, Kia, Hyundai, Mazda, Suzuki, Isuzu, MG, Renault, Peugeot, Citroën, Subaru, Volkswagen, Skoda, Ford, Chevrolet, Dodge, RAM, GMC, Jeep, Volvo, BYD, Genesis, Lexus, Infiniti, Cadillac, Jaguar, Land Rover, BMW, Mini, Mercedes-Benz, Audi, Porsche, Tesla, Ferrari, Lamborghini, Maserati, Bentley, Rolls-Royce

Do NOT invent service or brand names outside these lists. If unsure, omit rather than guess."""
        
        user_prompt = f"Garage Name: {garage.name}\n\nReviews:\n{review_blob}\n\nAnalyze and return JSON."

        # 3. Call Groq → Gemini fallback → log result
        t_start = time.monotonic()
        validation_passed = True
        fallback_triggered = False
        llm_error = None
        provider_used = "groq"
        model_used = "llama-3.1-8b-instant"
        input_tokens = None
        output_tokens = None
        intel_data = None

        try:
            # --- Primary: Groq ---
            completion = client.chat.completions.create(
                model="llama-3.1-8b-instant",
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt}
                ],
                response_format={"type": "json_object"}
            )
            usage = getattr(completion, "usage", None)
            input_tokens = getattr(usage, "prompt_tokens", None)
            output_tokens = getattr(usage, "completion_tokens", None)
            intel_data = GarageIntelligence.model_validate_json(completion.choices[0].message.content)

        except Exception as groq_err:
            groq_err_str = str(groq_err)
            is_rate_limit = "429" in groq_err_str or "rate_limit" in groq_err_str.lower()

            if is_rate_limit and os.getenv("GEMINI_API_KEY"):
                # --- Fallback: Gemini Flash via REST (no SDK — avoids macOS fork/ObjC crash) ---
                logger.warning(f"Groq rate-limited for {garage_id}, falling back to Gemini")
                fallback_triggered = True
                provider_used = "gemini"
                model_used = "gemini-2.0-flash-lite"
                try:
                    api_key = os.getenv("GEMINI_API_KEY")
                    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-lite:generateContent?key={api_key}"
                    payload = {
                        "contents": [{"role": "user", "parts": [{"text": f"{system_prompt}\n\n{user_prompt}"}]}],
                        "generationConfig": {"responseMimeType": "application/json", "temperature": 0}
                    }
                    resp = requests.post(url, json=payload, timeout=60)
                    resp.raise_for_status()
                    text = resp.json()["candidates"][0]["content"]["parts"][0]["text"]
                    intel_data = GarageIntelligence.model_validate_json(text)
                    llm_error = None
                except Exception as gem_err:
                    llm_error = f"groq: {groq_err_str} | gemini: {gem_err}"
                    validation_passed = False
                    raise self.retry(exc=groq_err, countdown=600)  # retry in 10 min
            else:
                llm_error = groq_err_str
                validation_passed = False
                raise

        finally:
            latency_ms = int((time.monotonic() - t_start) * 1000)
            db.add(LlmCallLog(
                id=str(uuid.uuid4()),
                provider=provider_used,
                model=model_used,
                prompt_version="v1",
                job_type="enrichment",
                garage_id=garage_id,
                input_token_count=input_tokens,
                output_token_count=output_tokens,
                latency_ms=latency_ms,
                validation_passed=validation_passed,
                fallback_triggered=fallback_triggered,
                error=llm_error,
            ))
            db.flush()

        # 4. Upsert GarageScore
        score = db.query(GarageScore).filter(GarageScore.garage_id == garage_id).first()
        if not score:
            score = GarageScore(garage_id=garage_id)
            db.add(score)
        
        score.trust_score = intel_data.scores.trust_score
        score.speed_score = intel_data.scores.speed_score
        score.price_score = intel_data.scores.price_score
        score.luxury_score = intel_data.scores.luxury_score
        score.budget_score = intel_data.scores.budget_score
        score.review_confidence_score = intel_data.scores.review_confidence_score
        score.overall_score = (float(intel_data.scores.trust_score) * 0.4) + (float(intel_data.scores.speed_score) * 0.3) + (float(intel_data.scores.price_score) * 0.3)
        score.profile_completeness = "enriched"
        score.ai_summary = intel_data.summary
        score.last_calculated_at = time.strftime('%Y-%m-%d %H:%M:%S')
        
        # 5. Clear and update tags
        db.query(GarageTag).filter(GarageTag.garage_id == garage_id).delete()
        for tag in intel_data.tags:
            db.add(GarageTag(
                garage_id=garage_id,
                tag_type=tag.tag_type,
                tag_value=tag.tag_value,
                confidence_score=tag.confidence,
                source_type="ai_enrichment",
                model_version="llama3-70b"
            ))

        # 6. Clear and update Services
        db.query(GarageService).filter(GarageService.garage_id == garage_id).delete()
        for svc in intel_data.services:
            db.add(GarageService(
                garage_id=garage_id,
                service_category=svc.service_name,
                is_verified=False,
                price_band=intel_data.price_band if intel_data.price_band != 'unknown' else None
            ))

        # 7. Clear and update Brand Specializations
        db.query(GarageBrandSpecialization).filter(GarageBrandSpecialization.garage_id == garage_id).delete()
        for brand in intel_data.brands:
            db.add(GarageBrandSpecialization(
                garage_id=garage_id,
                brand_name=brand.brand_name,
                confidence_score=brand.confidence,
                source_type="ai_enrichment"
            ))

        db.commit()
        logger.info(f"Successfully enriched garage: {garage_id}")
        return {"status": "success", "garage_id": garage_id}
        
    except Exception as exc:
        db.rollback()
        logger.error(f"Enrichment failed for {garage_id}: {exc}")
        raise self.retry(exc=exc, countdown=60)
    finally:
        db.close()
