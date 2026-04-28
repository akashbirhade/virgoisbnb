"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import {
  Home,
  Calendar,
  MessageSquare,
  BarChart3,
  Settings,
  Plus,
  Star,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function HostDashboard() {
  const stats = [
    { label: "Total Earnings", value: "₹0", icon: BarChart3, change: "+0%" },
    { label: "Active Listings", value: "0", icon: Home, change: "0" },
    { label: "Upcoming Bookings", value: "0", icon: Calendar, change: "0" },
    { label: "Average Rating", value: "—", icon: Star, change: "N/A" },
  ];

  return (
    <div className="container py-8 max-w-6xl">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">Host Dashboard</h1>
            <p className="text-muted-foreground mt-1">
              Manage your listings and bookings
            </p>
          </div>
          <Button asChild className="gap-2 rounded-full">
            <Link href="/dashboard/host/listings/new">
              <Plus className="h-4 w-4" />
              New Listing
            </Link>
          </Button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    {stat.label}
                  </CardTitle>
                  <stat.icon className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stat.value}</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {stat.change} from last month
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Quick Links */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link href="/dashboard/host/listings">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardContent className="pt-6 flex items-center gap-4">
                <div className="rounded-xl bg-brand-50 dark:bg-brand-950/30 p-3">
                  <Home className="h-6 w-6 text-brand-600" />
                </div>
                <div>
                  <h3 className="font-semibold">My Listings</h3>
                  <p className="text-sm text-muted-foreground">Manage your properties</p>
                </div>
              </CardContent>
            </Card>
          </Link>
          <Link href="/dashboard/host/bookings">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardContent className="pt-6 flex items-center gap-4">
                <div className="rounded-xl bg-blue-50 dark:bg-blue-950/30 p-3">
                  <Calendar className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold">Bookings</h3>
                  <p className="text-sm text-muted-foreground">View reservations</p>
                </div>
              </CardContent>
            </Card>
          </Link>
          <Link href="/messages">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardContent className="pt-6 flex items-center gap-4">
                <div className="rounded-xl bg-green-50 dark:bg-green-950/30 p-3">
                  <MessageSquare className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <h3 className="font-semibold">Messages</h3>
                  <p className="text-sm text-muted-foreground">Chat with guests</p>
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
