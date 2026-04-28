import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { anthropic } from "@/lib/claude";
import { rateLimiters, getCached, setCache } from "@/lib/redis";
import { prisma } from "@/lib/prisma";

interface ParsedFilters {
  category?: string;
  city?: string;
  state?: string;
  minPrice?: number;
  maxPrice?: number;
  guests?: number;
  amenities?: string[];
  propertyType?: string;
  instantBook?: boolean;
  petsAllowed?: boolean;
  wifiAvailable?: boolean;
}

interface SearchResult {
  filters: ParsedFilters;
  enhancedQuery: string;
  listings: Record<string, unknown>[];
  explanation: string;
}

const VALID_CATEGORIES = [
  "BEACH","MOUNTAINS","HERITAGE","JUNGLE","CITY","VILLAGE",
  "LAKEFRONT","DESERT","ISLAND","COUNTRYSIDE","BACKWATERS","HILL_STATION",
  "PILGRIMAGE","SPIRITUAL",
];

const VALID_PROPERTY_TYPES = [
  "APARTMENT","HOUSE","VILLA","COTTAGE","FARMHOUSE","HOUSEBOAT",
  "TREEHOUSE","TENT","HERITAGE_HAVELI","STUDIO","BUNGALOW","PALACE",
];

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    const userId = session?.user?.id ?? request.headers.get("x-forwarded-for") ?? "anonymous";

    const { success: withinLimit } = await rateLimiters.ai.limit(userId);
    if (!withinLimit) {
      return NextResponse.json(
        { success: false, error: "Too many AI requests. Please wait a minute." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const query = body?.query;

    if (!query || typeof query !== "string" || query.trim().length < 3 || query.length > 300) {
      return NextResponse.json(
        { success: false, error: "Query must be between 3 and 300 characters." },
        { status: 400 }
      );
    }

    const sanitizedQuery = query.trim();

    // Check cache
    const cacheKey = `ai:search:${sanitizedQuery.toLowerCase().replace(/\s+/g, "-")}`;
    const cached = await getCached<SearchResult>(cacheKey);
    if (cached) {
      return NextResponse.json({ success: true, data: cached, cached: true });
    }

    // Step 1: Claude parses natural language → structured filters
    const parseResponse = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 600,
      messages: [
        {
          role: "user",
          content: `You are a search parser for StayDesi, an Indian homestay platform.
Parse this natural language search query into structured filters.

Query: "${sanitizedQuery}"

Return ONLY valid JSON (no markdown, no explanation) with these fields (all optional):
{
  "category": one of ${JSON.stringify(VALID_CATEGORIES)},
  "propertyType": one of ${JSON.stringify(VALID_PROPERTY_TYPES)},
  "city": string (Indian city name),
  "state": string (Indian state name),
  "minPrice": number (INR per night, NOT paise),
  "maxPrice": number (INR per night, NOT paise),
  "guests": number,
  "amenities": string[] (e.g. ["wifi", "pool", "ac"]),
  "instantBook": boolean,
  "petsAllowed": boolean,
  "wifiAvailable": boolean,
  "enhancedQuery": string (improved search text for display)
}

Rules:
- Only include fields you can confidently extract
- Prices are in INR (rupees), not paise
- Map common Indian destinations: "Coorg"→city:"Madikeri", "Goa"→state:"Goa", "Kashmir"→state:"Jammu and Kashmir"
- "hill station" → category HILL_STATION, "backwaters" → BACKWATERS, "heritage"/"haveli" → HERITAGE
- "temple"/"mandir"/"pilgrimage"/"yatra"/"tirtha" → PILGRIMAGE, "ashram"/"retreat"/"spiritual" → SPIRITUAL
- "Varanasi"/"Haridwar"/"Tirupati"/"Shirdi"/"Amritsar" → consider PILGRIMAGE category
- "cottage"→propertyType COTTAGE, "villa"→VILLA, "houseboat"→HOUSEBOAT`,
        },
      ],
    });

    let filters: ParsedFilters = {};
    let enhancedQuery = sanitizedQuery;

    const parseContent = parseResponse.content[0];
    if (parseContent.type === "text") {
      try {
        const parsed = JSON.parse(parseContent.text);
        enhancedQuery = parsed.enhancedQuery || sanitizedQuery;
        delete parsed.enhancedQuery;
        filters = parsed;
      } catch {
        // If Claude returns invalid JSON, continue with no filters
      }
    }

    // Step 2: Build Prisma query from extracted filters
    const where: Record<string, unknown> = {
      status: "PUBLISHED",
      verificationStatus: "VERIFIED",
    };

    if (filters.category && VALID_CATEGORIES.includes(filters.category)) {
      where.category = filters.category;
    }
    if (filters.propertyType && VALID_PROPERTY_TYPES.includes(filters.propertyType)) {
      where.propertyType = filters.propertyType;
    }
    if (filters.city) {
      where.city = { contains: filters.city, mode: "insensitive" };
    }
    if (filters.state) {
      where.state = { contains: filters.state, mode: "insensitive" };
    }
    if (filters.guests) {
      where.maxGuests = { gte: filters.guests };
    }
    if (filters.instantBook) {
      where.instantBook = true;
    }
    if (filters.petsAllowed) {
      where.petsAllowed = true;
    }
    if (filters.wifiAvailable) {
      where.wifiAvailable = true;
    }

    // Price filter: convert INR to paise for DB query
    if (filters.minPrice || filters.maxPrice) {
      where.pricePerNightInr = {};
      if (filters.minPrice) {
        (where.pricePerNightInr as Record<string, number>).gte = filters.minPrice * 100;
      }
      if (filters.maxPrice) {
        (where.pricePerNightInr as Record<string, number>).lte = filters.maxPrice * 100;
      }
    }

    // Amenity filter: match listings containing ALL requested amenities
    if (filters.amenities && filters.amenities.length > 0) {
      where.amenities = { hasEvery: filters.amenities.map((a: string) => a.toLowerCase()) };
    }

    const listings = await prisma.listing.findMany({
      where,
      include: {
        images: { where: { isCover: true }, take: 1 },
        host: { select: { name: true, image: true, hostProfile: { select: { superhost: true } } } },
      },
      orderBy: [{ avgRating: "desc" }, { bookingCount: "desc" }],
      take: 20,
    });

    // Step 3: Claude ranks results and explains why each matches
    let explanation = `Found ${listings.length} stays matching "${enhancedQuery}"`;

    if (listings.length > 0) {
      const listingSummaries = listings.slice(0, 10).map((l, i) => (
        `${i + 1}. "${l.title}" in ${l.city}, ${l.state} — ₹${l.pricePerNightInr / 100}/night, ${l.avgRating}★ (${l.reviewCount} reviews), ${l.bedrooms}BR/${l.maxGuests} guests`
      )).join("\n");

      const explainResponse = await anthropic.messages.create({
        model: "claude-sonnet-4-20250514",
        max_tokens: 400,
        messages: [
          {
            role: "user",
            content: `A user searched StayDesi for: "${sanitizedQuery}"

We found these listings:
${listingSummaries}

Write a brief, friendly 2-3 sentence summary explaining why these results match the search. Mention the top 1-2 highlights. Keep it under 100 words. Use ₹ for prices. Do NOT use markdown.`,
          },
        ],
      });

      const explainContent = explainResponse.content[0];
      if (explainContent.type === "text") {
        explanation = explainContent.text;
      }
    }

    // Format response
    const formattedListings = listings.map((l) => ({
      id: l.id,
      title: l.title,
      slug: l.slug,
      city: l.city,
      state: l.state,
      propertyType: l.propertyType,
      category: l.category,
      pricePerNight: l.pricePerNightInr / 100,
      avgRating: l.avgRating,
      reviewCount: l.reviewCount,
      maxGuests: l.maxGuests,
      bedrooms: l.bedrooms,
      instantBook: l.instantBook,
      coverImage: l.images[0]?.url ?? null,
      hostName: l.host.name,
      isSuperhost: l.host.hostProfile?.superhost ?? false,
    }));

    const result: SearchResult = {
      filters,
      enhancedQuery,
      listings: formattedListings,
      explanation,
    };

    // Cache for 5 minutes
    await setCache(cacheKey, result, 300);

    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    console.error("AI Search error:", error);
    return NextResponse.json(
      { success: false, error: "AI search temporarily unavailable" },
      { status: 500 }
    );
  }
}
