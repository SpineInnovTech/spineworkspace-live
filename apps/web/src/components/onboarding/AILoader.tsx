/**
 * AI Loader Component
 * 
 * Shows Creamy Layer progress during onboarding Step 5.
 * Displays real-time extraction progress from connected systems.
 */

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Brain, Database, Sparkles, Loader2 } from 'lucide-react';
import { getCreamyProgress, type CreamyProgress } from '@/api/workspace';

interface AILoaderProps {
  jobId: string;
  connector: string;
  onComplete: () => void;
}

const ANALYSIS_MESSAGES = [
  'Analyzing your data structure...',
  'Extracting key entities...',
  'Identifying relationships...',
  'Enriching with AI insights...',
  'Building your knowledge base...',
  'Almost there...',
];

export function AILoader({ jobId, connector, onComplete }: AILoaderProps) {
  const [progress, setProgress] = useState<CreamyProgress | null>(null);
  const [messageIndex, setMessageIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);

  // Poll for progress every 2 seconds
  useEffect(() => {
    let interval: NodeJS.Timeout;
    let mounted = true;

    const checkProgress = async () => {
      try {
        const data = await getCreamyProgress(jobId);
        if (!mounted) return;
        
        setProgress(data);

        if (data.status === 'completed') {
          clearInterval(interval);
          // Small delay before transitioning
          setTimeout(onComplete, 1000);
        } else if (data.status === 'failed') {
          clearInterval(interval);
          setError('Failed to analyze your data. Please try again.');
        }
      } catch (err) {
        console.error('[AILoader] Progress check failed:', err);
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
    if (!progress || progress.status === 'completed') return;

    const interval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % ANALYSIS_MESSAGES.length);
    }, 3000);

    return () => clearInterval(interval);
  }, [progress?.status]);

  const percentage = progress?.progress?.percentage || 0;
  const currentMessage = ANALYSIS_MESSAGES[messageIndex];

  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] space-y-8">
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
            ease: 'easeInOut',
          }}
          className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/25"
        >
          <Brain className="w-12 h-12 text-white" />
        </motion.div>
        
        {/* Orbiting sparkles */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
          className="absolute inset-0"
        >
          <Sparkles className="w-5 h-5 text-yellow-400 absolute -top-1 -right-1" />
        </motion.div>
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
          className="absolute inset-0"
        >
          <Database className="w-4 h-4 text-blue-400 absolute -bottom-1 -left-1" />
        </motion.div>
      </div>

      {/* Status text */}
      <div className="text-center space-y-2">
        <h3 className="text-xl font-semibold text-gray-900">
          {progress?.status === 'completed' 
            ? 'Analysis Complete!' 
            : `Analyzing ${connector}...`}
        </h3>
        <p className="text-gray-500 max-w-md">
          {progress?.status === 'completed' 
            ? 'Your workspace is ready.'
            : currentMessage}
        </p>
      </div>

      {/* Progress bar */}
      <div className="w-full max-w-md space-y-2">
        <div className="flex justify-between text-sm text-gray-500">
          <span>Progress</span>
          <span>{percentage}%</span>
        </div>
        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-blue-500 to-purple-600 rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${percentage}%` }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          />
        </div>
        {progress && (
          <p className="text-xs text-gray-400 text-center">
            {progress.progress.processed} of {progress.progress.total} items processed
          </p>
        )}
      </div>

      {/* Stats */}
      {progress && progress.extractedCount > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 text-sm text-gray-600 bg-gray-50 px-4 py-2 rounded-full"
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
          className="text-red-500 text-sm text-center"
        >
          {error}
        </motion.div>
      )}
    </div>
  );
}

export default AILoader;
