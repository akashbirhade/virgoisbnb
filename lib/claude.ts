import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
});

export { anthropic };

export async function generateListingEmbedding(
  title: string,
  description: string,
  category: string,
  city: string,
  amenities: string[]
): Promise<number[]> {
  // Use Claude to create a rich text representation, then hash to a vector
  // For production, use a dedicated embedding model
  const text = `${title} ${description} ${category} ${city} ${amenities.join(" ")}`;

  // Simple hash-based embedding for demo; replace with real embedding API
  const hash = simpleHash(text);
  return hash;
}

function simpleHash(text: string): number[] {
  const vector: number[] = new Array(256).fill(0);
  for (let i = 0; i < text.length; i++) {
    vector[i % 256] += text.charCodeAt(i) / 1000;
  }
  // Normalize
  const magnitude = Math.sqrt(vector.reduce((sum, v) => sum + v * v, 0));
  return vector.map((v) => (magnitude > 0 ? v / magnitude : 0));
}

export async function aiSmartSearch(query: string): Promise<{
  filters: {
    category?: string;
    city?: string;
    minPrice?: number;
    maxPrice?: number;
    guests?: number;
    amenities?: string[];
  };
  enhancedQuery: string;
}> {
  const message = await anthropic.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 500,
    messages: [
      {
        role: "user",
        content: `You are a search assistant for StayDesi, an Indian homestay platform. 
Parse this natural language search query and extract structured filters.

Query: "${query}"

Return ONLY valid JSON with these optional fields:
{
  "category": one of "BEACH","MOUNTAINS","HERITAGE","JUNGLE","CITY","VILLAGE","LAKEFRONT","DESERT","ISLAND","COUNTRYSIDE",
  "city": string (Indian city name),
  "minPrice": number (INR per night),
  "maxPrice": number (INR per night),
  "guests": number,
  "amenities": string[],
  "enhancedQuery": string (improved search text)
}`,
      },
    ],
  });

  try {
    const content = message.content[0];
    if (content.type === "text") {
      return JSON.parse(content.text);
    }
  } catch {
    // Fallback if parsing fails
  }

  return { filters: {}, enhancedQuery: query };
}

export async function generateListingDescription(
  title: string,
  propertyType: string,
  city: string,
  amenities: string[],
  details: { bedrooms: number; bathrooms: number; maxGuests: number }
): Promise<string> {
  const message = await anthropic.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 300,
    messages: [
      {
        role: "user",
        content: `Write a compelling, warm listing description for an Indian homestay platform.

Title: ${title}
Type: ${propertyType}
Location: ${city}
Amenities: ${amenities.join(", ")}
Bedrooms: ${details.bedrooms}, Bathrooms: ${details.bathrooms}, Max Guests: ${details.maxGuests}

Write 2-3 paragraphs. Be warm, inviting, and highlight what makes this place special for Indian travelers. Use English.`,
      },
    ],
  });

  const content = message.content[0];
  return content.type === "text" ? content.text : "";
}

export async function getPersonalizedRecommendations(
  userPreferences: string,
  recentSearches: string[],
  availableCategories: string[]
): Promise<string[]> {
  const message = await anthropic.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 200,
    messages: [
      {
        role: "user",
        content: `Based on a user's preferences and search history, recommend listing categories.

Preferences: ${userPreferences}
Recent searches: ${recentSearches.join(", ")}
Available categories: ${availableCategories.join(", ")}

Return ONLY a JSON array of up to 5 recommended category strings.`,
      },
    ],
  });

  try {
    const content = message.content[0];
    if (content.type === "text") {
      return JSON.parse(content.text);
    }
  } catch {
    // Fallback
  }

  return availableCategories.slice(0, 3);
}
