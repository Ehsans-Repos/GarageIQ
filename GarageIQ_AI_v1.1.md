__GarageIQ UAE__

AI / ML Intelligence Specification

*v1\.1  —  Internal Engineering Reference*

*v1\.1 changes: Hybrid LLM strategy documented \(Groq for batch, Claude for live\)\. Honesty removed as standalone signal — folded into trust\_score\. Cold\-start thresholds aligned with PRD v1\.1\. Provider routing rules added\.*

*Gemini 1\.5 flash in place of haiku due to its cost effectiveness and free API calls*

__1\. Purpose__

This document defines the AI intelligence layer for GarageIQ UAE — what AI does, what it doesn't do, all extraction schemas, provider routing, confidence scoring, fallback rules, and hallucination prevention\.

__2\. AI System Role__

AI in GarageIQ is an asynchronous enrichment system\. It never sits in the synchronous request path except for live query resolution\.

__AI Does NOT__

__AI DOES__

Directly answer user queries

Convert unstructured review text into structured signals

Directly rank garages

Infer specialisation from reviews

Directly control search results

Classify sentiment and trust indicators

Generate UI copy without validation

Generate normalised garage intelligence profiles

Resolve natural language search queries into structured intent

Enrich the search system with structured metadata

*AI is a data enrichment pipeline, not the product itself\.*

__3\. AI Responsibilities__

__Function__

__Provider__

__Trigger__

Review Signal Extraction

Groq \(Llama 3\.3 70B\)

Post\-ingestion, async batch

Garage Intelligence Aggregation

Groq \(Llama 3\.3 70B\)

Post\-extraction, async batch

Query Resolution

Claude Haiku \(claude\-haiku\-4\-5\)

Live — every user search

Review Summarisation

Groq \(Llama 3\.3 70B\)

Post\-aggregation, async

Confidence Scoring

Computed by pipeline

Part of every extraction job

__4\. LLM Provider Strategy__

*GarageIQ uses a hybrid LLM strategy\. Groq free tier handles all high\-volume async batch work\. Claude API handles all live, user\-facing, latency\-sensitive calls\. This keeps monthly LLM spend under $10 at MVP scale\.*

__Task__

__Provider__

__Model__

__Reason__

__Fallback__

Bulk seed extraction \(one\-time\)

Groq Free

llama\-3\.3\-70b\-versatile

$0 cost, 14\.4K req/day free tier

Retry 3x → Claude Haiku

Ongoing review re\-enrichment

Groq Free

llama\-3\.3\-70b\-versatile

Async, retry\-tolerant

Retry 3x → Claude Haiku

Review summarisation

Groq Free

llama\-3\.3\-70b\-versatile

Async, retry\-tolerant

Retry 3x → Claude Haiku

Live query resolution

Anthropic API

claude\-haiku\-4\-5

Real users waiting; SLA required

Structured regex fallback parser

__4\.1 Groq Fallback Rules__

Groq output must pass Pydantic schema validation before being stored\. If validation fails:

•  Retry the same call with temperature=0 and an explicit repair prompt

•  After 3 consecutive Groq failures on the same job, fall back to Claude Haiku

•  Log the fallback event: provider, model, failure\_reason, fallback\_triggered=true

•  Do not block garage availability — partial enrichment is acceptable

__4\.2 Cost Model__

__Item__

__Provider__

__Estimated Cost__

5,000 garage seed extraction

Groq Free

$0

5,000 garage aggregation

Groq Free

$0

Daily query resolution \(1,000 searches\)

Claude Haiku

~$0\.30/day \(~$9/month\)

Monthly review re\-enrichment

Groq Free

$0

Total monthly LLM spend at MVP

—

< $10

__5\. Core AI Workflows__

__5\.1 Review Signal Extraction__

Converts raw review text into structured signals\. Runs per\-review in batch\.

__Input — single review text:__

"Excellent for BMW AC diagnostics\. Expensive but honest and quick\."

