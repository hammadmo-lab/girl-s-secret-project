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

const logoSizes = {
  sm: "h-12",
  md: "h-24",
  lg: "h-40",
  xl: "h-56",
};

const logoMarkSizes = {
  sm: "h-12",
  md: "h-20",
  lg: "h-28",
  xl: "h-36",
};

export default function Logo({
  className = "",
  size = "md",
  showText = true,
  centered = false,
}: LogoProps) {
  const source = showText ? "/girls-secret-logo.jpg" : "/girls-secret-logo-mark.jpg";
  const dimensions = showText ? logoSizes[size] : logoMarkSizes[size];

  return (
    <div
      className={`inline-flex items-center justify-center ${
        centered ? "text-center" : ""
      } ${className}`}
    >
      <img
        src={source}
        alt="Girl's Secret Store"
        className={`${dimensions} w-auto object-contain mix-blend-normal`}
        draggable={false}
      />
    </div>
  );
}
