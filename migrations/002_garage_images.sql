-- Run in Supabase Dashboard → SQL Editor
-- Adds image_url column and sets Cloudinary URLs for all 15 seeded garages

ALTER TABLE garages ADD COLUMN IF NOT EXISTS image_url TEXT;
ALTER TABLE garage_scores ADD COLUMN IF NOT EXISTS ai_summary TEXT;

UPDATE garages SET image_url = CASE slug
  WHEN 'al-quoz-bmw-specialist'           THEN 'https://res.cloudinary.com/darctkbah/image/upload/v1779062663/garageiq/garages/al-quoz-bmw-specialist.jpg'
  WHEN 'sharjah-budget-tyre-centre'       THEN 'https://res.cloudinary.com/darctkbah/image/upload/v1779062702/garageiq/garages/sharjah-budget-tyre-centre.jpg'
  WHEN 'german-auto-care-mussafah'        THEN 'https://res.cloudinary.com/darctkbah/image/upload/v1779062705/garageiq/garages/german-auto-care-mussafah.jpg'
  WHEN 'jlt-engine-diagnostics'           THEN 'https://res.cloudinary.com/darctkbah/image/upload/v1779062709/garageiq/garages/jlt-engine-diagnostics.jpg'
  WHEN 'deira-quick-lube-service'         THEN 'https://res.cloudinary.com/darctkbah/image/upload/v1779062712/garageiq/garages/deira-quick-lube-service.jpg'
  WHEN 'honda-specialist-al-nahda-sharjah' THEN 'https://res.cloudinary.com/darctkbah/image/upload/v1779062722/garageiq/garages/honda-specialist-al-nahda-sharjah.jpg'
  WHEN 'toyota-lexus-care-dubai'          THEN 'https://res.cloudinary.com/darctkbah/image/upload/v1779062763/garageiq/garages/toyota-lexus-care-dubai.jpg'
  WHEN 'bur-dubai-body-paint-works'       THEN 'https://res.cloudinary.com/darctkbah/image/upload/v1779062728/garageiq/garages/bur-dubai-body-paint-works.jpg'
  WHEN 'ajman-ac-specialist'              THEN 'https://res.cloudinary.com/darctkbah/image/upload/v1779062755/garageiq/garages/ajman-ac-specialist.jpg'
  WHEN 'marina-prestige-auto'             THEN 'https://res.cloudinary.com/darctkbah/image/upload/v1779062749/garageiq/garages/marina-prestige-auto.png'
  WHEN 'rak-auto-repair'                  THEN 'https://res.cloudinary.com/darctkbah/image/upload/v1779062752/garageiq/garages/rak-auto-repair.jpg'
  WHEN 'silicon-oasis-suspension-experts' THEN 'https://res.cloudinary.com/darctkbah/image/upload/v1779062766/garageiq/garages/silicon-oasis-suspension-experts.jpg'
  WHEN 'sharjah-motor-works'              THEN 'https://res.cloudinary.com/darctkbah/image/upload/v1779062790/garageiq/garages/sharjah-motor-works.jpg'
  WHEN 'karama-electrical-diagnostics'    THEN 'https://res.cloudinary.com/darctkbah/image/upload/v1779062770/garageiq/garages/karama-electrical-diagnostics.jpg'
  WHEN 'umm-ramool-korean-car-specialist' THEN 'https://res.cloudinary.com/darctkbah/image/upload/v1779062773/garageiq/garages/umm-ramool-korean-car-specialist.jpg'
  ELSE image_url
END
WHERE slug IN (
  'al-quoz-bmw-specialist','sharjah-budget-tyre-centre','german-auto-care-mussafah',
  'jlt-engine-diagnostics','deira-quick-lube-service','honda-specialist-al-nahda-sharjah',
  'toyota-lexus-care-dubai','bur-dubai-body-paint-works','ajman-ac-specialist',
  'marina-prestige-auto','rak-auto-repair','silicon-oasis-suspension-experts',
  'sharjah-motor-works','karama-electrical-diagnostics','umm-ramool-korean-car-specialist'
);
