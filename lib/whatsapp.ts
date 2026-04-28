import { prisma } from "@/lib/prisma";

// ─── WhatsApp Notifications via Twilio ──────────────────
// Uses Twilio WhatsApp Business API for transactional messages

interface TwilioConfig {
  accountSid: string;
  authToken: string;
  whatsappFrom: string; // e.g., "whatsapp:+14155238886"
}

function getTwilioConfig(): TwilioConfig | null {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const whatsappFrom = process.env.TWILIO_WHATSAPP_FROM;

  if (!accountSid || !authToken || !whatsappFrom) return null;

  return { accountSid, authToken, whatsappFrom };
}

interface SendWhatsAppResult {
  success: boolean;
  messageSid?: string;
  error?: string;
}

/**
 * Send a WhatsApp message via Twilio API
 */
async function sendWhatsAppMessage(
  to: string,
  body: string
): Promise<SendWhatsAppResult> {
  const config = getTwilioConfig();
  if (!config) {
    console.warn("WhatsApp: Twilio not configured, skipping");
    return { success: false, error: "Twilio not configured" };
  }

  const toFormatted = to.startsWith("+") ? to : `+91${to}`;

  try {
    const url = `https://api.twilio.com/2010-04-01/Accounts/${config.accountSid}/Messages.json`;
    const auth = Buffer.from(`${config.accountSid}:${config.authToken}`).toString("base64");

    const response = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        From: `whatsapp:${config.whatsappFrom}`,
        To: `whatsapp:${toFormatted}`,
        Body: body,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error("WhatsApp send failed:", errorData);
      return { success: false, error: errorData.message };
    }

    const data = await response.json();
    return { success: true, messageSid: data.sid };
  } catch (error) {
    console.error("WhatsApp send error:", error);
    return { success: false, error: "Failed to send WhatsApp message" };
  }
}

// ─── Template Messages ──────────────────────────────────

interface BookingDetails {
  guestName: string;
  hostName: string;
  listingTitle: string;
  checkIn: string;
  checkOut: string;
  totalAmount: number; // in rupees
  bookingId: string;
}

export function formatBookingConfirmation(details: BookingDetails): string {
  return `🏠 *StayDesi — Booking Confirmed!*

Hi ${details.guestName},

Your booking for *${details.listingTitle}* is confirmed!

📅 Check-in: ${details.checkIn}
📅 Check-out: ${details.checkOut}
💰 Total: ₹${details.totalAmount.toLocaleString("en-IN")}
🏷️ Booking ID: ${details.bookingId}

Your host *${details.hostName}* will be expecting you.

Need help? Reply to this message or call us at 1800-xxx-xxxx.`;
}

export function formatBookingCancellation(details: BookingDetails & { refundAmount: number }): string {
  return `❌ *StayDesi — Booking Cancelled*

Hi ${details.guestName},

Your booking for *${details.listingTitle}* has been cancelled.

📅 Was: ${details.checkIn} — ${details.checkOut}
💰 Refund: ₹${details.refundAmount.toLocaleString("en-IN")}

Your refund will be processed within 5-7 business days.

Need help? Reply to this message.`;
}

export function formatHostNewBooking(details: BookingDetails): string {
  return `🎉 *StayDesi — New Booking!*

Hi ${details.hostName},

Great news! *${details.guestName}* just booked your property *${details.listingTitle}*.

📅 Check-in: ${details.checkIn}
📅 Check-out: ${details.checkOut}
👥 Booking ID: ${details.bookingId}

Log in to your dashboard to manage this booking.`;
}

export function formatPaymentReceipt(details: BookingDetails & { paymentId: string }): string {
  return `✅ *StayDesi — Payment Received*

Hi ${details.guestName},

Payment of ₹${details.totalAmount.toLocaleString("en-IN")} received for *${details.listingTitle}*.

🏷️ Payment ID: ${details.paymentId}
📅 ${details.checkIn} — ${details.checkOut}

Your host has been notified. Have a wonderful stay!`;
}

export function formatCheckInReminder(details: BookingDetails): string {
  return `📢 *StayDesi — Check-in Tomorrow!*

Hi ${details.guestName},

Reminder: Your check-in at *${details.listingTitle}* is tomorrow!

📅 Date: ${details.checkIn}
🏠 Host: ${details.hostName}

Don't forget to bring your ID proof. Have a great trip! 🌟`;
}

// ─── Notification Dispatcher ────────────────────────────

interface SendNotificationOptions {
  userId: string;
  title: string;
  body: string;
  link?: string;
  whatsappMessage?: string; // If provided, also send via WhatsApp
}

export async function sendNotification(options: SendNotificationOptions) {
  const { userId, title, body, link, whatsappMessage } = options;

  // Always create in-app notification
  const notification = await prisma.notification.create({
    data: {
      userId,
      title,
      body,
      link,
      channel: "IN_APP",
    },
  });

  // Optionally send WhatsApp
  if (whatsappMessage) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { whatsappPhone: true, whatsappOptIn: true },
    });

    if (user?.whatsappPhone && user.whatsappOptIn) {
      const result = await sendWhatsAppMessage(user.whatsappPhone, whatsappMessage);

      // Log WhatsApp notification
      await prisma.notification.create({
        data: {
          userId,
          title,
          body: whatsappMessage,
          link,
          channel: "WHATSAPP",
          externalId: result.messageSid ?? null,
          sentAt: result.success ? new Date() : null,
          failedAt: result.success ? null : new Date(),
          failReason: result.error ?? null,
        },
      });
    }
  }

  return notification;
}

// ─── WhatsApp Opt-in Management ─────────────────────────

export async function updateWhatsAppOptIn(
  userId: string,
  phone: string,
  optIn: boolean
) {
  return prisma.user.update({
    where: { id: userId },
    data: {
      whatsappPhone: optIn ? phone : null,
      whatsappOptIn: optIn,
    },
  });
}
