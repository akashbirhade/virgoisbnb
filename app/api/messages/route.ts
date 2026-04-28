import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { rateLimiters } from "@/lib/redis";
import { sendMessageSchema } from "@/lib/validations";

// ─── GET: List Conversations ────────────────────────────

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const conversations = await prisma.conversationParticipant.findMany({
      where: { userId: session.user.id },
      include: {
        conversation: {
          include: {
            participants: {
              where: { userId: { not: session.user.id } },
              include: {
                user: {
                  select: { id: true, name: true, image: true },
                },
              },
            },
            messages: {
              orderBy: { createdAt: "desc" },
              take: 1,
              select: {
                content: true,
                createdAt: true,
                senderId: true,
              },
            },
          },
        },
      },
      orderBy: { conversation: { lastActivity: "desc" } },
    });

    const formatted = conversations.map((cp) => ({
      id: cp.conversation.id,
      otherUser: cp.conversation.participants[0]?.user ?? null,
      lastMessage: cp.conversation.messages[0] ?? null,
      unreadCount: cp.unreadCount,
      lastActivity: cp.conversation.lastActivity,
    }));

    return NextResponse.json({ success: true, data: formatted });
  } catch (error) {
    console.error("Conversations GET error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}

// ─── POST: Send Message ─────────────────────────────────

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
    const parsed = sendMessageSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.errors[0].message },
        { status: 400 }
      );
    }

    const { recipientId, content, conversationId } = parsed.data;

    // Prevent messaging yourself
    if (recipientId === session.user.id) {
      return NextResponse.json(
        { success: false, error: "Cannot message yourself" },
        { status: 400 }
      );
    }

    // Verify recipient exists
    const recipient = await prisma.user.findUnique({
      where: { id: recipientId },
      select: { id: true },
    });

    if (!recipient) {
      return NextResponse.json(
        { success: false, error: "Recipient not found" },
        { status: 404 }
      );
    }

    let convoId = conversationId;

    // Find or create conversation
    if (!convoId) {
      // Look for existing conversation between these two users
      const existing = await prisma.conversation.findFirst({
        where: {
          participants: {
            every: {
              userId: { in: [session.user.id, recipientId] },
            },
          },
        },
        include: {
          participants: true,
        },
      });

      if (existing && existing.participants.length === 2) {
        convoId = existing.id;
      } else {
        // Create new conversation
        const newConvo = await prisma.conversation.create({
          data: {
            participants: {
              create: [
                { userId: session.user.id },
                { userId: recipientId },
              ],
            },
          },
        });
        convoId = newConvo.id;
      }
    }

    // Create message
    const message = await prisma.message.create({
      data: {
        conversationId: convoId,
        senderId: session.user.id,
        content,
      },
      include: {
        sender: {
          select: { id: true, name: true, image: true },
        },
      },
    });

    // Update conversation last activity and recipient unread count
    await Promise.all([
      prisma.conversation.update({
        where: { id: convoId },
        data: {
          lastMessage: content,
          lastActivity: new Date(),
        },
      }),
      prisma.conversationParticipant.updateMany({
        where: {
          conversationId: convoId,
          userId: recipientId,
        },
        data: {
          unreadCount: { increment: 1 },
        },
      }),
    ]);

    return NextResponse.json(
      { success: true, data: message },
      { status: 201 }
    );
  } catch (error) {
    console.error("Message POST error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to send message" },
      { status: 500 }
    );
  }
}
