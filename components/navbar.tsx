"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSession, signOut } from "next-auth/react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Menu,
  Globe,
  User,
  LogOut,
  Home,
  Heart,
  MessageSquare,
  Settings,
  Moon,
  Sun,
  LayoutDashboard,
} from "lucide-react";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { SearchBar } from "@/components/search/search-bar";
import { useUIStore } from "@/store";
import { getInitials } from "@/lib/utils";

interface NavbarProps {
  variant?: "default" | "transparent";
}

export function Navbar({ variant = "default" }: NavbarProps) {
  const { data: session } = useSession();
  const { theme, setTheme } = useTheme();
  const { setLoginModalOpen } = useUIStore();
  const [scrolled, setScrolled] = useState(false);

  // Track scroll for transparent variant
  if (typeof window !== "undefined" && variant === "transparent") {
    window.addEventListener("scroll", () => {
      setScrolled(window.scrollY > 50);
    });
  }

  const isTransparent = variant === "transparent" && !scrolled;

  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full transition-all duration-300",
        isTransparent
          ? "bg-transparent"
          : "bg-background/80 backdrop-blur-xl border-b"
      )}
    >
      <nav className="container flex h-16 items-center justify-between gap-4 md:h-20">
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-2 shrink-0"
        >
          <div className="relative h-8 w-8">
            <div className="absolute inset-0 rounded-lg bg-brand-600 flex items-center justify-center">
              <span className="text-white font-bold text-lg">S</span>
            </div>
          </div>
          <span
            className={cn(
              "text-xl font-bold hidden sm:inline tracking-tight",
              isTransparent ? "text-white" : "text-brand-600"
            )}
          >
            staydesi
          </span>
        </Link>

        {/* Center: Search (desktop) */}
        <div className="hidden md:flex flex-1 justify-center max-w-xl">
          <SearchBar variant="navbar" />
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2">
          <Link
            href="/dashboard/host"
            className={cn(
              "hidden md:inline-flex items-center rounded-full px-4 py-2 text-sm font-medium transition-colors hover:bg-accent",
              isTransparent ? "text-white hover:bg-white/10" : ""
            )}
          >
            Become a Host
          </Link>

          <button
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className={cn(
              "rounded-full p-2.5 transition-colors hover:bg-accent",
              isTransparent ? "text-white hover:bg-white/10" : ""
            )}
            aria-label="Toggle theme"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>

          {/* User Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                className={cn(
                  "flex items-center gap-2 rounded-full border p-1.5 pl-3 transition-shadow hover:shadow-md",
                  isTransparent
                    ? "border-white/30 bg-white/10 backdrop-blur-sm"
                    : "bg-background"
                )}
              >
                <Menu
                  className={cn(
                    "h-4 w-4",
                    isTransparent ? "text-white" : ""
                  )}
                />
                <Avatar className="h-7 w-7">
                  {session?.user?.image ? (
                    <AvatarImage src={session.user.image} alt={session.user.name ?? ""} />
                  ) : null}
                  <AvatarFallback className="text-xs bg-brand-100 text-brand-700">
                    {session?.user?.name
                      ? getInitials(session.user.name)
                      : <User className="h-3.5 w-3.5" />}
                  </AvatarFallback>
                </Avatar>
              </button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-56">
              {session ? (
                <>
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium">{session.user.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {session.user.email ?? session.user.phone}
                      </p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/dashboard/guest" className="flex items-center gap-2">
                      <LayoutDashboard className="h-4 w-4" />
                      Dashboard
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/dashboard/guest/trips" className="flex items-center gap-2">
                      <Home className="h-4 w-4" />
                      My Trips
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/dashboard/guest/favorites" className="flex items-center gap-2">
                      <Heart className="h-4 w-4" />
                      Favorites
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/messages" className="flex items-center gap-2">
                      <MessageSquare className="h-4 w-4" />
                      Messages
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/dashboard/host" className="flex items-center gap-2">
                      <Home className="h-4 w-4" />
                      Host Dashboard
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/settings" className="flex items-center gap-2">
                      <Settings className="h-4 w-4" />
                      Settings
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => signOut({ callbackUrl: "/" })}
                    className="flex items-center gap-2 text-destructive"
                  >
                    <LogOut className="h-4 w-4" />
                    Log out
                  </DropdownMenuItem>
                </>
              ) : (
                <>
                  <DropdownMenuItem onClick={() => setLoginModalOpen(true)}>
                    Log in
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/register">Sign up</Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/dashboard/host">Host your home</Link>
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </nav>
    </header>
  );
}
