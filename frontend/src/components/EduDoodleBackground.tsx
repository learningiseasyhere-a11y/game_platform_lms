"use client";

import React, { useId } from "react";

/**
 * XYZSoftware drifting SVG doodle wallpaper overlay with doubled-scale classroom
 * icons, Hindi letters, English letters, and Math symbols.
 */
export function EduDoodleBackground() {
  const patternId = useId();

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none overflow-hidden z-0 bg-light-background"
    >
      {/* Subtle radial glow accents */}
      <div className="absolute -top-40 -left-40 w-[520px] h-[520px] rounded-full bg-purple-tint/60 blur-3xl" />
      <div className="absolute -bottom-40 -right-40 w-[560px] h-[560px] rounded-full bg-sky-tint/60 blur-3xl" />

      {/* Repeating animated vector doodles & multilingual/math symbols (2x scale) */}
      <div className="absolute -top-[800px] -left-[800px] w-[calc(100%+800px)] h-[calc(100%+800px)] doodle-drift-layer opacity-[0.44]">
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern
              id={patternId}
              width="800"
              height="800"
              patternUnits="userSpaceOnUse"
            >
              {/* Row 1 */}
              {/* Pencil (2x) */}
              <g
                transform="translate(45, 65) rotate(-18) scale(2)"
                stroke="#7C3AED"
                strokeWidth="2.1"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M0 18 L18 0 L26 8 L8 26 L0 28 Z" fill="#EDE9FE" />
                <path d="M14 4 L22 12" />
              </g>

              {/* Hindi Letter अ */}
              <text
                x="230"
                y="112"
                transform="rotate(-8 230 112)"
                fill="#6D28D9"
                fontSize="52"
                fontWeight="800"
                fontFamily="sans-serif"
                opacity="0.72"
              >
                अ
              </text>

              {/* Open Book (2x) */}
              <g
                transform="translate(390, 48) rotate(8) scale(2)"
                stroke="#0284C7"
                strokeWidth="2.1"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path
                  d="M2 6 C10 2, 16 4, 20 8 C24 4, 30 2, 38 6 L38 28 C30 24, 24 26, 20 30 C16 26, 10 24, 2 28 Z"
                  fill="#E0F2FE"
                />
                <path d="M20 8 L20 30" />
              </g>

              {/* English Letters Abc */}
              <text
                x="595"
                y="115"
                transform="rotate(9 595 115)"
                fill="#0284C7"
                fontSize="46"
                fontWeight="800"
                fontFamily="sans-serif"
                opacity="0.7"
              >
                Abc
              </text>

              {/* Row 2 */}
              {/* Math Operators + − × ÷ */}
              <text
                x="45"
                y="295"
                transform="rotate(-7 45 295)"
                fill="#059669"
                fontSize="46"
                fontWeight="800"
                fontFamily="sans-serif"
                opacity="0.72"
              >
                + − × ÷
              </text>

              {/* Star (2x) */}
              <g
                transform="translate(265, 225) rotate(12) scale(2)"
                stroke="#F59E0B"
                strokeWidth="2.1"
                fill="#FEF3C7"
                strokeLinejoin="round"
              >
                <polygon points="14,0 18,9 28,10 20,17 22,27 14,22 6,27 8,17 0,10 10,9" />
              </g>

              {/* Hindi Letters क ख */}
              <text
                x="435"
                y="295"
                transform="rotate(8 435 295)"
                fill="#F97316"
                fontSize="48"
                fontWeight="800"
                fontFamily="sans-serif"
                opacity="0.72"
              >
                क ख
              </text>

              {/* Atom (2x) */}
              <g
                transform="translate(615, 225) scale(2)"
                stroke="#F97316"
                strokeWidth="2"
                fill="none"
              >
                <ellipse cx="18" cy="18" rx="16" ry="6" transform="rotate(30 18 18)" />
                <ellipse cx="18" cy="18" rx="16" ry="6" transform="rotate(-30 18 18)" />
                <ellipse cx="18" cy="18" rx="16" ry="6" transform="rotate(90 18 18)" />
                <circle cx="18" cy="18" r="3" fill="#FFEDD5" />
              </g>

              {/* Row 3 */}
              {/* Math Symbols π √ ∞ */}
              <text
                x="50"
                y="490"
                transform="rotate(7 50 490)"
                fill="#7C3AED"
                fontSize="48"
                fontWeight="800"
                fontFamily="sans-serif"
                opacity="0.7"
              >
                π √ ∞
              </text>

              {/* Rocket (2x) */}
              <g
                transform="translate(255, 420) rotate(20) scale(2)"
                stroke="#6D28D9"
                strokeWidth="2.1"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M16 0 C24 8, 24 22, 16 32 C8 22, 8 8, 16 0 Z" fill="#EDE9FE" />
                <circle cx="16" cy="14" r="3.5" fill="#FFFFFF" />
                <path d="M9 22 L3 28 L9 28" />
                <path d="M23 22 L29 28 L23 28" />
              </g>

              {/* English Letters X Y Z */}
              <text
                x="420"
                y="490"
                transform="rotate(-9 420 490)"
                fill="#0284C7"
                fontSize="46"
                fontWeight="800"
                fontFamily="sans-serif"
                opacity="0.68"
              >
                X Y Z
              </text>

              {/* Calculator (2x) */}
              <g
                transform="translate(635, 425) rotate(-10) scale(2)"
                stroke="#059669"
                strokeWidth="2.1"
                fill="none"
                strokeLinecap="round"
              >
                <rect x="0" y="0" width="24" height="30" rx="5" fill="#D1FAE5" />
                <rect x="5" y="5" width="14" height="6" rx="1.5" fill="#FFFFFF" />
                <circle cx="7" cy="17" r="1.2" fill="#059669" />
                <circle cx="12" cy="17" r="1.2" fill="#059669" />
                <circle cx="17" cy="17" r="1.2" fill="#059669" />
                <circle cx="7" cy="23" r="1.2" fill="#059669" />
                <circle cx="12" cy="23" r="1.2" fill="#059669" />
                <circle cx="17" cy="23" r="1.2" fill="#059669" />
              </g>

              {/* Row 4 */}
              {/* Flask (2x) */}
              <g
                transform="translate(60, 625) rotate(10) scale(2)"
                stroke="#059669"
                strokeWidth="2.1"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path
                  d="M10 2 L18 2 M12 2 L12 10 L4 26 C3 28, 5 30, 7 30 L21 30 C23 30, 25 28, 24 26 L16 10 L16 2"
                  fill="#D1FAE5"
                />
              </g>

              {/* Hindi Letters ग ज्ञ */}
              <text
                x="230"
                y="690"
                transform="rotate(-8 230 690)"
                fill="#059669"
                fontSize="48"
                fontWeight="800"
                fontFamily="sans-serif"
                opacity="0.7"
              >
                ग ज्ञ
              </text>

              {/* Math Symbols ∑ = % Δ */}
              <text
                x="415"
                y="685"
                transform="rotate(7 415 685)"
                fill="#D97706"
                fontSize="46"
                fontWeight="800"
                fontFamily="sans-serif"
                opacity="0.72"
              >
                ∑ = % Δ
              </text>

              {/* Gamepad (2x) */}
              <g
                transform="translate(625, 630) rotate(-10) scale(2)"
                stroke="#0284C7"
                strokeWidth="2.1"
                fill="#E0F2FE"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="0" y="6" width="34" height="20" rx="10" />
                <line x1="9" y1="16" x2="15" y2="16" />
                <line x1="12" y1="13" x2="12" y2="19" />
                <circle cx="24" cy="14" r="1.5" fill="#0284C7" />
                <circle cx="27" cy="18" r="1.5" fill="#0284C7" />
              </g>

              {/* Subtle 2x Sparkle Dots */}
              <circle cx="170" cy="165" r="7" fill="#F59E0B" opacity="0.55" />
              <circle cx="535" cy="160" r="6" fill="#10B981" opacity="0.5" />
              <circle cx="360" cy="365" r="6" fill="#F97316" opacity="0.5" />
              <circle cx="725" cy="360" r="7" fill="#6D28D9" opacity="0.45" />
              <circle cx="170" cy="575" r="6" fill="#0284C7" opacity="0.5" />
              <circle cx="555" cy="575" r="7" fill="#F59E0B" opacity="0.55" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#${patternId})`} />
        </svg>
      </div>
    </div>
  );
}
