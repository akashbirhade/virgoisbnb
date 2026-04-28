import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { anthropic } from "@/lib/claude";
import { rateLimiters, getCached, setCache } from "@/lib/redis";
import { prisma } from "@/lib/prisma";

interface ReviewSummary {
  overallSentiment: "positive" | "mixed" | "negative";
  strengths: Array<{ badge: string; description: string }>;
  improvement: { badge: string; description: string };
  summary: string;
  totalReviews: number;
  avgRating: number;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const listingId = searchParams.get("listingId");

    if (!listingId || typeof listingId !== "string" || listingId.length > 50) {
      return NextResponse.json(
        { success: false, error: "Valid listingId is required" },
        { status: 400 }
      );
    }

    const session = await auth();
    const userId = session?.user?.id ?? request.headers.get("x-forwarded-for") ?? "anonymous";

    const { success: withinLimit } = await rateLimiters.ai.limit(userId);
    if (!withinLimit) {
      return NextResponse.json(
        { success: false, error: "Too many AI requests. Please wait a minute." },
        { status: 429 }
      );
    }

    // Check cache (cache longer since reviews don't change frequently)
    const cacheKey = `ai:review-summary:${listingId}`;
    const cached = await getCached<ReviewSummary>(cacheKey);
    if (cached) {
      return NextResponse.json({ success: true, data: cached, cached: true });
    }

    // Fetch listing + reviews
    const listing = await prisma.listing.findUnique({
      where: { id: listingId },
      select: {
        title: true,
        city: true,
        avgRating: true,
        reviewCount: true,
        reviews: {
          select: {
            rating: true,
            cleanliness: true,
            communication: true,
            location: true,
            value: true,
            accuracy: true,
            checkIn: true,
            text: true,
            createdAt: true,
          },
          orderBy: { createdAt: "desc" },
          take: 50,  // Summarize the most recent 50
        },
      },
    });

    if (!listing) {
      return NextResponse.json(
        { success: false, error: "Listing not found" },
        { status: 404 }
      );
    }

    if (listing.reviews.length === 0) {
      return NextResponse.json({
        success: true,
        data: {
          overallSentiment: "positive" as const,
          strengths: [],
          improvement: null,
          summary: "No reviews yet. Be the first to review this stay!",
          totalReviews: 0,
          avgRating: 0,
        },
      });
    }

    // Calculate sub-rating averages
    const avgSubRatings = {
      cleanliness: avg(listing.reviews.map((r) => r.cleanliness)),
      communication: avg(listing.reviews.map((r) => r.communication)),
      location: avg(listing.reviews.map((r) => r.location)),
      value: avg(listing.reviews.map((r) => r.value)),
      accuracy: avg(listing.reviews.map((r) => r.accuracy)),
      checkIn: avg(listing.reviews.map((r) => r.checkIn)),
    };

    // Prepare review texts for Claude (truncate long ones)
    const reviewTexts = listing.reviews
      .map((r, i) => `Review ${i + 1} (${r.rating}★): ${r.text.slice(0, 300)}`)
      .join("\n\n");

    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 600,
      messages: [
        {
          role: "user",
          content: `Analyze reviews for "${listing.title}" in ${listing.city} on StayDesi (Indian homestay platform).

Overall: ${listing.avgRating}★ from ${listing.reviewCount} reviews
Sub-rating averages: Cleanliness ${avgSubRatings.cleanliness.toFixed(1)}, Communication ${avgSubRatings.communication.toFixed(1)}, Location ${avgSubRatings.location.toFixed(1)}, Value ${avgSubRatings.value.toFixed(1)}, Accuracy ${avgSubRatings.accuracy.toFixed(1)}, Check-in ${avgSubRatings.checkIn.toFixed(1)}

Recent reviews:
${reviewTexts}

Return ONLY valid JSON:
{
  "overallSentiment": "positive" | "mixed" | "negative",
  "strengths": [
    { "badge": "Short 2-3 word badge like 'Spotless Clean' or 'Amazing Host'", "description": "One sentence explaining this strength based on reviews" },
    { "badge": "...", "description": "..." },
    { "badge": "...", "description": "..." }
  ],
  "improvement": { "badge": "2-3 word badge like 'WiFi Needs Work'", "description": "One constructive sentence" },
  "summary": "2-3 sentence overall review summary. Warm, helpful tone. Mention what guests love most."
}

Badge guidelines:
- Use catchy, badge-friendly labels guests would relate to
- Examples: "Superb Location", "Home-Cooked Magic", "Instagram-Worthy", "Peaceful Retreat", "Warm Hospitality"
- For improvement: be constructive, not harsh. E.g. "Road Access" not "Terrible Road"
- If reviews are overwhelmingly positive, set improvement to the LOWEST sub-rating category`,
        },
      ],
    });

    const content = message.content[0];
    if (content.type !== "text") {
      return NextResponse.json(
        { success: false, error: "Failed to summarize reviews" },
        { status: 500 }
      );
    }

    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(content.text);
    } catch {
      const jsonMatch = content.text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        parsed = JSON.parse(jsonMatch[0]);
      } else {
        return NextResponse.json(
          { success: false, error: "Failed to parse review summary" },
          { status: 500 }
        );
      }
    }

    const result: ReviewSummary = {
      overallSentiment: (["positive", "mixed", "negative"].includes(parsed.overallSentiment as string)
        ? parsed.overallSentiment
        : "positive") as ReviewSummary["overallSentiment"],
      strengths: (Array.isArray(parsed.strengths) ? parsed.strengths : []).slice(0, 3),
      improvement: parsed.improvement as ReviewSummary["improvement"],
      summary: String(parsed.summary || ""),
      totalReviews: listing.reviewCount,
      avgRating: listing.avgRating,
    };

    // Cache for 30 minutes
    await setCache(cacheKey, result, 1800);

    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    console.error("AI Summarize Reviews error:", error);
    return NextResponse.json(
      { success: false, error: "Review summary temporarily unavailable" },
      { status: 500 }
    );
  }
}

function avg(nums: number[]): number {
  if (nums.length === 0) return 0;
  return nums.reduce((a, b) => a + b, 0) / nums.length;
}
