__GarageIQ UAE__

API Contract Specification

*v1\.1  —  Customer\-Facing Product  —  Internal Engineering Reference*

*This document covers customer\-facing endpoints only\. Admin endpoints use a separate auth guard and are operated exclusively by the GarageIQ team\. Monetisation endpoints are post\-MVP scope\. Native mobile app is post\-MVP — MVP client is a PWA \(Next\.js\)\.*

__1\. Purpose__

This document defines the canonical API contract for GarageIQ UAE\. It is the source of truth for frontend/backend integration\.

__Establishes__

Endpoint contracts — method, path, auth, request/response schemas

Validation rules and error contracts

Pagination standards

API ownership boundaries

Location resolution strategy

Admin endpoint separation

__2\. API Principles__

__Principle__

__Definition__

REST\-first

MVP uses REST APIs with predictable resource\-oriented contracts\.

Typed contracts only

All request and response payloads must be schema\-validated at the NestJS pipe layer\.

Consistent response envelopes

All endpoints return consistent success/error shapes\.

Search is intent\-driven

Search endpoints accept natural language and structured inputs\. Raw text is never ranked directly\.

AI outputs are product primitives

Frontend never consumes raw LLM output\. All AI signals pass through the enrichment pipeline first\.

Location resolution is text\-first

Named locations \(emirate/area\) are resolved via text match on garage\_locations\. PostGIS is reserved for device\-coordinate 'near me' queries only\.

Admin is fully isolated

Admin endpoints use a separate JWT guard, separate auth endpoint, and are unreachable by user tokens\.

__3\. Base Conventions__

__Convention__

__Value__

Base URL

/api/v1

Content\-Type

application/json

User Auth

Bearer JWT — header: Authorization: Bearer <token>

Admin Auth

Bearer JWT \(separate secret\) — header: Authorization: Bearer <admin\_token>

Token expiry

User access: 15 min | User refresh: 7 days | Admin: 2 hours \(no refresh\)

__4\. Standard Response Envelope__

__4\.1 Success__

\{

  "success": true,

  "data": \{\},

  "meta": \{\},

  "error": null

\}

__4\.2 Error__

\{

  "success": false,

  "data": null,

  "meta": \{\},

  "error": \{

    "code": "VALIDATION\_ERROR",

    "message": "Invalid request payload",

    "details": \{\}

  \}

\}

__5\. Error Codes__

__Code__

__Meaning__

VALIDATION\_ERROR

Request payload failed schema validation

UNAUTHORIZED

Missing or invalid JWT token

FORBIDDEN

Valid token but insufficient permissions \(e\.g\. user token on admin endpoint\)

NOT\_FOUND

Resource does not exist

CONFLICT

Duplicate resource \(e\.g\. duplicate review\)

RATE\_LIMITED

Too many requests — back off and retry

INTERNAL\_ERROR

Unhandled server error — log and alert

__6\. Auth APIs__

__6\.1 POST /auth/signup__

Create user account\. Sends OTP via email\.

// Request

\{ "email": "user@example\.com", "full\_name": "John Doe" \}

 

// Response

\{ "success": true, "data": \{ "user\_id": "uuid", "otp\_sent": true \} \}

__6\.2 POST /auth/verify\-otp__

Verify OTP and issue JWT tokens\.

// Request

\{ "email": "user@example\.com", "otp": "123456" \}

 

// Response

\{

  "success": true,

  "data": \{

    "access\_token": "jwt",

    "refresh\_token": "jwt",

    "user": \{ "id": "uuid", "email": "\.\.\.", "full\_name": "\.\.\." \}

  \}

\}

__6\.3 POST /auth/google__

Google OAuth login via Passport\.js Google strategy\. Returns same token shape as 6\.2\.

__6\.4 POST /auth/refresh__

Exchange refresh token for a new access token\.

// Request

\{ "refresh\_token": "jwt" \}

 

// Response

\{ "success": true, "data": \{ "access\_token": "jwt" \} \}

__7\. User APIs__

*All /users endpoints require Bearer JWT \(user token\)\. Admin token cannot access these\.*

__7\.1 GET /users/me__

Get current user profile\.

// Response

\{

  "success": true,

  "data": \{

    "id": "uuid",

    "email": "user@example\.com",

    "full\_name": "John Doe",

    "profile\_image\_url": "https://\.\.\.",

    "created\_at": "2025\-01\-15T10:00:00Z"

  \}

\}

__7\.2 PATCH /users/me__

Update current user profile\. All fields optional\.

// Request

\{ "full\_name": "Updated Name", "profile\_image\_url": "https://\.\.\." \}

