import React from "react";

export function Badge({ children, color = "gray", className = "" }) {
  // Base styles for the pill shape and text size
  const baseStyles =
    "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider";

  // The exact Tailwind color palettes we referenced in our tables
  const colors = {
    green: "bg-green-100 text-green-800",
    yellow: "bg-yellow-100 text-yellow-800",
    red: "bg-red-100 text-red-800",
    blue: "bg-blue-100 text-blue-800",
    purple: "bg-purple-100 text-purple-800",
    gray: "bg-gray-100 text-gray-800",
  };

  // Fallback to gray if an invalid color string is passed
  const colorStyles = colors[color] || colors.gray;

  return (
    <span className={`${baseStyles} ${colorStyles} ${className}`}>
      {children}
    </span>
  );
}
