import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

export interface StructuredIntent {
  service_type: string | null;
  brand: string | null;
  price_band: string | null;
  urgency: string | null;
  location_area: string | null;
  location_emirate: string | null;
}

@Injectable()
export class QueryResolverService {
  constructor(private readonly config: ConfigService) {}

  async resolve(query: string): Promise<StructuredIntent> {
    const q = query.toLowerCase();

    const servicePatterns: Record<string, RegExp> = {
      Tyres: /\b(tyre|tire|wheel)\b/i,
      "AC Repair": /\b(ac|a\/c|air.?cond)/i,
      "Oil Change": /\b(oil change|lube)\b/i,
      "Brake Service": /\b(brake)\b/i,
      "Engine Repair": /\b(engine)\b/i,
      "Body Work": /\b(body|dent|paint)\b/i,
      "Battery": /\b(battery)\b/i,
    };

    let service_type: string | null = null;
    for (const [name, re] of Object.entries(servicePatterns)) {
      if (re.test(q)) {
        service_type = name;
        break;
      }
    }

    const brands = [
      "BMW",
      "Mercedes",
      "Audi",
      "Honda",
      "Toyota",
      "Nissan",
      "Porsche",
      "Ford",
      "Chevrolet",
      "Lexus",
    ];
    const brand =
      brands.find((b) => q.includes(b.toLowerCase())) ?? null;

    let price_band: string | null = null;
    if (/\b(cheap|budget|affordable|low cost)\b/i.test(q)) price_band = "budget";
    if (/\b(premium|luxury|expensive|high.?end)\b/i.test(q)) price_band = "premium";
    if (/\b(mid|moderate)\b/i.test(q)) price_band = "mid_range";

    const emirates = ["Dubai", "Sharjah", "Abu Dhabi", "Ajman", "RAK", "Fujairah", "UAQ"];
    const areas = [
      "Al Quoz",
      "Deira",
      "JLT",
      "Marina",
      "Mirdif",
      "Sharjah Industrial",
      "Al Nahda",
    ];

    let location_emirate: string | null = null;
    let location_area: string | null = null;

    for (const e of emirates) {
      if (q.includes(e.toLowerCase())) {
        location_emirate = e === "RAK" ? "Ras Al Khaimah" : e;
        break;
      }
    }
    for (const a of areas) {
      if (q.includes(a.toLowerCase())) {
        location_area = a;
        break;
      }
    }

    const apiKey = this.config.get<string>("GEMINI_API_KEY");
    if (apiKey) {
      try {
        const llm = await this.resolveWithGemini(query, apiKey);
        return { ...llm, location_area: llm.location_area ?? location_area, location_emirate: llm.location_emirate ?? location_emirate };
      } catch (err) {
        console.warn("Gemini resolve failed, using rules", err);
      }
    }

    return {
      service_type,
      brand,
      price_band,
      urgency: /\b(urgent|asap|emergency)\b/i.test(q) ? "urgent" : null,
      location_area,
      location_emirate,
    };
  }

  private async resolveWithGemini(query: string, apiKey: string): Promise<StructuredIntent> {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
    const prompt = `Extract search intent from this UAE garage query as JSON only: {"service_type":string|null,"brand":string|null,"price_band":"budget"|"mid_range"|"premium"|null,"urgency":string|null,"location_area":string|null,"location_emirate":string|null}\nQuery: ${query}`;

    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.1 },
      }),
    });

    if (!res.ok) throw new Error(`Gemini error ${res.status}`);
    const json = (await res.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    const text = json.candidates?.[0]?.content?.parts?.[0]?.text ?? "{}";
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) throw new Error("No JSON in Gemini response");
    return JSON.parse(match[0]) as StructuredIntent;
  }
}
