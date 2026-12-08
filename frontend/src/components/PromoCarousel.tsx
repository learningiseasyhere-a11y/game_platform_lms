"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Navigation, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";
import { api, BACKEND_BASE_URL, CarouselSlideItem } from "@/lib/api";
import { ArrowRight, Sparkles } from "lucide-react";

interface PromoCarouselProps {
  placement: "landing" | "dashboard";
}

function resolveSlideImageUrl(rawUrl: string): string {
  if (!rawUrl) return "";
  if (rawUrl.startsWith("http://") || rawUrl.startsWith("https://") || rawUrl.startsWith("/stitch/")) {
    return rawUrl;
  }
  return `${BACKEND_BASE_URL}${rawUrl.startsWith("/") ? "" : "/"}${rawUrl}`;
}

export function PromoCarousel({ placement }: PromoCarouselProps) {
  const [slides, setSlides] = useState<CarouselSlideItem[]>([]);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    let mounted = true;
    api.getPublicCarousel(placement).then((res) => {
      if (!mounted) return;
      if (res.success && res.data) {
        setEnabled(Boolean(res.data.enabled));
        setSlides(res.data.slides || []);
      }
    });
    return () => {
      mounted = false;
    };
  }, [placement]);

  if (!enabled || slides.length === 0) return null;

  return (
    <section
      aria-label="Featured Highlights Carousel"
      className="w-full"
    >
      <div className="bg-light-surface border border-light-outline-variant rounded-3xl p-3 sm:p-4 shadow-md overflow-hidden">
        <Swiper
          modules={[Autoplay, Pagination, Navigation]}
          spaceBetween={16}
          slidesPerView={1}
          loop={slides.length > 1}
          autoplay={
            slides.length > 1
              ? { delay: 4500, disableOnInteraction: false, pauseOnMouseEnter: true }
              : false
          }
          pagination={{ clickable: true }}
          navigation={slides.length > 1}
          className="rounded-2xl overflow-hidden edu-swiper"
        >
          {slides.map((slide) => {
            const imgSrc = resolveSlideImageUrl(slide.imageUrl);
            const hasCta = Boolean(slide.ctaLabel && slide.ctaLink);
            const isExternal = slide.ctaLink?.startsWith("http");

            return (
              <SwiperSlide key={slide.id}>
                <div className="relative h-56 sm:h-72 md:h-80 w-full rounded-2xl overflow-hidden bg-gradient-to-r from-[#2E1065] via-[#4C1D95] to-[#0284C7]">
                  {imgSrc && (
                    <img
                      src={imgSrc}
                      alt={slide.title}
                      className="w-full h-full object-cover object-center"
                    />
                  )}

                  {/* Gradient overlay for readable text */}
                  <div className="absolute inset-0 bg-gradient-to-r from-[#1E1B4B]/85 via-[#1E1B4B]/50 to-transparent flex items-center">
                    <div className="p-6 sm:p-10 max-w-xl space-y-3">
                      {slide.badgeText && (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sunny-yellow text-light-on-surface text-[11px] font-extrabold shadow-xs">
                          <Sparkles className="w-3 h-3" />
                          <span>{slide.badgeText}</span>
                        </span>
                      )}

                      <h3 className="text-xl sm:text-3xl font-extrabold text-white tracking-tight leading-tight">
                        {slide.title}
                      </h3>

                      {slide.subtitle && (
                        <p className="text-xs sm:text-sm font-semibold text-white/90 leading-relaxed line-clamp-3">
                          {slide.subtitle}
                        </p>
                      )}

                      {hasCta && (
                        <div className="pt-1">
                          {isExternal ? (
                            <a
                              href={slide.ctaLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sunny-yellow hover:bg-[#F5C52C] text-light-on-surface text-xs sm:text-sm font-extrabold border-b-3 border-[#B45309] transition-all"
                            >
                              <span>{slide.ctaLabel}</span>
                              <ArrowRight className="w-4 h-4" />
                            </a>
                          ) : (
                            <Link
                              href={slide.ctaLink}
                              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sunny-yellow hover:bg-[#F5C52C] text-light-on-surface text-xs sm:text-sm font-extrabold border-b-3 border-[#B45309] transition-all"
                            >
                              <span>{slide.ctaLabel}</span>
                              <ArrowRight className="w-4 h-4" />
                            </Link>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </SwiperSlide>
            );
          })}
        </Swiper>
      </div>
    </section>
  );
}
