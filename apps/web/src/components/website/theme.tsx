/**
 * Website Theme — Theme customization
 * Wired to: integratewise-store Worker (live)
 */
import { Card, CardContent } from "@/components/ui/card";
import { Palette, Type, Layout, Paintbrush } from "lucide-react";

const themeTokens = [
  { name: "Primary", value: "#4154A3", category: "color" },
  { name: "Primary Dark", value: "#364789", category: "color" },
  { name: "Accent", value: "#EB4379", category: "color" },
  { name: "Accent Dark", value: "#D03568", category: "color" },
  { name: "Background", value: "#EDF0F5", category: "color" },
  { name: "Gray 200", value: "#D5DAE5", category: "color" },
  { name: "Gray 600", value: "#5F6E93", category: "color" },
  { name: "Gray 900", value: "#1B2544", category: "color" },
  { name: "Success", value: "#10B981", category: "color" },
  { name: "Warning", value: "#F59E0B", category: "color" },
  { name: "Error", value: "#EF4444", category: "color" },
];

export default function ThemeView() {
  return (
    <div className="p-6 space-y-4 overflow-y-auto h-full">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <Palette className="w-5 h-5" /> Theme
        </h2>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Card>
          <CardContent className="p-4">
            <Paintbrush className="w-5 h-5 mb-2 text-[#4154A3]" />
            <p className="text-sm font-medium">Spine Light</p>
            <p className="text-xs text-muted-foreground">Canonical brand theme</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <Type className="w-5 h-5 mb-2 text-[#EB4379]" />
            <p className="text-sm font-medium">Plus Jakarta + JetBrains</p>
            <p className="text-xs text-muted-foreground">Framer-ready typography</p>
          </CardContent>
        </Card>
      </div>
      <h3 className="text-sm font-medium mt-4">Color Tokens</h3>
      <div className="grid grid-cols-3 gap-2">
        {themeTokens.map((t) => (
          <Card key={t.name}>
            <CardContent className="p-3 flex items-center gap-2">
              <div className="w-6 h-6 rounded border" style={{ backgroundColor: t.value }} />
              <div>
                <p className="text-xs font-medium">{t.name}</p>
                <p className="text-[10px] text-muted-foreground font-mono">{t.value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
