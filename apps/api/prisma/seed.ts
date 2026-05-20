import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const PILOT_GARAGES = [
  {
    name: "Precision EuroCare",
    slug: "precision-eurocare-al-quoz",
    phone: "+97141234567",
    whatsapp: "+971501234567",
    primaryCategory: "European Specialist",
    area: "Al Quoz",
    city: "Dubai",
    emirate: "Dubai",
    lat: 25.1372,
    lng: 55.2314,
    reviews: [
      { rating: 4.8, text: "Excellent BMW service, honest pricing.", author: "Ahmed K." },
      { rating: 4.5, text: "Fixed my AC quickly. Professional team.", author: "Sarah M." },
      { rating: 5.0, text: "Best Porsche garage in Dubai.", author: "James L." },
    ],
    services: ["AC Repair", "Engine Repair", "Brake Service"],
    brands: ["BMW", "Porsche", "Mercedes"],
    scores: { trust: 0.88, speed: 0.75, price: 0.45, overall: 0.82 },
    completeness: "full",
    tags: [
      { type: "best_for", value: "BMW AC Repair" },
      { type: "price", value: "premium" },
      { type: "trust", value: "Highly rated" },
    ],
  },
  {
    name: "QuickFix Auto Garage",
    slug: "quickfix-auto-sharjah",
    phone: "+97165234567",
    whatsapp: "+971509876543",
    primaryCategory: "General Repair",
    area: "Sharjah Industrial",
    city: "Sharjah",
    emirate: "Sharjah",
    lat: 25.3285,
    lng: 55.4033,
    reviews: [
      { rating: 4.2, text: "Cheap tyre replacement, good value.", author: "Omar H." },
      { rating: 3.8, text: "Honda specialist, fast service.", author: "Priya S." },
    ],
    services: ["Tyres", "Oil Change", "Brake Service"],
    brands: ["Honda", "Toyota", "Nissan"],
    scores: { trust: 0.72, speed: 0.85, price: 0.82, overall: 0.76 },
    completeness: "limited",
    tags: [
      { type: "best_for", value: "Budget Tyres" },
      { type: "price", value: "budget" },
    ],
  },
  {
    name: "Marina Motors",
    slug: "marina-motors-dubai",
    phone: "+97144321098",
    whatsapp: null,
    primaryCategory: "Luxury Service",
    area: "Marina",
    city: "Dubai",
    emirate: "Dubai",
    lat: 25.0805,
    lng: 55.1398,
    reviews: [{ rating: 4.0, text: "New garage, limited reviews so far.", author: "Guest" }],
    services: ["Body Work"],
    brands: ["Lexus"],
    scores: { trust: 0.5, speed: 0.5, price: 0.6, overall: 0.45 },
    completeness: "new",
    tags: [] as { type: string; value: string }[],
  },
];

async function main() {
  console.log("Seeding GarageIQ pilot data...");

  for (const g of PILOT_GARAGES) {
    const garage = await prisma.garage.upsert({
      where: { slug: g.slug },
      create: {
        name: g.name,
        slug: g.slug,
        sourceProvider: "seed",
        externalSourceId: `seed-${g.slug}`,
        phone: g.phone,
        whatsapp: g.whatsapp,
        primaryCategory: g.primaryCategory,
        profileCompleteness: g.completeness,
        isVerified: g.completeness === "full",
        location: {
          create: {
            area: g.area,
            city: g.city,
            emirate: g.emirate,
            country: "UAE",
            latitude: g.lat,
            longitude: g.lng,
            addressLine: `${g.area}, ${g.city}`,
          },
        },
        scores: {
          create: {
            trustScore: g.scores.trust,
            speedScore: g.scores.speed,
            priceScore: g.scores.price,
            reviewConfidenceScore:
              g.completeness === "full" ? 0.9 : g.completeness === "limited" ? 0.3 : 0,
            overallScore: g.scores.overall,
            modelVersion: "seed-v1",
          },
        },
      },
      update: { profileCompleteness: g.completeness },
    });

    await prisma.garageService.deleteMany({ where: { garageId: garage.id, sourceType: "seed" } });
    for (const s of g.services) {
      await prisma.garageService.create({
        data: { garageId: garage.id, serviceName: s, confidenceScore: 0.85, sourceType: "seed" },
      });
    }

    await prisma.garageBrandSpecialization.deleteMany({
      where: { garageId: garage.id, sourceType: "seed" },
    });
    for (const b of g.brands) {
      await prisma.garageBrandSpecialization.create({
        data: { garageId: garage.id, brandName: b, confidenceScore: 0.8, sourceType: "seed" },
      });
    }

    await prisma.garageTag.deleteMany({ where: { garageId: garage.id, sourceType: "seed" } });
    for (const t of g.tags) {
      await prisma.garageTag.create({
        data: {
          garageId: garage.id,
          tagType: t.type,
          tagValue: t.value,
          confidenceScore: 0.85,
          sourceType: "seed",
          modelVersion: "seed-v1",
        },
      });
    }

    for (let i = 0; i < g.reviews.length; i++) {
      const r = g.reviews[i];
      const sourceId = `seed-${g.slug}-${i}`;
      await prisma.garageReview.upsert({
        where: {
          sourceProvider_sourceReviewId: { sourceProvider: "seed", sourceReviewId: sourceId },
        },
        create: {
          garageId: garage.id,
          sourceProvider: "seed",
          sourceReviewId: sourceId,
          authorName: r.author,
          rating: r.rating,
          reviewText: r.text,
          reviewDate: new Date(),
        },
        update: {},
      });
    }
  }

  console.log(`Seeded ${PILOT_GARAGES.length} pilot garages.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
