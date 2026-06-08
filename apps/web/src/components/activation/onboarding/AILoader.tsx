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

  // Poll for progress every 2 seconds
  useEffect(() => {
    let interval: NodeJS.Timeout;
    let mounted = true;

    const checkProgress = async () => {
      try {
        const data = await getCreamyProgress(jobId);
        if (!mounted) return;

        setProgress(data);

        if (data.status === "completed") {
          clearInterval(interval);
          // Small delay before transitioning
          setTimeout(onComplete, 1000);
        } else if (data.status === "failed") {
          clearInterval(interval);
          setError("Failed to analyze your data. Please try again.");
        }
      } catch (err) {
        console.error("[AILoader] Progress check failed:", err);
        // Don't show error immediately, retry
      }
    };

    checkProgress();
    interval = setInterval(checkProgress, 2000);

    return () => {
      mounted = false;
      clearInterval(interval);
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
          className="w-24 h-24 rounded-full bg-gradient-to-br from-[#2A5BE8] to-[#7C3AED] flex items-center justify-center shadow-lg shadow-[#2A5BE8]/25"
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
        <h3 className="text-2xl font-bold text-[#1E2A4A]">
          {progress?.status === "completed" ? "Analysis Complete!" : `Syncing ${connector}...`}
        </h3>
        <p className="text-[#5F6E93]">
          {progress?.status === "completed"
            ? "Your workspace intelligence has been prepared."
            : currentMessage}
        </p>
      </div>

      {/* Progress bar */}
      <div className="w-full max-w-md space-y-2">
        <div className="flex justify-between text-sm text-[#6C7890]">
          <span>Progress</span>
          <span>{percentage}%</span>
        </div>
        <div className="h-2 bg-[#E8ECF4] rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-[#2A5BE8] to-[#7C3AED] rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${percentage}%` }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          />
        </div>
        {progress && (
          <p className="text-xs text-[#8A96AE] text-center">
            {progress.progress.processed} of {progress.progress.total} items processed
          </p>
        )}
      </div>

      {/* Stats */}
      {progress && progress.extractedCount > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 text-sm text-[#42506A] bg-[#F3F6FB] border border-[#E2E8F4] px-4 py-2 rounded-full"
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
