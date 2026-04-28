import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { anthropic } from "@/lib/claude";
import { rateLimiters, getCached, setCache } from "@/lib/redis";
import { prisma } from "@/lib/prisma";

const VALID_PROPERTY_TYPES = [
  "APARTMENT","HOUSE","VILLA","COTTAGE","FARMHOUSE","HOUSEBOAT",
  "TREEHOUSE","TENT","HERITAGE_HAVELI","STUDIO","BUNGALOW","PALACE",
];

interface PriceInput {
  city: string;
  state: string;
  propertyType: string;
  amenities: string[];
  bedrooms: number;
  bathrooms: number;
  maxGuests: number;
  season?: string;       // e.g. "peak", "off-season", "festive"
  checkIn?: string;      // ISO date
  checkOut?: string;     // ISO date
}

interface PriceSuggestion {
  suggestedPriceInr: number;
  priceRangeLow: number;
  priceRangeHigh: number;
  cleaningFeeInr: number;
  securityDepositInr: number;
  weeklyDiscountPct: number;
  monthlyDiscountPct: number;
  reasoning: string;
  seasonalNote: string;
  comparables: { avgPrice: number; count: number; city: string };
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Authentication required" },
        { status: 401 }
      );
    }

    const { success: withinLimit } = await rateLimiters.ai.limit(session.user.id);
    if (!withinLimit) {
      return NextResponse.json(
        { success: false, error: "Too many AI requests. Please wait a minute." },
        { status: 429 }
      );
    }

    const body: PriceInput = await request.json();

    // Validate
    if (!body.city || typeof body.city !== "string") {
      return NextResponse.json({ success: false, error: "City is required" }, { status: 400 });
    }
    if (!body.state || typeof body.state !== "string") {
      return NextResponse.json({ success: false, error: "State is required" }, { status: 400 });
    }
    if (!body.propertyType || !VALID_PROPERTY_TYPES.includes(body.propertyType)) {
      return NextResponse.json({ success: false, error: "Invalid property type" }, { status: 400 });
    }
    if (!body.bedrooms || body.bedrooms < 1 || body.bedrooms > 20) {
      return NextResponse.json({ success: false, error: "Bedrooms must be 1–20" }, { status: 400 });
    }

    // Cache key based on core inputs
    const cacheKey = `ai:price:${body.city}:${body.propertyType}:${body.bedrooms}:${body.season || "regular"}`.toLowerCase();
    const cached = await getCached<PriceSuggestion>(cacheKey);
    if (cached) {
      return NextResponse.json({ success: true, data: cached, cached: true });
    }

    // Fetch comparable listings from our DB
    const comparables = await prisma.listing.aggregate({
      where: {
        status: "PUBLISHED",
        verificationStatus: "VERIFIED",
        OR: [
          { city: { contains: body.city, mode: "insensitive" } },
          { state: { contains: body.state, mode: "insensitive" } },
        ],
        propertyType: body.propertyType as never,
        bedrooms: { gte: Math.max(1, body.bedrooms - 1), lte: body.bedrooms + 1 },
      },
      _avg: { pricePerNightInr: true },
      _min: { pricePerNightInr: true },
      _max: { pricePerNightInr: true },
      _count: true,
    });

    const avgPricePaise = comparables._avg.pricePerNightInr ?? 0;
    const minPricePaise = comparables._min.pricePerNightInr ?? 0;
    const maxPricePaise = comparables._max.pricePerNightInr ?? 0;
    const comparableCount = comparables._count;

    const comparableInfo = comparableCount > 0
      ? `Our platform data: ${comparableCount} similar listings in/near ${body.city}. Average: ₹${avgPricePaise / 100}/night, Range: ₹${minPricePaise / 100} – ₹${maxPricePaise / 100}/night.`
      : `No existing comparable listings on our platform for ${body.city}.`;

    const seasonText = body.season
      ? `Season: ${body.season}`
      : body.checkIn && body.checkOut
        ? `Dates: ${body.checkIn} to ${body.checkOut}`
        : "Season: regular (no specific dates)";

    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 800,
      messages: [
        {
          role: "user",
          content: `You are a pricing expert for StayDesi, India's homestay platform. Suggest competitive INR pricing.

Property details:
- Type: ${body.propertyType.replace("_", " ")}
- Location: ${body.city}, ${body.state}, India
- Bedrooms: ${body.bedrooms}, Bathrooms: ${body.bathrooms || 1}, Max guests: ${body.maxGuests || body.bedrooms * 2}
- Amenities: ${(body.amenities || []).slice(0, 20).join(", ") || "standard"}
- ${seasonText}

${comparableInfo}

Consider these factors for Indian market pricing:
- Tier 1 cities (Mumbai, Delhi, Bangalore) command 30-50% premium
- Tourist hotspots (Goa, Manali, Munnar) have strong seasonality
- Heritage properties command 20-40% premium
- Peak seasons: Oct–Mar for beaches, Apr–Jun for mountains, festival periods (Diwali, Holi)
- Budget travelers expect < ₹2000, mid-range ₹2000–₹8000, luxury > ₹8000
- HOUSEBOAT and TREEHOUSE are niche — can command premiums

Return ONLY valid JSON:
{
  "suggestedPriceInr": number (INR per night),
  "priceRangeLow": number (lowest reasonable price),
  "priceRangeHigh": number (highest reasonable price),
  "cleaningFeeInr": number (suggested cleaning fee),
  "securityDepositInr": number (suggested security deposit),
  "weeklyDiscountPct": number (7-20),
  "monthlyDiscountPct": number (15-35),
  "reasoning": "2-3 sentence explanation of pricing logic",
  "seasonalNote": "1 sentence about seasonal pricing for this location"
}`,
        },
      ],
    });

    const content = message.content[0];
    if (content.type !== "text") {
      return NextResponse.json(
        { success: false, error: "Failed to generate pricing" },
        { status: 500 }
      );
    }

    let suggestion: Record<string, unknown>;
    try {
      suggestion = JSON.parse(content.text);
    } catch {
      const jsonMatch = content.text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        suggestion = JSON.parse(jsonMatch[0]);
      } else {
        return NextResponse.json(
          { success: false, error: "Failed to parse pricing suggestion" },
          { status: 500 }
        );
      }
    }

    const result: PriceSuggestion = {
      suggestedPriceInr: Number(suggestion.suggestedPriceInr) || 3000,
      priceRangeLow: Number(suggestion.priceRangeLow) || 1500,
      priceRangeHigh: Number(suggestion.priceRangeHigh) || 8000,
      cleaningFeeInr: Number(suggestion.cleaningFeeInr) || 500,
      securityDepositInr: Number(suggestion.securityDepositInr) || 2000,
      weeklyDiscountPct: Math.min(30, Math.max(0, Number(suggestion.weeklyDiscountPct) || 10)),
      monthlyDiscountPct: Math.min(50, Math.max(0, Number(suggestion.monthlyDiscountPct) || 25)),
      reasoning: String(suggestion.reasoning || "Based on market analysis for this location and property type."),
      seasonalNote: String(suggestion.seasonalNote || "Pricing may vary based on season."),
      comparables: {
        avgPrice: avgPricePaise / 100,
        count: comparableCount,
        city: body.city,
      },
    };

    // Cache for 1 hour
    await setCache(cacheKey, result, 3600);

    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    console.error("AI Suggest Price error:", error);
    return NextResponse.json(
      { success: false, error: "Price suggestion temporarily unavailable" },
      { status: 500 }
    );
  }
}
