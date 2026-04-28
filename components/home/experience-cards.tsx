"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useTransform, useInView } from "framer-motion";
import { ArrowRight, Clock, Star, MapPin } from "lucide-react";
import { useTranslation } from "@/lib/i18n";

// ─── Experience Data ────────────────────────────────────

const EXPERIENCES = [
  {
    id: "cooking-class",
    title: "Rajasthani Cooking Class",
    titleHi: "राजस्थानी कुकिंग क्लास",
    location: "Jaipur, Rajasthan",
    image: "https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=600",
    duration: "3 hours",
    rating: 4.95,
    reviews: 248,
    price: 1500,
    category: "Food",
  },
  {
    id: "houseboat",
    title: "Backwater Houseboat Cruise",
    titleHi: "बैकवाटर हाउसबोट क्रूज़",
    location: "Alleppey, Kerala",
    image: "https://images.unsplash.com/photo-1593693397690-362cb9666fc2?w=600",
    duration: "Full day",
    rating: 4.9,
    reviews: 512,
    price: 5000,
    category: "Adventure",
  },
  {
    id: "yoga-retreat",
    title: "Sunrise Yoga by the Ganges",
    titleHi: "गंगा किनारे सूर्योदय योग",
    location: "Rishikesh, Uttarakhand",
    image: "https://images.unsplash.com/photo-1545389336-cf090694435e?w=600",
    duration: "2 hours",
    rating: 4.97,
    reviews: 189,
    price: 800,
    category: "Wellness",
  },
  {
    id: "heritage-walk",
    title: "Old Delhi Heritage Walk",
    titleHi: "पुरानी दिल्ली विरासत सैर",
    location: "Delhi",
    image: "https://images.unsplash.com/photo-1587474260584-136574528ed5?w=600",
    duration: "4 hours",
    rating: 4.88,
    reviews: 321,
    price: 1200,
    category: "Culture",
  },
  {
    id: "spice-tour",
    title: "Spice Plantation Tour",
    titleHi: "मसाला बागान भ्रमण",
    location: "Munnar, Kerala",
    image: "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=600",
    duration: "5 hours",
    rating: 4.92,
    reviews: 156,
    price: 2000,
    category: "Nature",
  },
  {
    id: "desert-safari",
    title: "Thar Desert Safari & Camping",
    titleHi: "थार रेगिस्तान सफारी और कैम्पिंग",
    location: "Jaisalmer, Rajasthan",
    image: "https://images.unsplash.com/photo-1549144511-f099e773c147?w=600",
    duration: "Overnight",
    rating: 4.85,
    reviews: 278,
    price: 3500,
    category: "Adventure",
  },
];

// ─── Experience Card ────────────────────────────────────

function ExperienceCard({
  experience,
  index,
}: {
  experience: (typeof EXPERIENCES)[0];
  index: number;
}) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  // Parallax on the image
  const imageY = useTransform(scrollYProgress, [0, 1], ["-10%", "10%"]);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, x: 30 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.5, delay: index * 0.08 }}
      className="group shrink-0 w-[280px] sm:w-[320px]"
    >
      <Link href={`/search?query=${experience.title}`} className="block">
        {/* Image with parallax */}
        <div className="relative aspect-[3/4] overflow-hidden rounded-2xl mb-3">
          <motion.div style={{ y: imageY }} className="absolute inset-[-10%]">
            <Image
              src={experience.image}
              alt={experience.title}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              sizes="320px"
            />
          </motion.div>

          {/* Category badge */}
          <div className="absolute top-3 left-3 z-10">
            <span className="rounded-full bg-white/90 backdrop-blur-sm px-3 py-1 text-xs font-semibold text-gray-900">
              {experience.category}
            </span>
          </div>

          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent z-[1]" />

          {/* Bottom info */}
          <div className="absolute bottom-4 left-4 right-4 z-[2]">
            <div className="flex items-center gap-1 text-white/80 text-xs mb-1">
              <Clock className="h-3 w-3" />
              {experience.duration}
            </div>
            <h3 className="text-white font-semibold text-lg leading-snug">
              {experience.title}
            </h3>
          </div>
        </div>

        {/* Details */}
        <div className="space-y-1 px-1">
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="h-3 w-3" />
            {experience.location}
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1">
              <Star className="h-3.5 w-3.5 fill-foreground text-foreground" />
              <span className="text-sm font-medium">{experience.rating}</span>
              <span className="text-xs text-muted-foreground">({experience.reviews})</span>
            </div>
            <p className="text-sm">
              <span className="font-semibold">₹{experience.price.toLocaleString("en-IN")}</span>
              <span className="text-muted-foreground"> /person</span>
            </p>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

// ─── Component ──────────────────────────────────────────

export function ExperienceCards() {
  const t = useTranslation();
  const sectionRef = useRef(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-100px" });

  return (
    <section ref={sectionRef} className="py-16 md:py-24 overflow-hidden">
      <div className="container">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="mb-10 flex items-end justify-between"
        >
          <div>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight">
              {t("exp.title")}
            </h2>
            <p className="mt-2 text-muted-foreground text-lg">
              {t("exp.subtitle")}
            </p>
          </div>
          <Link
            href="/search?type=experience"
            className="hidden md:flex items-center gap-1 text-sm font-medium text-brand-600 hover:underline"
          >
            View all
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </motion.div>
      </div>

      {/* Horizontal scroll container */}
      <div className="relative">
        <div className="flex gap-5 overflow-x-auto scrollbar-hide pl-[max(1rem,calc((100vw-1400px)/2+1rem))] pr-8 pb-4">
          {EXPERIENCES.map((experience, index) => (
            <ExperienceCard
              key={experience.id}
              experience={experience}
              index={index}
            />
          ))}
        </div>

        {/* Fade edges */}
        <div className="absolute top-0 bottom-4 left-0 w-8 bg-gradient-to-r from-background to-transparent pointer-events-none z-10" />
        <div className="absolute top-0 bottom-4 right-0 w-16 bg-gradient-to-l from-background to-transparent pointer-events-none z-10" />
      </div>
    </section>
  );
}
