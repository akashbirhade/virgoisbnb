import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { rateLimiters } from "@/lib/redis";
import { whatsappOptInSchema } from "@/lib/validations";
import { updateWhatsAppOptIn } from "@/lib/whatsapp";

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { success: withinLimit } = await rateLimiters.api.limit(session.user.id);
    if (!withinLimit) {
      return NextResponse.json(
        { success: false, error: "Too many requests" },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = whatsappOptInSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.errors[0].message },
        { status: 400 }
      );
    }

    const { whatsappPhone, optIn } = parsed.data;

    const user = await updateWhatsAppOptIn(session.user.id, whatsappPhone, optIn);

    return NextResponse.json({
      success: true,
      data: {
        whatsappOptIn: user.whatsappOptIn,
        whatsappPhone: optIn ? `+91${whatsappPhone}` : null,
      },
    });
  } catch (error) {
    console.error("WhatsApp opt-in error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update WhatsApp preferences" },
      { status: 500 }
    );
  }
}
