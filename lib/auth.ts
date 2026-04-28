import NextAuth from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import { prisma } from "@/lib/prisma";
import type { Role } from "@prisma/client";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
      role: Role;
      phone?: string | null;
    };
  }

  interface User {
    role: Role;
    phone?: string | null;
  }
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      allowDangerousEmailAccountLinking: true,
    }),
    Credentials({
      id: "phone-otp",
      name: "Phone OTP",
      credentials: {
        phone: { label: "Phone", type: "text" },
        otp: { label: "OTP", type: "text" },
      },
      async authorize(credentials) {
        if (!credentials?.phone || !credentials?.otp) return null;

        const phone = credentials.phone as string;
        const otp = credentials.otp as string;

        // Verify OTP with MSG91
        const verified = await verifyMsg91Otp(phone, otp);
        if (!verified) return null;

        // Find or create user
        let user = await prisma.user.findUnique({ where: { phone } });

        if (!user) {
          user = await prisma.user.create({
            data: {
              phone,
              phoneVerified: true,
              name: `User ${phone.slice(-4)}`,
            },
          });
        } else if (!user.phoneVerified) {
          user = await prisma.user.update({
            where: { id: user.id },
            data: { phoneVerified: true },
          });
        }

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          image: user.image,
          role: user.role,
          phone: user.phone,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.phone = user.phone;
      }

      if (trigger === "update" && session) {
        token.name = session.name;
        token.role = session.role;
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as Role;
        session.user.phone = token.phone as string | undefined;
      }
      return session;
    },
  },
  events: {
    async createUser({ user }) {
      // Send welcome notification
      if (user.id) {
        await prisma.notification.create({
          data: {
            userId: user.id,
            title: "Welcome to StayDesi! 🏡",
            body: "Start exploring unique stays across India.",
            link: "/",
          },
        });
      }
    },
  },
});

// ─── MSG91 Helpers ──────────────────────────────────────

export async function sendMsg91Otp(phone: string): Promise<boolean> {
  try {
    const response = await fetch(
      `https://control.msg91.com/api/v5/otp?template_id=${process.env.MSG91_TEMPLATE_ID}&mobile=91${phone}&authkey=${process.env.MSG91_AUTH_KEY}`,
      { method: "POST" }
    );
    const data = await response.json();
    return data.type === "success";
  } catch {
    console.error("MSG91 send OTP failed");
    return false;
  }
}

export async function verifyMsg91Otp(
  phone: string,
  otp: string
): Promise<boolean> {
  try {
    const response = await fetch(
      `https://control.msg91.com/api/v5/otp/verify?mobile=91${phone}&otp=${encodeURIComponent(otp)}&authkey=${process.env.MSG91_AUTH_KEY}`,
      { method: "POST" }
    );
    const data = await response.json();
    return data.type === "success";
  } catch {
    console.error("MSG91 verify OTP failed");
    return false;
  }
}
