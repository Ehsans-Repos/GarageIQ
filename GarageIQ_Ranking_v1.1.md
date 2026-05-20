__GarageIQ UAE__

Ranking & Search Logic Specification

*v1\.1  —  Internal Engineering Reference*

*v1\.1 changes: Location resolution now uses direct text match on garage\_locations — no geocoding API\. Two\-path retrieval strategy documented \(named\-location vs near\-me\)\. Trust score derivation updated — honesty removed as standalone signal\. Featured placement removed from re\-ranking \(post\-MVP\)\. Cold\-start demotion rules added\.*

__1\. Purpose__

This document defines the search and ranking logic for GarageIQ UAE\. It is the source of truth for how queries are interpreted, garages are retrieved, and results are ranked\.

__2\. Search Philosophy__

__GarageIQ does NOT return__

__GarageIQ DOES return__

Nearby garages

The most relevant garages for the user's exact issue

Highest\-rated garages

Garages with verified specialisation in the requested service

Most\-reviewed garages

Garages that fit the user's vehicle, budget, and location

*Search is not a listing system\. Search is a garage relevance engine\.*

__3\. Search Objectives__

The ranking system optimises for:

•  Issue relevance — does this garage match the requested service?

•  Vehicle relevance — does this garage specialise in the user's car brand?

•  Trustworthiness — is this garage reliable based on review evidence?

•  User fit — price band match, customer segment alignment

•  Geographic practicality — reasonable distance without penalising quality

•  Confidence of recommendation — is the intelligence well\-evidenced?

__4\. Search Inputs__

__Input type__

__Signals__

Explicit — from request

Natural language query, service filter, vehicle make/model/year, price preference, user device location \(lat/lng\), selected area/emirate, radius\_km, urgency

Implicit — from user profile

Saved vehicles, prior search history, click behaviour, favourited garages, preferred price tier

__5\. Query Resolution Layer__

All searches start with structured query resolution\. Claude Haiku converts raw user input into a structured intent object\. Search operates on structured intent only — natural language is never ranked directly\.

// Input: "Need cheap Honda tyre replacement in Sharjah"

//

// Structured intent output:

\{

  "service\_type": "Tyres",

  "vehicle\_brand": "Honda",

  "vehicle\_model": null,

  "location\_text": "Sharjah",   // raw string for text\-match resolution

  "price\_band": "budget",

  "urgency": null

\}

If resolution confidence is low \(< 0\.6\): fall back to keyword \+ text\-based area match \+ geo fallback\.

__6\. Search Pipeline__

__Stage__

__Description__

1\. Query Resolution

Claude Haiku extracts structured intent from natural language

2\. Location Resolution

Determine retrieval strategy based on presence/absence of named location

3\. Candidate Retrieval

Fetch broad candidate set using resolved location \+ service/brand filters

4\. Candidate Scoring

Score each candidate against composite relevance formula

5\. Re\-ranking

Apply diversity, cold\-start demotion, spam suppression

6\. Response Assembly

Return top N ranked results with enriched profile data

__7\. Location Resolution Strategy__

*GarageIQ does NOT use a geocoding API \(Mapbox, Google\) for location resolution\. Named locations are resolved via direct text match on garage\_locations columns\. PostGIS spatial queries are reserved for device\-coordinate 'near me' searches only\. This eliminates geocoding API cost and dependency\.*

__Path__

__Condition__

__Resolution Method__

__SQL Technique__

Named location

Query contains a location name extracted by Claude \(e\.g\. 'Sharjah', 'Al Quoz'\)

ILIKE match on garage\_locations\.emirate, city, and area columns

WHERE emirate ILIKE $1 OR city ILIKE $1 OR area ILIKE $1

Near me

No named location in query; device lat/lng present

PostGIS ST\_DWithin radius search around device coordinates

WHERE ST\_DWithin\(geo\_point, ST\_MakePoint\($lat,$lng\)::geography, $radius\_m\)

No location

No named location; no device coords

No location filter applied; rank by relevance only

No geo WHERE clause

__7\.1 Named Location Precedence Rule__

Named location always takes precedence over device coordinates\. A user in Dubai searching 'garages in Sharjah' gets Sharjah results — their Dubai device location is ignored for retrieval\. Device coords are only used as the fallback when there is no named location\.

