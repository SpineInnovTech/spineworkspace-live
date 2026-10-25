"use client";

import { useCallback, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

type Category = "product" | "services";

type OperatingProfileSetupProps = {
  initialCategory?: Category | null;
  onSaved?: () => void;
};

/** Owner configures product vs services so goals and KPI templates can measure honestly. */
export function OperatingProfileSetup({
  initialCategory = null,
  onSaved,
}: OperatingProfileSetupProps) {
  const [category, setCategory] = useState<Category>(initialCategory ?? "product");
  const [state, setState] = useState<"idle" | "saving" | "saved" | "denied" | "error">("idle");
  const [message, setMessage] = useState<string | null>(null);

  const save = useCallback(async () => {
    setState("saving");
    setMessage(null);
    try {
      const res = await fetch("/api/spine/organization/profile", {
        method: "POST",
        credentials: "include",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          primary_category: category,
          active_categories: [category],
          change_reason: "activation_hub_setup",
        }),
      });
      if (res.status === 401 || res.status === 403) {
        setState("denied");
        setMessage("Only an organization owner or admin can set the operating profile.");
        return;
      }
      if (!res.ok) {
        setState("error");
        setMessage("Could not save the profile. Try again or use Platform administration.");
        return;
      }
      setState("saved");
      setMessage("Operating profile saved. Goal measurement can now bind to your model.");
      onSaved?.();
    } catch {
      setState("error");
      setMessage("Network error while saving the profile.");
    }
  }, [category, onSaved]);

  return (
    <Card data-testid="operating-profile-setup">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium">Operating profile</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 text-sm">
        <p className="text-muted-foreground">
          Choose how your organization primarily delivers value. Workbench goals, KPI templates, and
          Twin context inherit this for all 13 domain Work routes.
        </p>
        <RadioGroup
          value={category}
          onValueChange={(v) => setCategory(v as Category)}
          className="grid gap-3 sm:grid-cols-2"
        >
          <div className="flex items-start gap-2 rounded-md border p-3">
            <RadioGroupItem value="product" id="opp-product" />
            <Label htmlFor="opp-product" className="cursor-pointer leading-snug">
              Product-based
              <span className="mt-1 block text-xs font-normal text-muted-foreground">
                SaaS, platform, or packaged software outcomes.
              </span>
            </Label>
          </div>
          <div className="flex items-start gap-2 rounded-md border p-3">
            <RadioGroupItem value="services" id="opp-services" />
            <Label htmlFor="opp-services" className="cursor-pointer leading-snug">
              Services / consulting
              <span className="mt-1 block text-xs font-normal text-muted-foreground">
                Delivery, milestones, and account success motions.
              </span>
            </Label>
          </div>
        </RadioGroup>
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" size="sm" onClick={() => void save()} disabled={state === "saving"}>
            {state === "saving" ? "Saving…" : "Save operating profile"}
          </Button>
          {message ? (
            <p
              className={
                state === "denied" || state === "error"
                  ? "text-xs text-destructive"
                  : "text-xs text-emerald-700 dark:text-emerald-400"
              }
            >
              {message}
            </p>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
