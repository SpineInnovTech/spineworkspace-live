/**
 * AI Loader Component
 *
 * Shows Creamy Layer progress during onboarding Step 5.
 * Displays real-time extraction progress from connected systems.
 */

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Brain, Database, Sparkles, Loader2 } from "lucide-react";
import { getCreamyProgress, type CreamyProgress } from "@/api/workspace";
import { DOMAIN_EXTRACTION_MESSAGES } from "./domain-messages";

interface AILoaderProps {
  jobId: string;
  connector: string;
  domain: string;
  onComplete: () => void;
}

const ANALYSIS_MESSAGES = [
  "Mapping your source schema...",
  "Extracting high-signal entities...",
  "Linking relationships to your workspace...",
  "Generating first-pass AI insights...",
  "Preparing your knowledge index...",
  "Finalizing setup...",
];

export function AILoader({ jobId, connector, domain, onComplete }: AILoaderProps) {
  const [progress, setProgress] = useState<CreamyProgress | null>(null);
  const [messageIndex, setMessageIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);

  // Select domain-specific messages, fallback to generic
  const messages = DOMAIN_EXTRACTION_MESSAGES[domain] || ANALYSIS_MESSAGES;

  // Poll for real creamy progress (wired via initialize-spine -> CONNECTOR creamy job).
  // Simulation only when no jobId (e.g. Skip connectors path). Real path waits for backend.
  useEffect(() => {
    let interval: NodeJS.Timeout;
    let simInterval: NodeJS.Timeout;
    let mounted = true;
    let failedPolls = 0;
    let completed = false;

    const finish = () => {
      if (completed) return;
      completed = true;
      clearInterval(interval);
      clearInterval(simInterval);
      setTimeout(() => mounted && onComplete(), 800);
    };

    // Simulation only for no-jobId paths (Skip). Real connectors provide jobId.
    const startSimulation = () => {
      if (completed || simInterval || jobId) return; // do not simulate when real job expected
      let pct = progress?.progress?.percentage || 0;
      simInterval = setInterval(() => {
        if (!mounted) return;
        pct = Math.min(100, pct + 12);
        setProgress({
          status: pct >= 100 ? "completed" : "processing",
          progress: { percentage: pct, processed: Math.round(pct), total: 100 },
          extractedCount: Math.round(pct * 1.4),
        } as CreamyProgress);
        if (pct >= 100) finish();
      }, 700);
    };

    const checkProgress = async () => {
      if (!jobId) {
        startSimulation();
        return;
      }
      try {
        const data = await getCreamyProgress(jobId);
        if (!mounted) return;
        failedPolls = 0;
        setProgress(data);
        if (data.status === "completed") {
          finish();
        } else if (data.status === "failed") {
          // For go-live: surface failure instead of hiding. Caller can decide.
          // Keep minimal fallback only after many fails.
          console.error("[AILoader] Creamy job failed", data);
          // Do not auto-simulate on real job failure — let it error or timeout
        }
      } catch (err) {
        failedPolls += 1;
        console.warn("[AILoader] Progress check failed, attempt", failedPolls, err);
        if (failedPolls >= 8) {
          // higher tolerance for real backend
          // last resort simulation only if we had a jobId but it never responded
          startSimulation();
        }
      }
    };

    checkProgress();
    interval = setInterval(checkProgress, 2000);

    // Longer safety for real jobs (creamy + pipeline can take time)
    const safety = setTimeout(() => {
      if (jobId && !completed) {
        console.warn("[AILoader] Real job timeout — advancing (backend may still be running)");
      }
      startSimulation();
    }, 45000);

    return () => {
      mounted = false;
      clearInterval(interval);
      clearInterval(simInterval);
      clearTimeout(safety);
    };
  }, [jobId, onComplete]);

  // Rotate messages
  useEffect(() => {
    if (!progress || progress.status === "completed") return;

    const interval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % messages.length);
    }, 3000);

    return () => clearInterval(interval);
  }, [progress?.status]);

  const percentage = progress?.progress?.percentage || 0;
  const currentMessage = messages[messageIndex];

  return (
    <div className="flex flex-col items-center justify-center min-h-[440px] max-w-3xl mx-auto space-y-8">
      {/* Animated brain icon */}
      <div className="relative">
        <motion.div
          animate={{
            scale: [1, 1.1, 1],
            rotate: [0, 5, -5, 0],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="w-24 h-24 rounded-full bg-gradient-to-br from-iw-forest to-iw-gold flex items-center justify-center shadow-lg shadow-iw-forest/25"
        >
          <Brain className="w-12 h-12 text-white" />
        </motion.div>

        {/* Orbiting sparkles */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
          className="absolute inset-0"
        >
          <Sparkles className="w-5 h-5 text-iw-gold-light absolute -top-1 -right-1" />
        </motion.div>
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
          className="absolute inset-0"
        >
          <Database className="w-4 h-4 text-iw-slate-mid/80 absolute -bottom-1 -left-1" />
        </motion.div>
      </div>

      {/* Status text */}
      <div className="text-center space-y-2 max-w-xl">
        <h3 className="text-2xl font-bold text-foreground">
          {progress?.status === "completed" ? "Analysis Complete!" : `Syncing ${connector}...`}
        </h3>
        <p className="text-muted-foreground">
          {progress?.status === "completed"
            ? "Your workspace intelligence has been prepared."
            : currentMessage}
        </p>
      </div>

      {/* Progress bar */}
      <div className="w-full max-w-md space-y-2">
        <div className="flex justify-between text-sm text-muted-foreground">
          <span>Progress</span>
          <span>{percentage}%</span>
        </div>
        <div className="h-2 bg-muted rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-iw-forest to-iw-gold rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${percentage}%` }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          />
        </div>
        {progress && (
          <p className="text-xs text-muted-foreground/70 text-center">
            {progress.progress.processed} of {progress.progress.total} items processed
          </p>
        )}
      </div>

      {/* Stats */}
      {progress && progress.extractedCount > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 text-sm text-iw-forest-mid bg-iw-forest/5 border border-iw-forest/15 px-4 py-2 rounded-full"
        >
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>{progress.extractedCount} entities extracted</span>
        </motion.div>
      )}

      {/* Error state */}
      {error && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-iw-red text-sm text-center"
        >
          {error}
        </motion.div>
      )}
    </div>
  );
}

export default AILoader;