__7\.2 Area Normalisation at Ingestion__

Area names in garage\_locations must be normalised to a canonical list during ingestion\. This prevents text\-match failures from inconsistent spellings \('Al Quoz' vs 'Al\-Quoz' vs 'AlQuoz Industrial 3'\)\. The ingestion pipeline maps raw source area strings to canonical area names before writing to the database\.

__8\. Candidate Retrieval__

Retrieval fetches a broad candidate set \(target: top 100\) before scoring\. Uses a tiered hybrid approach:

__Retrieval tier__

__Method__

__Target__

Tier 1 — Exact structured

Direct filter on garage\_services, garage\_brand\_specializations, and location text match

High\-precision, lower recall

Tier 2 — PostgreSQL FTS

Full\-text search across garage name, primary\_category, and service tags

Broader keyword match

Tier 3 — pgvector semantic

Cosine similarity on profile\_embedding for semantic query expansion

Catch intent not in exact keywords

Geo constraint

Applied as overlay on all tiers — named location text match OR PostGIS radius

Enforced on all candidates

All candidates are deduplicated before scoring\. Target is ~100 candidates before the scoring pass\.

__9\. Candidate Scoring__

Each candidate receives a composite relevance score\.

Final Score =

  \(0\.24 × Service Match Score\)   \+

  \(0\.18 × Brand Match Score\)     \+

  \(0\.14 × Trust Score\)           \+

  \(0\.10 × Geo Score\)             \+

  \(0\.08 × Price Fit Score\)       \+

  \(0\.07 × Speed Score\)           \+

  \(0\.08 × Review Confidence Score\) \+

  \(0\.06 × Popularity Score\)      \+

  \(0\.05 × User Preference Score\)

 

// Weights are configurable\. Tuned post\-launch using search\-to\-lead data\.

__10\. Score Definitions__

__10\.1 Service Match Score \(weight: 0\.24\)__

How strongly the garage matches the requested service\. Most important factor\.

•  Direct service tag match from garage\_services

•  Service mention frequency in review evidence

•  Confidence\-weighted service specialisation score

__10\.2 Brand Match Score \(weight: 0\.18\)__

How strongly the garage matches the requested vehicle brand\.

•  Brand specialisation tag from garage\_brand\_specializations

•  Review evidence density for the brand

•  Brand concentration \(% of brand\-mentioning reviews vs total\)

What about brand agnostic garages? 

__10\.3 Geo Score \(weight: 0\.10\)__

Geographic practicality\. Important but not dominant — a better specialist farther away outranks a closer weak match\.

__Signal__

__Boost__

Named location: exact area match

Full score

Named location: same emirate match

0\.6 × score

Near\-me: within radius

Continuous decay by distance — nearer = higher score

No location context

Neutral — all garages treated equally

__10\.4 Trust Score \(weight: 0\.14\)__

Garage reliability derived from review evidence\. Sourced from garage\_scores\.trust\_score\.

•  Transparency and reliability language frequency in reviews

•  Complaint density \(negative trust signals reduce score\)

•  Repeat\-visit sentiment \(return customer language\)

•  Overall review consistency

*'Honesty' is not a standalone signal\. It is subsumed into trust\_score as one of multiple contributing sentiment types \(transparency, reliability, complaint density\)\. The word 'honesty' does not appear in any tag, prompt, or ranking field\.*

__10\.5 Price Fit Score \(weight: 0\.08\)__

Match between user price intent and garage price profile\.

__User intent__

__Garage price\_band__

__Score__

budget

budget

1\.0

budget

mid\_range

0\.5

budget

premium

0\.1

mid\_range

mid\_range

1\.0

premium

premium

1\.0

no preference

any

0\.7 \(neutral\)

__10\.6 Speed Score \(weight: 0\.07\)__

Turnaround likelihood\. Sourced from garage\_scores\.speed\_score\.

•  Quick / fast / same\-day language frequency

•  Wait\-time complaint frequency \(negative signal\)

__10\.7 Review Confidence Score \(weight: 0\.08\)__

Reliability of the garage's intelligence profile\. Prevents weakly\-evidenced garages from over\-ranking\. Sourced from garage\_scores\.review\_confidence\_score\.

