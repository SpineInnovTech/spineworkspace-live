/**
 * Configuration Manager — §31 Spec Compliance
 *
 * Admin interface for: provider bindings, tenant configuration,
 * Workbench composition rules, feature policy, Twin policy,
 * memory policy, retention policy.
 *
 * Effective Configuration Precedence:
 * Platform Default → Deployment Profile → Environment Profile →
 * Tenant Configuration → Tenant Policy → Runtime Feature Policy → Effective
 */

import { useState } from "react";
import {
  Settings,
  Shield,
  Brain,
  Database,
  Palette,
  Bell,
  Clock,
  ChevronRight,
  Save,
  RotateCcw,
  Eye,
  EyeOff,
  AlertTriangle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

// ─── Types ───────────────────────────────────────────────────────────────────

export type ConfigSection =
  | "providers"
  | "tenant"
  | "workbench"
  | "twin"
  | "memory"
  | "notifications"
  | "retention";

export interface ConfigItem {
  key: string;
  label: string;
  type: "boolean" | "string" | "number" | "select" | "json";
  value: unknown;
  defaultValue: unknown;
  description: string;
  /** Whether this item can be overridden at tenant level */
  tenantOverride?: boolean;
  /** Current override source */
  overrideSource?: "platform" | "deployment" | "environment" | "tenant" | "policy";
  /** Whether changing this requires restart */
  requiresRestart?: boolean;
}

export interface ConfigurationManagerProps {
  /** Current configuration sections */
  sections: ConfigSection[];
  /** Save handler */
  onSave: (section: ConfigSection, items: Record<string, unknown>) => void;
  /** Reset to defaults */
  onReset: (section: ConfigSection) => void;
  className?: string;
}

// ─── Section Config ──────────────────────────────────────────────────────────

const SECTION_CONFIG: Record<
  ConfigSection,
  { label: string; icon: React.ReactNode; description: string }
> = {
  providers: {
    label: "Provider Bindings",
    icon: <Database className="w-4 h-4" />,
    description: "Map platform contracts to concrete provider adapters",
  },
  tenant: {
    label: "Tenant Configuration",
    icon: <Settings className="w-4 h-4" />,
    description: "Per-tenant runtime configuration overrides",
  },
  workbench: {
    label: "Workbench Composition",
    icon: <Palette className="w-4 h-4" />,
    description: "Layout profiles, role-based UI rendering rules",
  },
  twin: {
    label: "Twin Policy",
    icon: <Brain className="w-4 h-4" />,
    description: "Intervention levels, preparation permissions, autonomy rules",
  },
  memory: {
    label: "Memory Policy",
    icon: <Database className="w-4 h-4" />,
    description: "Candidate memory thresholds, promotion rules, retention",
  },
  notifications: {
    label: "Notification Policy",
    icon: <Bell className="w-4 h-4" />,
    description: "Delivery channels, bundling rules, quiet hours",
  },
  retention: {
    label: "Retention Policy",
    icon: <Clock className="w-4 h-4" />,
    description: "Data retention windows, archival rules, purge schedules",
  },
};

// ─── Config Row ──────────────────────────────────────────────────────────────

function ConfigRow({
  item,
  onChange,
}: {
  item: ConfigItem;
  onChange: (key: string, value: unknown) => void;
}) {
  return (
    <div className="flex items-start justify-between py-3 border-b border-border last:border-0">
      <div className="flex-1 min-w-0 mr-4">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">{item.label}</span>
          {item.overrideSource && item.overrideSource !== "platform" && (
            <Badge variant="outline" className="text-[10px]">
              {item.overrideSource} override
            </Badge>
          )}
          {item.requiresRestart && (
            <Badge variant="secondary" className="text-[10px]">
              Requires restart
            </Badge>
          )}
        </div>
        <p className="text-xs text-muted-foreground mt-0.5">{item.description}</p>
      </div>
      <div className="flex-shrink-0">
        {item.type === "boolean" ? (
          <Switch
            checked={item.value as boolean}
            onCheckedChange={(checked) => onChange(item.key, checked)}
          />
        ) : item.type === "select" ? (
          <Select
            value={item.value as string}
            onValueChange={(val) => onChange(item.key, val)}
          >
            <SelectTrigger className="w-[160px] h-8 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {/* Options passed via item */}
            </SelectContent>
          </Select>
        ) : item.type === "json" ? (
          <div className="w-[200px]">
            <Textarea
              value={JSON.stringify(item.value, null, 2)}
              onChange={(e) => {
                try {
                  onChange(item.key, JSON.parse(e.target.value));
                } catch {
                  // Invalid JSON — ignore
                }
              }}
              rows={3}
              className="text-xs font-mono"
            />
          </div>
        ) : (
          <input
            type={item.type === "number" ? "number" : "text"}
            value={item.value as string | number}
            onChange={(e) =>
              onChange(
                item.key,
                item.type === "number" ? Number(e.target.value) : e.target.value
              )
            }
            className="w-[160px] h-8 px-2 text-xs border border-border rounded-md bg-background"
          />
        )}
      </div>
    </div>
  );
}

// ─── Main Component ──────────────────────────────────────────────────────────

export function ConfigurationManager({
  sections,
  onSave,
  onReset,
  className,
}: ConfigurationManagerProps) {
  const [activeSection, setActiveSection] = useState<ConfigSection>(
    sections[0] || "tenant"
  );
  const [modifiedItems, setModifiedItems] = useState<Record<string, unknown>>({});

  const handleItemChange = (key: string, value: unknown) => {
    setModifiedItems((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    onSave(activeSection, modifiedItems);
    setModifiedItems({});
  };

  const sectionConfig = SECTION_CONFIG[activeSection];
  const hasChanges = Object.keys(modifiedItems).length > 0;

  return (
    <div className={cn("space-y-4", className)}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold">Configuration Manager</h3>
          <p className="text-xs text-muted-foreground">
            Platform Default → Deployment → Environment → Tenant → Policy → Effective
          </p>
        </div>
        <div className="flex items-center gap-2">
          {hasChanges && (
            <>
              <Button
                variant="outline"
                size="sm"
                className="h-8"
                onClick={() => setModifiedItems({})}
              >
                <RotateCcw className="w-3 h-3 mr-1" />
                Discard
              </Button>
              <Button size="sm" className="h-8" onClick={handleSave}>
                <Save className="w-3 h-3 mr-1" />
                Save Changes
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Content */}
      <Tabs
        value={activeSection}
        onValueChange={(v) => setActiveSection(v as ConfigSection)}
      >
        <TabsList className="h-auto flex-wrap gap-1 bg-transparent p-0 justify-start">
          {sections.map((section) => {
            const config = SECTION_CONFIG[section];
            return (
              <TabsTrigger
                key={section}
                value={section}
                className="flex items-center gap-1.5 h-8 px-3 text-xs rounded-lg"
              >
                {config.icon}
                <span className="hidden sm:inline">{config.label}</span>
              </TabsTrigger>
            );
          })}
        </TabsList>

        {sections.map((section) => {
          const config = SECTION_CONFIG[section];
          return (
            <TabsContent key={section} value={section}>
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center gap-2">
                    {config.icon}
                    {config.label}
                  </CardTitle>
                  <p className="text-xs text-muted-foreground">{config.description}</p>
                </CardHeader>
                <CardContent>
                  <div className="text-xs text-muted-foreground py-8 text-center">
                    Configuration items for {config.label} will be rendered here
                    based on the CompiledTenantConfig schema.
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          );
        })}
      </Tabs>
    </div>
  );
}