__Output — structured extraction schema:__

\{

  "brands\_detected": \["BMW"\],

  "services\_detected": \["AC Repair", "Diagnostics"\],

  "price\_sentiment": "premium",

  "trust\_signal": "high",      // inferred from "honest" — NOT a standalone honesty field

  "speed\_signal": "high",

  "quality\_signal": "high",

  "customer\_segment": "luxury",

  "positive\_signals": \["transparent", "quick", "reliable"\],

  "negative\_signals": \["expensive"\],

  "confidence\_score": 0\.91

\}

\#how does score work? Does it infer from “excellent” in review? What is the logic behind only 0\.91? is this a dummy example or a real practical score?

__5\.2 Garage Intelligence Aggregation__

Aggregates all extracted review signals for a garage into a single intelligence profile\. Runs per\-garage after extraction completes\. Evidence thresholds are enforced before writing any tag or score \(see Section 8\)\.

__Output — garage\-level profile:__

\{

  "best\_for": \["BMW AC", "German Diagnostics"\],

  "avoid\_for": \["Budget Repairs"\],

  "service\_specialisations": \["AC Repair", "Diagnostics"\],

  "brand\_specialisations": \["BMW", "Porsche"\],

  "trust\_score": 0\.84,

  "speed\_score": 0\.71,

  "price\_score": 0\.32,          // low = expensive

  "luxury\_score": 0\.88,

  "budget\_score": 0\.18,

  "review\_confidence\_score": 0\.79,

  "confidence\_score": 0\.86

\}

__5\.3 Query Resolution__

Converts natural language user input into structured search intent\. Runs LIVE on every user search via Claude Haiku\. \(or groq\)

// Input

"Need cheap Honda tyre replacement in Sharjah"

 

// Output

\{

  "service\_type": "Tyres",

  "vehicle\_brand": "Honda",

  "vehicle\_model": null,

  "location\_text": "Sharjah",    // raw string — search module resolves to garage text match

  "price\_band": "budget",

  "budget\_max\_aed": null,

  "urgency": null

\}

*Note: location\_text is a raw extracted string\. The Search module resolves it via ILIKE match on garage\_locations\.emirate / city / area\. No geocoding API is called\.*

__5\.4 Review Summarisation__

Generates short factual summaries per garage for display in the UI\. Runs post\-aggregation\.

__Rule__

__Detail__

Length

1–2 sentences maximum

Tone

Factual, non\-promotional, evidence\-backed

Forbidden

Marketing language, unsupported claims, rating inflation

Example \(good\)

"Well\-rated for BMW diagnostics and AC repair\. Premium pricing\."

Example \(bad\)

"The best garage in Dubai for all your luxury car needs\!"

__5\.5 Confidence Scoring__

Every AI output must carry a confidence\_score \(0\.0–1\.0\)\. No output is valid without it\.

•  Extraction confidence — how reliably was the signal extracted from the review text

•  Aggregation confidence — how much evidence supports the garage\-level tag or score

•  Outputs below 0\.5 confidence are suppressed — not stored or displayed

__6\. Extraction Schema__

Every review extraction must conform to this Pydantic schema\. Fields not evidenced are omitted \(not null\-filled\)\.

__Field__

__Type__

__Notes__

brands\_detected

list\[str\]

From controlled brand ontology only \(Section 7\.2\)

services\_detected

list\[str\]

From controlled service ontology only \(Section 7\.1\)

price\_sentiment

str

budget | mid\_range | premium | null \#add mixed field if reviews vary

trust\_signal

str

Aggregate trust inference — low | medium | high | null\. NOT honesty\-only\. \#add mixed field if reviews vary

speed\_signal

str

low | medium | high | null \#add mixed field if reviews vary

quality\_signal

str

low | medium | high | null \#add mixed field if reviews vary

customer\_segment

str

budget | general | premium | luxury | fleet | null

positive\_signals

list\[str\]

