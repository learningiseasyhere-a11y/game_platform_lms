"use client";

import React, { useId } from "react";

/**
 * EduQuest Kids drifting SVG doodle wallpaper overlay used across Login,
 * Registration, and Support Helpdesk views.
 */
export function EduDoodleBackground() {
  const patternId = useId();

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none overflow-hidden z-0 bg-light-background"
    >
      {/* Subtle radial glow accents */}
      <div className="absolute -top-40 -left-40 w-[480px] h-[480px] rounded-full bg-purple-tint/60 blur-3xl" />
      <div className="absolute -bottom-40 -right-40 w-[520px] h-[520px] rounded-full bg-sky-tint/60 blur-3xl" />

      {/* Repeating animated vector doodles */}
      <div className="absolute -top-[480px] -left-[480px] w-[calc(100%+480px)] h-[calc(100%+480px)] doodle-drift-layer opacity-[0.42]">
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern
              id={patternId}
              width="480"
              height="480"
              patternUnits="userSpaceOnUse"
            >
              {/* Pencil */}
              <g transform="translate(36, 40) rotate(-18)" stroke="#7C3AED" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                <path d="M0 18 L18 0 L26 8 L8 26 L0 28 Z" fill="#EDE9FE" />
                <path d="M14 4 L22 12" />
              </g>
              {/* Open Book */}
              <g transform="translate(155, 34) rotate(8)" stroke="#0284C7" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                <path d="M2 6 C10 2, 16 4, 20 8 C24 4, 30 2, 38 6 L38 28 C30 24, 24 26, 20 30 C16 26, 10 24, 2 28 Z" fill="#E0F2FE" />
                <path d="M20 8 L20 30" />
              </g>
              {/* Star */}
              <g transform="translate(290, 46) rotate(12)" stroke="#F59E0B" strokeWidth="2.2" fill="#FEF3C7" strokeLinejoin="round">
                <polygon points="14,0 18,9 28,10 20,17 22,27 14,22 6,27 8,17 0,10 10,9" />
              </g>
              {/* Calculator / Math */}
              <g transform="translate(405, 38) rotate(-10)" stroke="#059669" strokeWidth="2.2" fill="none" strokeLinecap="round">
                <rect x="0" y="0" width="24" height="30" rx="5" fill="#D1FAE5" />
                <rect x="5" y="5" width="14" height="6" rx="1.5" fill="#FFFFFF" />
                <circle cx="7" cy="17" r="1.2" fill="#059669" />
                <circle cx="12" cy="17" r="1.2" fill="#059669" />
                <circle cx="17" cy="17" r="1.2" fill="#059669" />
                <circle cx="7" cy="23" r="1.2" fill="#059669" />
                <circle cx="12" cy="23" r="1.2" fill="#059669" />
                <circle cx="17" cy="23" r="1.2" fill="#059669" />
              </g>

              {/* Row 2: Atom, Math Symbols, Rocket, Globe */}
              <g transform="translate(65, 160)" stroke="#F97316" strokeWidth="2" fill="none">
                <ellipse cx="18" cy="18" rx="16" ry="6" transform="rotate(30 18 18)" />
                <ellipse cx="18" cy="18" rx="16" ry="6" transform="rotate(-30 18 18)" />
                <ellipse cx="18" cy="18" rx="16" ry="6" transform="rotate(90 18 18)" />
                <circle cx="18" cy="18" r="3" fill="#FFEDD5" />
              </g>
              <text x="195" y="185" fill="#8B5CF6" fontSize="22" fontWeight="800" fontFamily="sans-serif" opacity="0.55">
                + ÷ ×
              </text>
              <g transform="translate(325, 152) rotate(22)" stroke="#6D28D9" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                <path d="M16 0 C24 8, 24 22, 16 32 C8 22, 8 8, 16 0 Z" fill="#EDE9FE" />
                <circle cx="16" cy="14" r="3.5" fill="#FFFFFF" />
                <path d="M9 22 L3 28 L9 28" />
                <path d="M23 22 L29 28 L23 28" />
              </g>
              <g transform="translate(425, 168)" stroke="#0284C7" strokeWidth="2" fill="none">
                <circle cx="15" cy="15" r="13" fill="#E0F2FE" />
                <ellipse cx="15" cy="15" rx="6" ry="13" />
                <line x1="2" y1="15" x2="28" y2="15" />
              </g>

              {/* Row 3: Bulb, Flask, Trophy, Music */}
              <g transform="translate(45, 290) rotate(-8)" stroke="#F59E0B" strokeWidth="2.2" fill="none" strokeLinecap="round">
                <path d="M14 2 C7 2, 2 7, 2 14 C2 18, 5 21, 8 24 L20 24 C23 21, 26 18, 26 14 C26 7, 21 2, 14 2 Z" fill="#FEF3C7" />
                <line x1="9" y1="28" x2="19" y2="28" />
                <line x1="11" y1="32" x2="17" y2="32" />
              </g>
              <g transform="translate(170, 288) rotate(10)" stroke="#059669" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10 2 L18 2 M12 2 L12 10 L4 26 C3 28, 5 30, 7 30 L21 30 C23 30, 25 28, 24 26 L16 10 L16 2" fill="#D1FAE5" />
              </g>
              <text x="275" y="315" fill="#0284C7" fontSize="22" fontWeight="800" fontFamily="sans-serif" opacity="0.45">
                A+
              </text>
              <g transform="translate(385, 285) rotate(-14)" stroke="#F97316" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                <path d="M8 24 L8 6 L24 2 L24 20" />
                <circle cx="5" cy="24" r="4" fill="#FFEDD5" />
                <circle cx="21" cy="20" r="4" fill="#FFEDD5" />
              </g>

              {/* Row 4: Ruler, Gamepad, Sparkle dots */}
              <g transform="translate(105, 405) rotate(-25)" stroke="#7C3AED" strokeWidth="2" fill="#EDE9FE" strokeLinecap="round">
                <rect x="0" y="0" width="38" height="14" rx="3" />
                <line x1="8" y1="0" x2="8" y2="6" />
                <line x1="16" y1="0" x2="16" y2="8" />
                <line x1="24" y1="0" x2="24" y2="6" />
                <line x1="32" y1="0" x2="32" y2="8" />
              </g>
              <g transform="translate(260, 398) rotate(6)" stroke="#0284C7" strokeWidth="2.2" fill="#E0F2FE" strokeLinecap="round" strokeLinejoin="round">
                <rect x="0" y="6" width="34" height="20" rx="10" />
                <line x1="9" y1="16" x2="15" y2="16" />
                <line x1="12" y1="13" x2="12" y2="19" />
                <circle cx="24" cy="14" r="1.5" fill="#0284C7" />
                <circle cx="27" cy="18" r="1.5" fill="#0284C7" />
              </g>
              <circle cx="390" cy="420" r="4" fill="#F59E0B" opacity="0.55" />
              <circle cx="42" cy="415" r="3" fill="#10B981" opacity="0.55" />
              <circle cx="220" cy="115" r="3" fill="#F97316" opacity="0.45" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#${patternId})`} />
        </svg>
      </div>
    </div>
  );
}