__8\. Vehicle APIs__

__8\.1 POST /vehicles__

Add a vehicle to the user's profile\. Used for personalised garage recommendations\.

// Request

\{

  "make": "Honda",

  "model": "Accord",

  "year": 2015,

  "trim": "EX",       // optional

  "mileage\_km": 120000  // optional

\}

__8\.2 GET /vehicles__

List all vehicles for the authenticated user\.

__8\.3 PATCH /vehicles/:id__

Update a vehicle\. All fields optional\.

__8\.4 DELETE /vehicles/:id__

Delete a vehicle from user profile\.

__9\. Search APIs__

__9\.1 POST /search/query__

Primary search endpoint\. Accepts natural language, structured input, or hybrid\. Internally routes through query resolution \(Claude Haiku\) then candidate retrieval and ranking\.

*Location resolution strategy: if the query contains a named location \('Sharjah', 'Al Quoz'\), it is extracted by Claude and matched via text against garage\_locations\.emirate / city / area\. No geocoding API is used\. Device coordinates \(location\.lat/lng\) are used ONLY when no named location is present in the query — in that case PostGIS ST\_DWithin applies a radius search\. Named location always takes precedence over device coordinates\.*

// Request

\{

  "query": "Need cheap Honda tyre replacement in Sharjah",  // natural language

  "vehicle\_id": "uuid",       // optional — uses saved vehicle for personalisation

  "location": \{

    "lat": 25\.2048,           // device coords — used ONLY if no named location in query

    "lng": 55\.2708

  \},

  "filters": \{

    "price\_band": "budget",   // budget | mid\_range | premium

    "service\_type": "Tyres",  // controlled ontology value

    "brand": "Honda",         // controlled ontology value

    "radius\_km": 15           // only applied when using device coords, not named location

  \},

  "page": 1,

  "limit": 20

\}

// Response

\{

  "success": true,

  "data": \{

    "query\_resolution": \{

      "service\_type": "Tyres",

      "brand": "Honda",

      "price\_band": "budget",

      "urgency": null

    \},

    "location\_resolution": \{

      "strategy": "named\_location",   // "named\_location" | "device\_coords" | "none"

      "resolved\_area": "Sharjah",     // the matched text from garage\_locations

      "device\_coords\_used": false

    \},

    "results": \[

      \{

        "id": "uuid",

        "name": "Garage Name",

        "area": "Al Nahda, Sharjah",

        "rating": 4\.6,

        "review\_count": 214,

        "distance\_km": 2\.4,            // null if named\_location strategy

        "relevance\_score": 0\.87,

        "profile\_completeness": "full", // full | partial | limited | new

        "scores": \{

          "trust": 0\.82,

          "speed": 0\.74,

          "price": 0\.91

        \},

        "top\_tags": \["Tyres", "Honda", "Budget"\],

        "price\_band": "budget"

      \}

    \]

  \},

  "meta": \{ "page": 1, "limit": 20, "total": 47 \}

\}

__9\.2 GET /search/suggestions__

Returns autocomplete suggestions for the search bar\.

__Param__

__Type__

__Required__

__Notes__

q

string

yes

Partial query string \(min 2 chars\)

lat

number

no

Device latitude

lng

number

no

Device longitude

__9\.3 GET /search/areas__

Returns list of canonical UAE areas and emirates for use in location filter autocomplete\. Sourced from distinct garage\_locations\.area and garage\_locations\.emirate values — no external geocoding API\.

// Response

\{

  "success": true,

  "data": \{

    "emirates": \["Dubai", "Sharjah", "Abu Dhabi", "Ajman", "Ras Al Khaimah", "Fujairah", "Umm Al Quwain"\],

    "areas": \["Al Quoz", "Ras Al Khor", "Deira", "Bur Dubai", "Al Nahda", "Industrial Area 1", \.\.\.\]

  \}

\}

__10\. Garage APIs__

__10\.1 GET /garages__

List garages with structured filters\. All params optional — returns all active garages if none provided\.

__Param__

__Type__

__Notes__

area

string

Matches garage\_locations\.area \(text, case\-insensitive\)

emirate

string

Matches garage\_locations\.emirate \(text, case\-insensitive\)

brand

string

Controlled ontology — must match garage\_brand\_specializations\.brand\_name

service

string

Controlled ontology — must match garage\_services\.service\_name

price\_band

string

budget | mid\_range | premium

min\_rating

number

0\.0–5\.0

page

int

Default 1

limit

int

Default 20, max 50

__10\.2 GET /garages/:id__

Get full garage detail including AI\-generated intelligence profile\.

