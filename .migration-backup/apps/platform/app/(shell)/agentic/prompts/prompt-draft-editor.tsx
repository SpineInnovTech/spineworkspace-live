"use client";

import { useState } from "react";
import { Button, Label, Panel, PlatformBadge } from "@spineworkspace/design-system/primitives";
import { ConsoleInput, ConsoleTextarea } from "@/components/console/console-fields";

export function PromptDraftEditor() {
  const [command, setCommand] = useState("");
  const [prompt, setPrompt] = useState("");
  const invalidCommand = command !== "" && !/^\/[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(command);
  const variables = [
    ...new Set(
      Array.from(prompt.matchAll(/\{([a-zA-Z_][\w]*(?:\.[a-zA-Z_][\w]*)*)\}/g), (match) => match[1])
    ),
  ];

  return (
    <Panel
      title="Prompt editor"
      description="This draft lives only in this editor. Leaving the page or reloading discards it. Nothing is saved, sent, or run."
      actions={<PlatformBadge variant="neutral">Local draft</PlatformBadge>}
      className="min-w-0"
    >
      <div className="space-y-4">
        <div>
          <Label htmlFor="draft-command">Slash command (optional)</Label>
          <ConsoleInput
            id="draft-command"
            placeholder="/summarize-notes"
            className="font-mono"
            value={command}
            onChange={(event) => setCommand(event.target.value)}
            autoComplete="off"
            spellCheck={false}
            maxLength={80}
            aria-invalid={invalidCommand}
            aria-describedby="draft-command-format"
          />
          <p
            id="draft-command-format"
            className={`mt-1 text-sm leading-6 ${invalidCommand ? "text-destructive" : "text-muted-foreground"}`}
          >
            Start with a slash and a lowercase letter. Use lowercase letters, digits and single
            hyphens between words.
          </p>
        </div>
        <div>
          <Label htmlFor="draft-prompt">Prompt text</Label>
          <ConsoleTextarea
            id="draft-prompt"
            className="min-h-44 bg-muted font-mono text-sm leading-6"
            placeholder="Summarize {context.notes} and cite the source of each claim."
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            autoComplete="off"
            maxLength={12_000}
            aria-describedby="draft-variable-format"
          />
        </div>
        <div className="rounded-md border border-border bg-muted/50 p-3">
          <h4 className="text-sm font-semibold">Detected variables</h4>
          <p id="draft-variable-format" className="mt-1 text-sm leading-6 text-muted-foreground">
            Use braces, such as <code>{"{context.notes}"}</code>. The editor detects names only; it
            does not read or fill in values.
          </p>
          {variables.length > 0 ? (
            <ul className="mt-2 flex flex-wrap gap-2" aria-label="Detected variable names">
              {variables.map((name) => (
                <li
                  key={name}
                  className="min-w-0 max-w-full break-all rounded-md border border-border bg-card px-2 py-1 font-mono text-xs"
                >
                  {name}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-muted-foreground">No variables detected.</p>
          )}
        </div>
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={!command && !prompt}
          onClick={() => {
            setCommand("");
            setPrompt("");
          }}
        >
          Clear local draft
        </Button>
      </div>
    </Panel>
  );
}