Free\-form list from controlled positive signal vocab

negative\_signals

list\[str\]

Free\-form list from controlled negative signal vocab

confidence\_score

float

0\.0–1\.0\. Required\. Suppressed if < 0\.5

*trust\_signal is an aggregate inference\. It combines transparency mentions, reliability signals, complaint density, and repeat\-visit sentiment\. It does NOT map to a standalone 'honesty' concept\. The word 'honesty' should not appear in any prompt, tag, or UI label\.*

__7\. Controlled Ontology__

AI may only emit values from these approved lists\. Any value outside these lists is rejected by the Pydantic validator and treated as a hallucination\.

__7\.1 Services__

__Service__

AC Repair

Diagnostics

Tyres

Transmission

Suspension

Electrical

Oil Change

Engine Repair

Body Work

Paint

Battery

Brake Service

General Service

\#more services need to be added? 

__7\.2 Vehicle Brands__

__Brand__

Toyota

Honda

Nissan

Lexus

BMW

Mercedes

Audi

Porsche

Land Rover

Jeep

Ford

Chevrolet

Mitsubishi

\#more brands needed, refer dubizzle

__7\.3 Price Bands__

•  budget

•  mid\_range

•  premium

\#add mixed field if reviews vary

__7\.4 Trust Signals \(aggregate\)__

•  low — repeated complaints, overcharging language, broken promises

•  medium — mixed signals, some reliability concerns, some positive

•  high — consistent transparency, reliable, repeat\-visit language

\#add mixed field if reviews vary

__7\.5 Speed Signals__

•  low — slow, waiting, long turnaround mentioned

•  medium — no strong signal

•  high — quick, fast, same day, prompt mentioned

\#add mixed field if reviews vary

__7\.6 Customer Segments__

•  budget — cheap, affordable, value, cost\-conscious language

•  general — mixed, standard services

•  premium — quality\-focused, careful, worth the price

•  luxury — premium brands, specialist attention, high\-end

•  fleet — company cars, multiple vehicles, commercial

__8\. Evidence Thresholds and Cold\-Start Handling__

The enrichment pipeline checks review count before writing any intelligence\. This prevents low\-evidence garages from generating misleading tags\.

__Review Count__

__Pipeline Behaviour__

__Profile Completeness__

__UI Badge__

0–4

Pipeline skips enrichment entirely

new

"New listing" badge

4–9

Extraction runs; only high\-confidence \(≥0\.85\) signals written

limited

"Limited data" badge

10–15

Full extraction and aggregation run at standard thresholds

partial

Confidence indicator shown

16\+

Full pipeline runs; no restrictions

full

No badge — full profile

__8\.1 Minimum Evidence Per Signal Type__

__Signal__

__Minimum Evidence Required__

service\_specialisation tag

4\+ reviews mentioning the service

brand\_specialisation tag

4\+ reviews mentioning the brand

trust\_score

5\+ reviews containing trust\-bearing language

price\_score

4\+ reviews containing price sentiment

best\_for tag

3\+ reviews supporting the tag

avoid\_for tag

3\+ reviews with negative signal for the tag

__8\.2 Fallback for Data\-Sparse Garages__

For garages with 0–4 reviews, name and business category inference provides basic tags:

•  Garage named 'Al Quoz BMW Specialist' → BMW brand tag \+ Al Quoz location tag

•  Google business category 'Tyre Shop' → Tyres service tag

•  All inferred\-only tags carry source\_type='inferred' and are visually distinguished in the UI

What about name and business category that does not provide high confidence inference\.

__9\. Hallucination Prevention Rules__

__Rule__

Never invent a service tag not evidenced in review text

Never invent a brand specialisation without review evidence

Never infer pricing without explicit pricing sentiment in the review

Never fabricate 'best for' or 'avoid for' tags

Never emit a value outside the controlled ontology \(Section 7\)

Never string together adjacent review phrases as if they were one review

