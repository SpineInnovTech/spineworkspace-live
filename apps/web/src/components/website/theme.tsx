import { useState } from "react";
import { Palette, Type, Square } from "lucide-react";

export function ThemeView() {
  const [tab, setTab] = useState<"colors" | "typography" | "components">("colors");

  return (
    <div className="p-6 space-y-6 overflow-y-auto h-full">
      <div>
        <h2>Theme & Design System</h2>
        <p className="text-sm text-muted-foreground mt-1">Brand kit and global styles</p>
      </div>

      <div className="flex gap-1 border-b border-border">
        <button onClick={() => setTab("colors")} className={`flex items-center gap-1 px-4 py-2 text-sm border-b-2 ${tab === "colors" ? "border-primary text-primary" : "border-transparent text-muted-foreground"}`}><Palette className="w-3.5 h-3.5" /> Colors</button>
        <button onClick={() => setTab("typography")} className={`flex items-center gap-1 px-4 py-2 text-sm border-b-2 ${tab === "typography" ? "border-primary text-primary" : "border-transparent text-muted-foreground"}`}><Type className="w-3.5 h-3.5" /> Typography</button>
        <button onClick={() => setTab("components")} className={`flex items-center gap-1 px-4 py-2 text-sm border-b-2 ${tab === "components" ? "border-primary text-primary" : "border-transparent text-muted-foreground"}`}><Square className="w-3.5 h-3.5" /> Components</button>
      </div>

      {tab === "colors" && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {["#0066FF", "#00C853", "#FF9800", "#F44336", "#7C4DFF", "#FF4081"].map((color) => (
            <div key={color} className="bg-card border border-border rounded-lg overflow-hidden">
              <div className="h-16" style={{ backgroundColor: color }} />
              <div className="p-3 text-xs font-mono">{color}</div>
            </div>
          ))}
        </div>
      )}

      {tab === "typography" && (
        <div className="bg-card border border-border rounded-lg p-4 space-y-3">
          <div className="text-2xl font-semibold">Dashboard Heading</div>
          <div className="text-lg font-medium">Section Title</div>
          <div className="text-sm">Regular body text for descriptions and content</div>
          <div className="text-xs text-muted-foreground">Labels and metadata</div>
        </div>
      )}

      {tab === "components" && (
        <div className="bg-card border border-border rounded-lg p-6">
          <div className="flex flex-wrap gap-3">
            <button className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm">Primary Button</button>
            <button className="px-4 py-2 bg-secondary text-foreground rounded-lg text-sm">Secondary Button</button>
            <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600">Active</span>
            <span className="text-xs px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-600">At Risk</span>
          </div>
        </div>
      )}
    </div>
  );
}
