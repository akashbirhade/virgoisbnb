import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { anthropic } from "@/lib/claude";
import { rateLimiters } from "@/lib/redis";

const VALID_PROPERTY_TYPES = [
  "APARTMENT","HOUSE","VILLA","COTTAGE","FARMHOUSE","HOUSEBOAT",
  "TREEHOUSE","TENT","HERITAGE_HAVELI","STUDIO","BUNGALOW","PALACE",
];

interface GenerateInput {
  propertyType: string;
  city: string;
  state: string;
  amenities: string[];
  nearbyAttractions?: string[];
  bedrooms?: number;
  bathrooms?: number;
  maxGuests?: number;
  uniqueFeatures?: string;
}

interface GeneratedContent {
  titleEn: string;
  titleHi: string;
  descriptionEn: string;
  descriptionHi: string;
  houseRules: string[];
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

    const body: GenerateInput = await request.json();

    // Validate required fields
    if (!body.propertyType || !VALID_PROPERTY_TYPES.includes(body.propertyType)) {
      return NextResponse.json(
        { success: false, error: `Invalid propertyType. Must be one of: ${VALID_PROPERTY_TYPES.join(", ")}` },
        { status: 400 }
      );
    }
    if (!body.city || typeof body.city !== "string" || body.city.length > 100) {
      return NextResponse.json(
        { success: false, error: "City is required (max 100 chars)" },
        { status: 400 }
      );
    }
    if (!body.state || typeof body.state !== "string" || body.state.length > 100) {
      return NextResponse.json(
        { success: false, error: "State is required (max 100 chars)" },
        { status: 400 }
      );
    }
    if (!Array.isArray(body.amenities) || body.amenities.length === 0) {
      return NextResponse.json(
        { success: false, error: "At least one amenity is required" },
        { status: 400 }
      );
    }
    if (body.amenities.length > 30) {
      return NextResponse.json(
        { success: false, error: "Maximum 30 amenities allowed" },
        { status: 400 }
      );
    }

    const nearbyText = body.nearbyAttractions?.length
      ? `Nearby attractions: ${body.nearbyAttractions.slice(0, 10).join(", ")}`
      : "";

    const uniqueText = body.uniqueFeatures
      ? `Unique features: ${body.uniqueFeatures.slice(0, 500)}`
      : "";

    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1500,
      messages: [
        {
          role: "user",
          content: `You are a listing copywriter for StayDesi, India's premium homestay platform.
Generate an SEO-optimized listing for a property with these details:

Property type: ${body.propertyType.replace("_", " ")}
Location: ${body.city}, ${body.state}, India
Amenities: ${body.amenities.slice(0, 30).join(", ")}
${body.bedrooms ? `Bedrooms: ${body.bedrooms}` : ""}
${body.bathrooms ? `Bathrooms: ${body.bathrooms}` : ""}
${body.maxGuests ? `Max guests: ${body.maxGuests}` : ""}
${nearbyText}
${uniqueText}

Return ONLY valid JSON (no markdown) with this exact structure:
{
  "titleEn": "Catchy English title under 100 chars — include location and property highlight",
  "titleHi": "Same title translated to Hindi (Devanagari script)",
  "descriptionEn": "3-4 paragraphs of warm, inviting English description. Include: what makes it special, the setting and views, amenities highlights, nearby things to do. Use sensory language. SEO-friendly with natural keywords. Around 200-300 words.",
  "descriptionHi": "Same description translated to Hindi (Devanagari script). Natural Hindi, not Google-translate quality.",
  "houseRules": ["rule1", "rule2", "rule3", "rule4", "rule5"]
}

House rules guidelines:
- 5 practical rules based on the property type
- For HOUSEBOAT: life jacket rules, no swimming, eco-friendly
- For HERITAGE_HAVELI: respect heritage structure, shoe removal
- For TREEHOUSE/TENT: wildlife safety, torch needed
- For VILLA/BUNGALOW: pool safety, noise after 10 PM
- Always include a check-out time rule
- Keep each rule to one sentence`,
        },
      ],
    });

    const content = message.content[0];
    if (content.type !== "text") {
      return NextResponse.json(
        { success: false, error: "Failed to generate content" },
        { status: 500 }
      );
    }

    let generated: GeneratedContent;
    try {
      generated = JSON.parse(content.text);
    } catch {
      // Try extracting JSON from potential markdown wrapping
      const jsonMatch = content.text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        generated = JSON.parse(jsonMatch[0]);
      } else {
        return NextResponse.json(
          { success: false, error: "Failed to parse generated content" },
          { status: 500 }
        );
      }
    }

    // Validate output shape
    if (!generated.titleEn || !generated.descriptionEn || !generated.houseRules) {
      return NextResponse.json(
        { success: false, error: "Incomplete generation. Please try again." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        titleEn: generated.titleEn.slice(0, 120),
        titleHi: generated.titleHi || "",
        descriptionEn: generated.descriptionEn,
        descriptionHi: generated.descriptionHi || "",
        houseRules: (generated.houseRules || []).slice(0, 5),
      },
    });
  } catch (error) {
    console.error("AI Generate Description error:", error);
    return NextResponse.json(
      { success: false, error: "Description generation temporarily unavailable" },
      { status: 500 }
    );
  }
}