*Cold\-start demotion: garages with profile\_completeness = 'new' receive review\_confidence\_score = 0\.0\. Garages with profile\_completeness = 'limited' are capped at 0\.3\. This naturally demotes new listings without explicitly filtering them from results\.*

__10\.8 Popularity Score \(weight: 0\.06\)__

Soft signal\. Low weight to avoid crowd bias\.

•  Review volume

•  Click\-through rate from past search sessions

•  Favourite count

•  Lead volume \(call/WhatsApp taps\)

__10\.9 User Preference Score \(weight: 0\.05\)__

Personalisation layer\. Low weight in MVP\.

•  Saved vehicle make/model match to garage brand specialisation

•  Prior clicks and favourites in same area or service category

•  Preferred price tier from past interactions

__11\. Re\-ranking Rules__

*Featured/sponsored placement is post\-MVP scope\. The sponsored slot insertion in the original spec is removed\. Re\-ranking handles diversity, quality control, and deduplication only\.*

__Re\-ranking rule__

__Detail__

Diversity enforcement

No more than 3 garages from the same area in the top 5 results

Duplicate suppression

Deduplicate on external\_source\_id — same garage via multiple sources appears once

Cold\-start demotion

profile\_completeness='new' garages are pushed below position 15 regardless of other scores

Spam suppression

Garages with review\_confidence\_score < 0\.2 demoted from top 10

Low\-confidence demotion

If overall\_score < 0\.3, demote to bottom of results — do not filter

__12\. Fallback Logic__

__Condition__

__Action__

Structured intent weak \(confidence < 0\.6\)

Fallback to keyword match \+ area text match

Service match absent

Broaden to service family \(e\.g\. 'transmission' → 'engine & drivetrain'\)

Brand match absent

Remove brand weighting — run service\-only ranking

Named location matches < 3 garages

Expand to same emirate

Emirate match < 3 garages

Remove location filter — rank all active garages by relevance

Total results < 5 after all filters

Expand semantic retrieval and remove price filter

__13\. Query Type Handling__

__Type__

__Example__

__Primary weights__

Service\-led

"Need AC repair"

Service Match \+ Trust \+ Geo

Brand\-led

"Best BMW garage"

Brand Match \+ Trust \+ Service depth

Budget\-led

"Cheap tyre replacement"

Price Fit \+ Service \+ Trust

Urgent

"Need urgent battery replacement"

Speed \+ Geo \+ Service

Near\-me

"Garage near me"

Geo \(PostGIS radius\) \+ Trust \+ Service

__14\. Result Diversity Rules__

•  No more than 3 garages from the exact same street or sub\-area in top 10

•  Mix of price bands in top results unless user explicitly filtered by price

•  At least one budget option in top 5 when user has not specified premium intent

__15\. Search Quality Metrics__

__Metric__

__Definition__

__Target__

Search\-to\-click rate

% of searches that result in a garage card click

> 50%

Search\-to\-lead rate

% of searches that result in a call/WhatsApp tap

> 15%

Zero\-result rate

% of searches returning 0 results

< 2%

Reformulation rate

% of searches followed by another search within 30s

< 20%

Click rank position

Average rank position of clicked result

< 3

Cold\-start exposure rate

% of results shown with 'New listing' or 'Limited data' badge

< 25% of impressions

__16\. Ranking Guardrails__

__Never allow__

Low\-confidence garage \(review\_confidence\_score < 0\.2\) to appear in top 10

Pure popularity \(review volume alone\) to dominate relevance

Raw star rating to override structured service/brand fit

A 'new listing' garage to appear above position 15 in ranked results

Location text match to be bypassed in favour of geocoding API

__Priority hierarchy: Relevance > Trust > Proximity > Popularity > Star rating__

__17\. Success Criteria__

Search succeeds when users consistently feel: "These results actually match my exact problem better than Google\."

*GarageIQ UAE — Ranking & Search Logic Specification v1\.1 — Internal Engineering Reference*

how about the natural language process will break the keywords and search it based on those keywords\.

Example: input= “quick battery change for bmw”

The results page displays garages for keywords/filters: fast, battery and bmw\.

The user can then remove these tags/filters and/or add in additional ones if they want to without typing out a whole query again\.