If evidence is ambiguous or sparse: omit the field, reduce confidence, or mark unknown

No speculative outputs\. Every tag must be traceable to review evidence\.

__10\. Prompting Strategy__

__Rule__

__Detail__

Schema\-bound output

Every prompt specifies a strict JSON output schema\. Model is instructed to return ONLY valid JSON\.

Deterministic temperature

All extraction prompts use temperature=0\. No creativity\.

Ontology injection

Controlled vocabulary lists are injected directly into the prompt\.

Negative examples

Prompts include explicit 'do not do' examples for known failure modes\.

Versioning

Every prompt has a version identifier stored in model\_version column\.

No inline prompts

Prompts are stored in /worker/src/prompts/ as versioned \.txt or \.py files\. Never hardcoded in business logic\.

Groq vs Claude prompt parity 

The same logical prompt is maintained for both providers\. Groq version may include stricter schema reminders due to lower JSON reliability\.

\#add prompt validation to avoid prompt injection

__11\. Scoring Logic__

AI outputs raw signals\. The pipeline aggregates them into scores\. Scores are stored in garage\_scores and used by the ranking engine\.

__Score__

__Range__

__Derivation__

trust\_score

0\.0–1\.0

Aggregate of trust\_signal='high' frequency, complaint density \(negative\), repeat\-visit language frequency

speed\_score

0\.0–1\.0

Frequency of speed\_signal='high' mentions vs 'low' mentions

price\_score

0\.0–1\.0

0\.0 = very expensive, 1\.0 = very cheap\. Derived from price\_sentiment distribution

luxury\_score

0\.0–1\.0

Frequency of luxury/premium customer segment signals

budget\_score

0\.0–1\.0

Frequency of budget customer segment signals

review\_confidence\_score

0\.0–1\.0

Volume × evidence density × signal consistency

*AI does not compute the final search ranking score\. That is the ranking engine's responsibility\.*

__12\. Fallback Rules__

__Failure scenario__

__Action__

Groq returns invalid JSON

Retry with repair prompt\. After 3 failures → fall back to Claude Haiku\. Log fallback event\.

Groq rate limit hit

Queue job for retry after 60s\. No user impact \(async\)\.

Claude Haiku unavailable \(live\)

Return structured regex fallback parser result\. Log degraded\_mode=true\.

Extraction confidence < 0\.5

Suppress the specific field\. Do not write to DB\.

Aggregation below evidence threshold

Skip tag/score write\. Leave existing data unchanged\.

Pipeline crash

Preserve raw review data\. Mark garage for re\-enrichment\. Do not block garage listing\.

__13\. Human Override Rules__

Admin overrides supersede all AI outputs and are stored in admin\_overrides table\.

•  All AI outputs are versioned \(model\_version column\) and auditable

•  Admin can override any tag, score, or metadata field

•  Override reason must be recorded

•  Overridden values survive re\-enrichment \(override\_value takes precedence over new AI output\)

•  Admin can manually trigger re\-enrichment via POST /admin/garages/:id/enrich

__14\. Observability__

Every LLM call must emit structured logs\. Every enrichment job must update pipeline metrics\.

__Metric__

__Alert threshold__

Groq extraction JSON failure rate

> 10% in any 1\-hour window

Groq → Claude fallback rate

> 20% in any 1\-hour window

Hallucination rejection rate \(ontology\)

> 5% — review prompt quality

Low\-confidence suppression rate

> 30% — signal for prompt tuning

Admin override rate

> 15% on new enrichments — signal for AI quality issues

Query resolution latency \(Claude\)

p95 > 2s — alert on Claude API degradation

__15\. Success Criteria__

AI succeeds when it reliably converts messy review text into structured, evidence\-backed garage intelligence with precision high enough to improve search and decision quality — at near\-zero marginal cost using the hybrid Groq \+ Claude approach\.

*GarageIQ UAE — AI Intelligence Specification v1\.1 — Internal Engineering Reference*

