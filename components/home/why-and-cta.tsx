"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useInView } from "framer-motion";
import { Shield, Sparkles, TrendingUp, Headphones, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/lib/i18n";

// ─── Why StayDesi ───────────────────────────────────────

export function WhyStayDesiSection() {
  const t = useTranslation();
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  const features = [
    { icon: Shield, titleKey: "why.verified.title" as const, descKey: "why.verified.desc" as const, gradient: "from-emerald-500 to-teal-500" },
    { icon: Sparkles, titleKey: "why.ai.title" as const, descKey: "why.ai.desc" as const, gradient: "from-violet-500 to-purple-500" },
    { icon: TrendingUp, titleKey: "why.price.title" as const, descKey: "why.price.desc" as const, gradient: "from-orange-500 to-amber-500" },
    { icon: Headphones, titleKey: "why.support.title" as const, descKey: "why.support.desc" as const, gradient: "from-blue-500 to-cyan-500" },
  ];

  return (
    <section ref={ref} className="py-16 md:py-24">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-14"
        >
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight">
            {t("why.title")}
          </h2>
          <p className="mt-3 text-muted-foreground text-lg">
            {t("why.subtitle")}
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, i) => (
            <motion.div
              key={feature.titleKey}
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="group relative text-center p-8 rounded-3xl bg-background border hover:border-transparent hover:shadow-xl transition-all duration-300 overflow-hidden"
            >
              {/* Hover gradient bg */}
              <div className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-5 transition-opacity duration-500`} />

              <motion.div
                whileHover={{ scale: 1.1, rotate: [0, -5, 5, 0] }}
                transition={{ duration: 0.4 }}
                className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-muted transition-transform"
              >
                <feature.icon className="h-8 w-8 text-foreground" />
              </motion.div>
              <h3 className="mb-2 text-lg font-semibold">
                {t(feature.titleKey)}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {t(feature.descKey)}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Host CTA ───────────────────────────────────────────

export function HostCTASection() {
  const t = useTranslation();
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section ref={ref} className="py-16 md:py-24">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={isInView ? { opacity: 1, scale: 1 } : {}}
          transition={{ duration: 0.6 }}
          className="relative overflow-hidden rounded-3xl"
        >
          <Image
            src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200"
            alt="Beautiful Indian home"
            width={1200}
            height={500}
            className="object-cover w-full h-[400px] md:h-[500px]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-transparent" />
          <div className="absolute inset-0 flex items-center">
            <div className="px-8 md:px-16 max-w-lg">
              <motion.h2
                initial={{ opacity: 0, x: -20 }}
                animate={isInView ? { opacity: 1, x: 0 } : {}}
                transition={{ delay: 0.2 }}
                className="text-3xl md:text-5xl font-bold text-white tracking-tight mb-4"
              >
                {t("cta.title.line1")}
                <br />
                <span className="text-brand-400">{t("cta.title.line2")}</span>
              </motion.h2>
              <motion.p
                initial={{ opacity: 0, x: -20 }}
                animate={isInView ? { opacity: 1, x: 0 } : {}}
                transition={{ delay: 0.3 }}
                className="text-white/80 text-lg mb-8"
              >
                {t("cta.subtitle")}
              </motion.p>
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: 0.4 }}
              >
                <Button asChild size="xl" className="rounded-full gap-2">
                  <Link href="/dashboard/host">
                    {t("cta.button")}
                    <ArrowRight className="h-5 w-5" />
                  </Link>
                </Button>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
