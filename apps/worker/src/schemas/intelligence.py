from typing import Literal
from pydantic import BaseModel, Field, field_validator

class ServiceExtraction(BaseModel):
    service_name: str = Field(..., description="Canonical service name (e.g., 'AC Repair')")
    confidence: float = Field(..., ge=0.0, le=1.0)

class BrandSpecialization(BaseModel):
    brand_name: str = Field(..., description="Car brand name (e.g., 'BMW')")
    confidence: float = Field(..., ge=0.0, le=1.0)

class GarageTag(BaseModel):
    tag_type: Literal['best_for', 'avoid_for', 'vibe'] = Field(...)
    tag_value: str = Field(..., description="The content of the tag (e.g., 'Honest pricing')")
    confidence: float = Field(..., ge=0.0, le=1.0)

    @field_validator('tag_type', mode='before')
    @classmethod
    def normalize_tag_type(cls, v: str) -> str:
        v = str(v).strip()
        if ':' in v:
            v = v.split(':', 1)[1].strip()
        if v not in ('best_for', 'avoid_for', 'vibe'):
            if any(w in v.lower() for w in ('avoid', 'bad', 'warn', 'not')):
                v = 'avoid_for'
            elif any(w in v.lower() for w in ('best', 'good', 'recommend', 'great')):
                v = 'best_for'
            else:
                v = 'vibe'
        return v

class ScoreCard(BaseModel):
    trust_score: float = Field(default=0.5, ge=0.0, le=1.0)
    speed_score: float = Field(default=0.5, ge=0.0, le=1.0)
    price_score: float = Field(default=0.5, ge=0.0, le=1.0)
    luxury_score: float = Field(default=0.5, ge=0.0, le=1.0)
    budget_score: float = Field(default=0.5, ge=0.0, le=1.0)
    review_confidence_score: float = Field(default=0.3, ge=0.0, le=1.0)

    @field_validator('trust_score', 'speed_score', 'price_score', 'luxury_score', 'budget_score', 'review_confidence_score', mode='before')
    @classmethod
    def coerce_null_scores(cls, v):
        if v is None:
            return 0.5
        return float(v)

class GarageIntelligence(BaseModel):
    summary: str = Field(..., description="1-2 sentence AI summary of the garage")
    price_band: Literal['budget', 'mid_range', 'premium', 'unknown']
    services: list[ServiceExtraction]
    brands: list[BrandSpecialization]
    tags: list[GarageTag]
    scores: ScoreCard