// Response

\{

  "success": true,

  "data": \{

    "id": "uuid",

    "name": "Garage Name",

    "slug": "garage\-name\-al\-quoz",

    "phone": "\+971\.\.\.",

    "whatsapp": "\+971\.\.\.",

    "rating": 4\.7,

    "review\_count": 483,

    "is\_verified": true,

    "profile\_completeness": "full",   // full | partial | limited | new

    "profile\_badge": null,            // "Limited data" | "New listing" | null

    "location": \{

      "address\_line": "\.\.\.",

      "area": "Al Quoz",

      "city": "Dubai",

      "emirate": "Dubai",

      "latitude": 25\.1234,

      "longitude": 55\.5678

    \},

    "scores": \{

      "trust": 0\.88,

      "speed": 0\.71,

      "price": 0\.45,

      "overall": 0\.82

    \},

    "tags": \[

      \{ "type": "best\_for", "value": "BMW AC", "confidence": 0\.94 \},

      \{ "type": "avoid\_for", "value": "Budget Repairs", "confidence": 0\.78 \}

    \],

    "services": \[

      \{ "name": "AC Repair", "confidence": 0\.96 \},

      \{ "name": "Diagnostics", "confidence": 0\.91 \}

    \],

    "brand\_specializations": \[

      \{ "brand": "BMW", "confidence": 0\.93 \},

      \{ "brand": "Porsche", "confidence": 0\.85 \}

    \],

    "ai\_summary": "Well\-rated for BMW diagnostics and AC repair\. Premium pricing\.",

    "reviews\_preview": \[\]

  \}

\}

__10\.3 GET /garages/:id/reviews__

Paginated garage reviews from both external \(ingested\) and user\-submitted sources\.

__Param__

__Type__

__Notes__

source\_type

string

external | user | all \(default: all\)

page

int

Default 1

limit

int

Default 10, max 30

__10\.4 POST /garages/:id/favorite__

Save garage to user favourites\. Idempotent — no error if already saved\.

__10\.5 DELETE /garages/:id/favorite__

Remove garage from user favourites\.

__11\. Review APIs__

__11\.1 POST /reviews__

Submit a user review\. Review enters moderation queue immediately \(moderation\_status: pending\)\. User sees optimistic UI\. Triggers re\-enrichment of garage AI profile on approval\.

// Request

\{

  "garage\_id": "uuid",

  "rating": 4\.5,

  "review\_text": "Great for BMW AC, expensive but worth it\.",

  "service\_type": "AC Repair",    // optional, controlled ontology

  "vehicle\_make": "BMW",          // optional

  "vehicle\_model": "X5"           // optional

\}

 

// Response

\{

  "success": true,

  "data": \{

    "id": "uuid",

    "moderation\_status": "pending",

    "message": "Review submitted and pending approval\."

  \}

\}

__11\.2 PATCH /reviews/:id__

Edit own review\. Only allowed if review belongs to authenticated user\. Triggers re\-moderation\.

__11\.3 DELETE /reviews/:id__

Delete own review\. Hard delete\. Triggers garage score recomputation\.

__12\. Lead APIs__

*Lead tracking records monetisable user actions \(call tap, WhatsApp tap\)\. No payment processing or billing logic exists at MVP\. Lead data is stored for post\-MVP monetisation analytics\.*

__12\.1 POST /leads__

Track a lead action\. Called by frontend on call/WhatsApp button tap\.

// Request

\{

  "garage\_id": "uuid",

  "lead\_type": "whatsapp",        // call | whatsapp | click

  "source\_surface": "garage\_detail"  // search | garage\_detail

\}

 

// Response

\{ "success": true, "data": \{ "id": "uuid" \} \}

__13\. Favourites APIs__

__13\.1 GET /favorites__

List all saved garages for authenticated user\. Returns full garage card data\.

// Response

\{

  "success": true,

  "data": \[ \{ /\* garage card object \*/ \} \],

  "meta": \{ "page": 1, "limit": 20, "total": 8 \}

\}

__14\. Chat / Query Resolution APIs__

*Query resolution uses Claude Haiku \(claude\-haiku\-4\-5\) for all live user\-facing calls\. This is the only endpoint that calls the LLM synchronously in the request path\. Rate limit is strict to control cost\.*

__14\.1 POST /chat/resolve\-query__

Converts natural language user input into structured search intent\. Called by the search flow before 9\.1 POST /search/query when query is natural language\.

// Request

\{ "message": "Need BMW AC repair in Al Quoz under 800 AED" \}

 

// Response

