"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import {
  Calendar,
  Heart,
  MessageSquare,
  User,
  MapPin,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function GuestDashboard() {
  return (
    <div className="container py-8 max-w-6xl">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Welcome back!</h1>
          <p className="text-muted-foreground mt-1">
            Plan your next adventure across India
          </p>
        </div>

        {/* Quick Links */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { href: "/dashboard/guest/trips", icon: Calendar, label: "My Trips", desc: "Upcoming & past" },
            { href: "/dashboard/guest/favorites", icon: Heart, label: "Favorites", desc: "Saved stays" },
            { href: "/messages", icon: MessageSquare, label: "Messages", desc: "Host chats" },
            { href: "/dashboard/guest/profile", icon: User, label: "Profile", desc: "Your info" },
          ].map((item, i) => (
            <motion.div
              key={item.href}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Link href={item.href}>
                <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
                  <CardContent className="pt-6 flex flex-col items-center text-center gap-3">
                    <div className="rounded-xl bg-brand-50 dark:bg-brand-950/30 p-3">
                      <item.icon className="h-6 w-6 text-brand-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold">{item.label}</h3>
                      <p className="text-sm text-muted-foreground">{item.desc}</p>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>

        {/* Explore CTA */}
        <Card className="bg-gradient-to-r from-brand-600 to-brand-700 text-white border-0">
          <CardContent className="py-10 flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h2 className="text-2xl font-bold">Ready for your next escape?</h2>
              <p className="text-white/80 mt-1">
                Discover unique stays handpicked for you across India
              </p>
            </div>
            <Button asChild size="lg" variant="secondary" className="rounded-full gap-2 shrink-0">
              <Link href="/search">
                <MapPin className="h-4 w-4" />
                Explore Stays
              </Link>
            </Button>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
