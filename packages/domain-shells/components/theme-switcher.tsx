/**
 * Theme Switcher Component
 *
 * Allows users to switch between brand themes:
 * - Brand Blue (default)
 * - Forest
 * - Paper
 * - Mono White
 */

"use client";

import { useState } from "react";
import Image from "next/image";
import { Check } from "lucide-react";
import { BrandTheme, brandConfigs, applyTheme, getStoredTheme } from "../utils/branding";

export function ThemeSwitcher() {
  const { theme: currentTheme } = getStoredTheme();
  const [selectedTheme, setSelectedTheme] = useState<BrandTheme>(currentTheme);

  const handleThemeChange = (theme: BrandTheme) => {
    setSelectedTheme(theme);
    applyTheme(theme, "light");
    // Trigger re-render of parent components
    window.dispatchEvent(new CustomEvent("theme-changed", { detail: { theme } }));
  };

  return (
    <div className="p-4 space-y-3">
      <h3 className="text-sm font-semibold text-foreground">Theme</h3>

      <div className="grid grid-cols-2 gap-3">
        {Object.entries(brandConfigs).map(([themeKey, config]) => (
          <button
            key={themeKey}
            type="button"
            onClick={() => handleThemeChange(themeKey as BrandTheme)}
            aria-label={`Select ${config.name} theme`}
            aria-pressed={selectedTheme === themeKey}
            className={`relative p-3 rounded-lg border-2 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${
              selectedTheme === themeKey
                ? "border-primary bg-primary/10"
                : "border-border hover:border-primary/50"
            }`}
          >
            {/* Logo Preview */}
            <div className="mb-2 flex justify-center h-8">
              <Image
                src={config.logo}
                alt=""
                aria-hidden="true"
                width={32}
                height={32}
                className="w-8 h-8 object-contain"
              />
            </div>

            {/* Label */}
            <p className="text-xs font-medium text-center text-foreground">{config.name}</p>

            {/* Check Mark */}
            {selectedTheme === themeKey && (
              <div className="absolute top-2 right-2 w-4 h-4 bg-primary rounded-full flex items-center justify-center">
                <Check className="w-2.5 h-2.5 text-white" aria-hidden="true" />
              </div>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}

export default ThemeSwitcher;
