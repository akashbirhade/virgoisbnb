import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { NextRequest } from "next/server";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getClientIP(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip") ?? "unknown";
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100);
}

export function generateBookingReceipt(): string {
  const prefix = "VRG";
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}-${timestamp}-${random}`;
}

export function calculateNights(checkIn: Date, checkOut: Date): number {
  const diffTime = checkOut.getTime() - checkIn.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

export function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str;
  return str.slice(0, length) + "…";
}

export function pluralize(
  count: number,
  singular: string,
  plural?: string
): string {
  return count === 1 ? singular : plural ?? `${singular}s`;
}

export function formatDate(date: Date | string): string {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

export function formatDateRange(checkIn: Date | string, checkOut: Date | string): string {
  const start = new Date(checkIn);
  const end = new Date(checkOut);
  
  const startStr = new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
  }).format(start);
  
  const endStr = new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(end);
  
  return `${startStr} – ${endStr}`;
}

// Indian states for dropdowns
export const INDIAN_STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
  "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand",
  "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur",
  "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab",
  "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura",
  "Uttar Pradesh", "Uttarakhand", "West Bengal",
  "Andaman and Nicobar Islands", "Chandigarh", "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi", "Jammu and Kashmir", "Ladakh", "Lakshadweep", "Puducherry",
] as const;

// Popular cities for suggestions
export const POPULAR_CITIES = [
  "Mumbai", "Delhi", "Bangalore", "Goa", "Jaipur", "Udaipur",
  "Manali", "Shimla", "Rishikesh", "Varanasi", "Kochi", "Munnar",
  "Ooty", "Coorg", "Darjeeling", "Pondicherry", "Alleppey",
  "Jodhpur", "Agra", "Hampi", "Leh", "Kasol",
] as const;

export const AMENITY_CATEGORIES = {
  essentials: ["WiFi", "Air conditioning", "Heating", "Hot water", "Power backup"],
  kitchen: ["Kitchen", "Refrigerator", "Microwave", "Cooking basics", "Dishes"],
  bathroom: ["Bathtub", "Hair dryer", "Toiletries", "Washing machine"],
  outdoor: ["Garden", "Balcony", "Terrace", "BBQ grill", "Pool"],
  safety: ["Smoke alarm", "Fire extinguisher", "First aid kit", "CCTV exterior"],
  parking: ["Free parking", "Paid parking", "EV charger"],
  entertainment: ["TV", "Netflix", "Board games", "Books"],
  family: ["Crib", "High chair", "Kids toys"],
  work: ["Dedicated workspace", "Fast WiFi (50+ Mbps)"],
} as const;