\{

  "success": true,

  "data": \{

    "resolved\_query": \{

      "service\_type": "AC Repair",

      "vehicle\_brand": "BMW",

      "vehicle\_model": null,

      "location\_text": "Al Quoz",

      "price\_band": "budget",

      "budget\_max\_aed": 800,

      "urgency": null

    \},

    "confidence": 0\.95,

    "llm\_provider": "claude\-haiku\-4\-5"

  \}

\}

*location\_text is a raw extracted string \(e\.g\. 'Al Quoz'\)\. The search module resolves it to matching garages via text match on garage\_locations — no geocoding occurs at this step\.*

__15\. Admin APIs__

*Admin endpoints are internal\-only\. They are protected by a separate admin JWT guard \(different secret from user tokens\)\. User tokens cannot access admin endpoints — the guard returns 403 FORBIDDEN regardless of user role\. Admin users are created manually — no self\-signup exists\.*

__15\.0 POST /admin/auth/login__

Admin\-only login\. Separate from user auth\. Returns a short\-lived admin JWT \(2 hours, no refresh\)\.

// Request

\{ "email": "admin@garageiq\.ae", "password": "\.\.\." \}

 

// Response

\{ "success": true, "data": \{ "access\_token": "admin\_jwt", "expires\_in": 7200 \} \}

__15\.1 Garage Management__

__Method__

__Path__

__Purpose__

GET

/admin/garages

List all garages with full metadata

PATCH

/admin/garages/:id

Edit garage metadata \(name, contact, category\)

PATCH

/admin/garages/:id/tags

Override or suppress AI\-generated tags

PATCH

/admin/garages/:id/scores

Override garage trust/speed/price scores

PATCH

/admin/garages/:id/verify

Set is\_verified = true / false

PATCH

/admin/garages/:id/feature

Set is\_featured = true / false \(post\-MVP\)

__15\.2 Review Moderation__

__Method__

__Path__

__Purpose__

GET

/admin/reviews/moderation

List reviews pending moderation

PATCH

/admin/reviews/:id/moderate

Approve, reject, or flag a review

__15\.3 Pipeline Monitoring__

__Method__

__Path__

__Purpose__

GET

/admin/jobs/status

Check ingestion and enrichment pipeline health

POST

/admin/garages/:id/enrich

Manually trigger AI re\-enrichment for a garage

__16\. Pagination Standard__

__Field__

__Location__

__Notes__

page

Request query/body

1\-indexed, default 1

limit

Request query/body

Default 20, endpoint\-specific max

total

Response meta

Total matching records

total\_pages

Response meta

Computed: ceil\(total / limit\)

__17\. Validation Rules__

•  All payloads schema\-validated via NestJS pipes \(class\-validator \+ class\-transformer\)

•  UUID validation on all :id params and body UUIDs

•  Numeric ranges enforced \(rating: 1\.0–5\.0, year: 1980–current\+1\)

•  All string inputs trimmed and max\-length enforced

•  Enum fields \(price\_band, service\_type, brand, lead\_type\) validated against controlled ontology

•  Unknown fields rejected — no passthrough of undeclared properties

•  AI output values schema\-validated before storage \(Pydantic on Python side, Zod on Node side\)

__18\. Rate Limits__

__Endpoint group__

__Limit__

__Reason__

POST /auth/signup

5/min per IP

Prevent spam account creation

POST /auth/verify\-otp

10/min per IP

Prevent OTP brute force

POST /search/query

30/min per user

Moderate — LLM cost per query

POST /chat/resolve\-query

20/min per user

Strict — synchronous Claude Haiku call

POST /reviews

5/hour per user

Prevent review spam

POST /leads

60/min per user

Moderate — fire\-and\-forget tracking

GET /garages, GET /garages/:id

120/min per user

High — cacheable reads

__19\. Module Ownership__

__NestJS Module__

__Owns__

AuthModule

POST /auth/\* — user signup, OTP, Google OAuth, token refresh

UsersModule

GET|PATCH /users/me

VehiclesModule

POST|GET|PATCH|DELETE /vehicles/\*

SearchModule

POST /search/query, GET /search/suggestions, GET /search/areas, POST /chat/resolve\-query

GaragesModule

GET /garages, GET /garages/:id, GET /garages/:id/reviews, POST|DELETE /garages/:id/favorite

ReviewsModule

POST|PATCH|DELETE /reviews/\*

LeadsModule

POST /leads

FavouritesModule

GET /favorites

AdminModule

POST /admin/auth/login, all /admin/\* endpoints — separate guard

*GarageIQ UAE — API Contract Specification v1\.1 — Internal Engineering Reference*

