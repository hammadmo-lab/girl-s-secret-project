/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";

interface LogoProps {
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
  showText?: boolean;
  centered?: boolean;
}

export default function Logo({
  className = "",
  size = "md",
  showText = true,
  centered = false,
}: LogoProps) {
  // Determine dimensions based on size input
  const dimensions = {
    sm: "h-10 w-auto",
    md: "h-20 w-auto",
    lg: "h-36 w-auto",
    xl: "h-48 w-auto",
  }[size];

  return (
    <div
      className={`inline-flex flex-col items-center justify-center ${
        centered ? "text-center" : ""
      } ${className}`}
    >
      {/* Custom Pink-Rose Vector Silhouette Logo */}
      <svg
        className={dimensions}
        viewBox="0 0 400 320"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="pinkGradient" x1="120" y1="50" x2="280" y2="250" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#fca5a5" /> {/* Soft coral coral pink */}
            <stop offset="40%" stopColor="#f472b6" /> {/* Soft pink */}
            <stop offset="100%" stopColor="#e11d48" /> {/* Rich rose red */}
          </linearGradient>
          <linearGradient id="textGradient" x1="100" y1="230" x2="300" y2="290" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#f472b6" />
            <stop offset="100%" stopColor="#be123c" />
          </linearGradient>
        </defs>

        {/* Group containing the Woman Profile Silhouette & Flowers */}
        <g id="silhouette-group">
          {/* Main Female Face Profile and Elegant Hair */}
          <path
            d="M 185 240 
               C 180 235, 175 220, 178 208 
               C 183 194, 201 187, 212 187 
               C 219 187, 222 178, 219 173 
               C 214 165, 203 162, 195 158 
               C 185 153, 179 146, 179 133 
               C 179 123, 185 116, 186 106 
               C 187 90, 171 78, 165 73 
               C 152 62, 169 220, 215 220
               "
            fill="url(#pinkGradient)"
            opacity="0" /* Reference invisible helper */
          />

          {/* Fully crafted, gorgeous SVG drawing matching the user logo */}
          {/* Front lock & hair loop */}
          <path
            d="M 215,95 
               C 165,95 158,150 158,190 
               C 158,212 170,225 178,225 
               C 182,225 186,218 181,210 
               C 168,190 180,165 190,158 
               C 195,155 198,158 195,164 
               C 184,188 190,205 204,213 
               C 209,216 215,220 215,225 
               C 215,230 195,248 168,258 
               C 182,260 215,260 230,243 
               C 220,225 245,210 238,180
               C 235,165 220,135 242,125
               C 255,120 230,105 215,95 Z"
            fill="url(#pinkGradient)"
          />

          {/* Face Profile Silhouette - facing left */}
          <path
            d="M 175,120 
               C 175,120 162,122 158,135 
               C 155,145 155,153 158,154 
               C 161,155 163,148 165,147 
               C 168,145 170,149 164,154 
               C 158,160 153,165 155,178 
               C 156,188 165,191 169,196 
               C 173,200 171,208 178,210 
               C 185,212 191,200 185,188 
               C 178,175 182,158 188,144 
               C 194,130 190,121 175,120 Z"
            fill="url(#pinkGradient)"
          />

          {/* Standard Beautiful Silhouette Back Hair Sweeps */}
          <path
            d="M 205,96 
               C 225,96 238,110 240,130 
               C 242,150 220,175 220,195 
               C 220,205 228,212 232,212 
               C 236,212 238,206 235,200 
               C 230,185 244,170 246,145 
               C 248,125 235,100 205,96 Z"
            fill="url(#pinkGradient)"
          />

          {/* Large Upper Flower (4-petal blossom with center) */}
          <g transform="translate(242, 108)">
            {/* 4 loops for petals */}
            <path
              d="M 0,0 
                 C -8,-15 8,-15 0,0 
                 C 15,-8 15,8 0,0 
                 C 8,15 -8,15 0,0 
                 C -15,8 -15,-8 0,0 Z"
              fill="url(#pinkGradient)"
            />
            {/* Inner tiny dot */}
            <circle cx="0" cy="0" r="3" fill="#ffffff" />
          </g>

          {/* Small Lower Flower */}
          <g transform="translate(262, 130)">
            <path
              d="M 0,0 
                 C -6,-11 6,-11 0,0 
                 C 11,-6 11,6 0,0 
                 C 6,11 -6,11 0,0 
                 C -11,6 -11,-6 0,0 Z"
              fill="url(#pinkGradient)"
            />
            <circle cx="0" cy="0" r="2" fill="#ffffff" />
          </g>
        </g>

        {showText && (
          <g id="logo-text">
            {/* Elegant curves representing "girl's secret" and "store" styled as in image */}
            <text
              fontFamily="Georgia, 'Times New Roman', serif"
              fontSize="34"
              fontWeight="bold"
              fontStyle="italic"
              fill="url(#textGradient)"
              x="200"
              y="265"
              textAnchor="middle"
              letterSpacing="1"
            >
              girl's secret
            </text>
            <text
              fontFamily="'Tajawal', 'Inter', sans-serif"
              fontSize="16"
              fontWeight="normal"
              fill="#ec4899"
              x="200"
              y="290"
              textAnchor="middle"
              letterSpacing="6"
            >
              STORE
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}
