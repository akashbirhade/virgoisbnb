"use client";

import { useRef, useEffect, useState } from "react";
import { motion, useInView, useMotionValue, useTransform, animate } from "framer-motion";
import { Home, Users, MapPin, UserCheck } from "lucide-react";
import { useTranslation } from "@/lib/i18n";

// ─── Animated Counter ───────────────────────────────────

function AnimatedCounter({
  target,
  suffix = "",
  prefix = "",
  duration = 2,
}: {
  target: number;
  suffix?: string;
  prefix?: string;
  duration?: number;
}) {
  const [displayValue, setDisplayValue] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  useEffect(() => {
    if (!isInView) return;

    const controls = animate(0, target, {
      duration,
      ease: [0.25, 0.46, 0.45, 0.94],
      onUpdate: (value) => {
        setDisplayValue(Math.floor(value));
      },
    });

    return () => controls.stop();
  }, [isInView, target, duration]);

  const formatted =
    displayValue >= 1000
      ? `${(displayValue / 1000).toFixed(displayValue >= 10000 ? 0 : 1)}K`
      : displayValue.toString();

  return (
    <span ref={ref}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

// ─── Stats Data ─────────────────────────────────────────

const STATS = [
  {
    icon: Home,
    target: 10000,
    suffix: "+",
    key: "trust.homes" as const,
    color: "from-brand-500 to-orange-500",
    bgColor: "bg-brand-50 dark:bg-brand-950/30",
  },
  {
    icon: Users,
    target: 50000,
    suffix: "+",
    key: "trust.guests" as const,
    color: "from-blue-500 to-cyan-500",
    bgColor: "bg-blue-50 dark:bg-blue-950/30",
  },
  {
    icon: MapPin,
    target: 200,
    suffix: "+",
    key: "trust.cities" as const,
    color: "from-emerald-500 to-teal-500",
    bgColor: "bg-emerald-50 dark:bg-emerald-950/30",
  },
  {
    icon: UserCheck,
    target: 8000,
    suffix: "+",
    key: "trust.hosts" as const,
    color: "from-purple-500 to-violet-500",
    bgColor: "bg-purple-50 dark:bg-purple-950/30",
  },
];

// ─── Component ──────────────────────────────────────────

export function TrustSection() {
  const t = useTranslation();
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section ref={ref} className="py-20 md:py-28 relative overflow-hidden">
      {/* Background pattern */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-muted/30 to-background" />
      <div className="absolute inset-0 opacity-[0.03]" style={{
        backgroundImage: "radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)",
        backgroundSize: "40px 40px",
      }} />

      <div className="container relative">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight">
            {t("trust.title")}
          </h2>
          <p className="mt-3 text-muted-foreground text-lg">
            {t("trust.subtitle")}
          </p>
        </motion.div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
          {STATS.map((stat, i) => (
            <motion.div
              key={stat.key}
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              animate={isInView ? { opacity: 1, y: 0, scale: 1 } : {}}
              transition={{ duration: 0.5, delay: i * 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
              className="group"
            >
              <div className="relative text-center p-8 rounded-3xl bg-background border shadow-sm hover:shadow-lg transition-shadow duration-300 overflow-hidden">
                {/* Hover gradient bg */}
                <div className={`absolute inset-0 bg-gradient-to-br ${stat.color} opacity-0 group-hover:opacity-5 transition-opacity duration-500`} />

                {/* Icon */}
                <motion.div
                  whileHover={{ rotate: [0, -10, 10, 0], scale: 1.1 }}
                  transition={{ duration: 0.5 }}
                  className={`mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl ${stat.bgColor}`}
                >
                  <stat.icon className="h-7 w-7 text-foreground" />
                </motion.div>

                {/* Counter */}
                <div className="text-3xl md:text-4xl font-bold tracking-tight mb-2">
                  <AnimatedCounter target={stat.target} suffix={stat.suffix} duration={2.5} />
                </div>

                {/* Label */}
                <p className="text-sm text-muted-foreground font-medium">
                  {t(stat.key)}
                </p>

                {/* Decorative line */}
                <motion.div
                  initial={{ width: 0 }}
                  animate={isInView ? { width: "40%" } : {}}
                  transition={{ duration: 0.8, delay: 0.5 + i * 0.1 }}
                  className={`h-0.5 mx-auto mt-4 rounded-full bg-gradient-to-r ${stat.color}`}
                />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
