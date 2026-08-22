import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Sidebar } from "@/components/sidebar";
import { Header } from "@/components/header";
import "./globals.css";

export const metadata: Metadata = {
  title: "IntegrateWise Platform Console",
  description: "Internal control plane for operating IntegrateWise services and infrastructure.",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" className="dark">
      <head>
        <style
          dangerouslySetInnerHTML={{
            __html: `
          :root {
            --iw-ink: #0c0c0c;
            --iw-ink-muted: #5a5550;
            --iw-ink-ghost: #8a8580;
            --iw-paper: #f4f0e8;
            --iw-paper-warm: #ebe5d8;
            --iw-paper-deep: #e0d9c8;
            --iw-rule: #c4baa8;
            --iw-rule-light: #d8d0c0;
            --iw-forest: #1a3a2a;
            --iw-forest-mid: #2d5a3d;
            --iw-forest-bright: #3d7a50;
            --iw-gold: #b8943f;
            --iw-gold-light: #d4ac5a;
            --iw-gold-pale: #f0e0b0;
            --iw-slate: #28332c;
            --iw-slate-mid: #3d5247;
            --iw-red: #8b2020;
            --iw-red-pale: #f5e0e0;
            --iw-blue: var(--iw-forest-bright);
            --iw-navy: var(--iw-forest);
            --iw-indigo: var(--iw-forest-mid);
            --iw-purple: var(--iw-gold);
            --iw-purple-light: var(--iw-gold-light);
            --iw-surface-canvas: var(--iw-paper);
            --iw-surface-default: var(--iw-paper-warm);
            --iw-surface-subtle: var(--iw-paper-deep);
            --iw-surface-raised: #f9f6ef;
            --iw-surface-inverse: var(--iw-ink);
            --iw-text-strong: var(--iw-ink);
            --iw-text-default: var(--iw-ink);
            --iw-text-muted: var(--iw-ink-muted);
            --iw-text-faint: var(--iw-ink-ghost);
            --iw-text-inverse: var(--iw-paper);
            --iw-text-accent: var(--iw-forest-mid);
            --iw-text-highlight: var(--iw-gold);
            --iw-border-subtle: var(--iw-rule-light);
            --iw-border-default: var(--iw-rule);
            --iw-border-strong: #a89a88;
            --iw-border-accent: var(--iw-gold);
            --iw-status-success: var(--iw-forest-bright);
            --iw-status-warning: var(--iw-gold);
            --iw-status-danger: var(--iw-red);
            --iw-status-info: var(--iw-slate-mid);
            --iw-primary: var(--iw-forest);
            --iw-primary-hover: var(--iw-forest-mid);
          }

          .dark {
            --iw-surface-canvas: #0e1410;
            --iw-surface-default: #162018;
            --iw-surface-subtle: #1e2820;
            --iw-surface-raised: #2a3830;
            --iw-surface-inverse: var(--iw-paper);
            --iw-text-strong: var(--iw-paper);
            --iw-text-default: var(--iw-paper);
            --iw-text-muted: #b8ae9e;
            --iw-text-faint: #8a8070;
            --iw-text-inverse: var(--iw-ink);
            --iw-text-accent: var(--iw-forest-bright);
            --iw-text-highlight: var(--iw-gold-light);
            --iw-border-subtle: rgba(196, 186, 168, 0.1);
            --iw-border-default: rgba(196, 186, 168, 0.16);
            --iw-border-strong: rgba(196, 186, 168, 0.28);
            --iw-status-success: var(--iw-forest-bright);
            --iw-status-warning: var(--iw-gold-light);
            --iw-status-danger: #c04040;
            --iw-status-info: var(--iw-slate-mid);
            --iw-primary: var(--iw-forest-bright);
            --iw-primary-hover: var(--iw-forest-mid);
          }
        `,
          }}
        />
      </head>
      <body className="dark m-0 bg-[var(--iw-surface-canvas)] text-[var(--iw-text-default)] font-sans">
        <div className="flex h-screen bg-[var(--iw-surface-canvas)]">
          <Sidebar />
          <div className="flex-1 flex flex-col overflow-hidden">
            <Header />
            <main className="flex-1 overflow-y-auto">
              {children}
            </main>
          </div>
        </div>
      </body>
    </html>
  );
}
