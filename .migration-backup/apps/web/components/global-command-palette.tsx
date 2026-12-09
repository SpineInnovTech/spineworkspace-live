"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCheck,
  FileText,
  ListChecks,
  Mail,
  MessageSquare,
  Sparkles,
} from "lucide-react";

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { Badge } from "@/components/ui/badge";
import { trackEvent } from "@/lib/analytics";
import { visibleProjectionGroups, resolveViewerFromDepartment } from "@/lib/projections";
import { useDepartment } from "@/components/providers/department-provider";

interface CommandPaletteProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  onAIOpen?: () => void;
}

export function GlobalCommandPalette({
  open: controlledOpen,
  onOpenChange,
  onAIOpen,
}: CommandPaletteProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const router = useRouter();
  const { slug } = useDepartment();
  const viewer = useMemo(() => resolveViewerFromDepartment(slug), [slug]);
  const groups = useMemo(() => visibleProjectionGroups(viewer), [viewer]);

  const isOpen = controlledOpen ?? internalOpen;
  const setOpen = onOpenChange ?? setInternalOpen;

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "p" && (e.metaKey || e.ctrlKey) && e.shiftKey) {
        e.preventDefault();
        setOpen(!isOpen);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, [isOpen, setOpen]);

  const runCommand = useCallback(
    (command: () => void) => {
      setOpen(false);
      command();
    },
    [setOpen]
  );

  return (
    <CommandDialog
      open={isOpen}
      onOpenChange={setOpen}
      title="Command Palette"
      description="Search commands, navigate, or take quick actions"
    >
      <CommandInput placeholder="Type a command or search..." />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>

        <CommandGroup heading="Quick access">
          {onAIOpen ? (
            <CommandItem
              onSelect={() => {
                trackEvent("command_palette_selected", {
                  target: "twin",
                  destination: "ai_assistant",
                  surface: "workspace",
                });
                runCommand(onAIOpen);
              }}
            >
              <Sparkles className="mr-2 h-4 w-4 text-purple-500" />
              <span>Ask your Twin</span>
              <Badge variant="secondary" className="ml-auto text-[10px]">
                AI
              </Badge>
            </CommandItem>
          ) : null}
          <CommandItem
            onSelect={() => {
              trackEvent("command_palette_selected", {
                target: "email",
                destination: "/workspace/communications/email",
                surface: "workspace",
              });
              runCommand(() => router.push("/workspace/communications/email"));
            }}
          >
            <Mail className="mr-2 h-4 w-4" />
            <span>Open email</span>
          </CommandItem>
          <CommandItem
            onSelect={() => {
              trackEvent("command_palette_selected", {
                target: "tasks",
                destination: "/workspace/tasks",
                surface: "workspace",
              });
              runCommand(() => router.push("/workspace/tasks"));
            }}
          >
            <ListChecks className="mr-2 h-4 w-4" />
            <span>Open tasks</span>
          </CommandItem>
          <CommandItem
            onSelect={() => {
              trackEvent("command_palette_selected", {
                target: "approvals",
                destination: "/workspace/approvals",
                surface: "workspace",
              });
              runCommand(() => router.push("/workspace/approvals"));
            }}
          >
            <CheckCheck className="mr-2 h-4 w-4" />
            <span>Open approvals</span>
          </CommandItem>
        </CommandGroup>

        <CommandSeparator />

        {groups.map((group) => (
          <div key={group.label}>
            <CommandGroup heading={group.label}>
              {group.items.map((item) => {
                const Icon = item.icon!;
                return (
                  <CommandItem
                    key={item.href}
                    onSelect={() => {
                      trackEvent("command_palette_selected", {
                        target: "navigation",
                        destination: item.href,
                        surface: "workspace",
                      });
                      runCommand(() => router.push(item.href));
                    }}
                  >
                    <Icon className="mr-2 h-4 w-4" />
                    <span>{item.label}</span>
                  </CommandItem>
                );
              })}
            </CommandGroup>
            <CommandSeparator />
          </div>
        ))}

        <CommandGroup heading="Help">
          <CommandItem onSelect={() => runCommand(() => window.location.assign("mailto:connect@spineworkspace.com"))}>
            <MessageSquare className="mr-2 h-4 w-4" />
            <span>Contact Support</span>
          </CommandItem>
          <CommandItem onSelect={() => runCommand(() => window.open("https://docs.spineworkspace.com", "_blank", "noopener,noreferrer"))}>
            <FileText className="mr-2 h-4 w-4" />
            <span>Documentation</span>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
