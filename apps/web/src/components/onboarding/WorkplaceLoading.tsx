/**
 * Workplace Loading Screen
 * 
 * Shown after AI Loader completes and Normalizer is processing.
 * This is the final step before user sees the actual Workplace.
 */

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Building2, 
  Users, 
  FileText, 
  Sparkles, 
  CheckCircle2,
  ArrowRight 
} from 'lucide-react';
import { subscribeToProgress, type SyncJob } from '@/api/workspace';

interface WorkplaceLoadingProps {
  onReady: () => void;
  onStart?: () => Promise<void> | void;
}

interface LoadingStep {
  id: string;
  label: string;
  icon: React.ReactNode;
  status: 'pending' | 'active' | 'completed';
}

const INITIAL_STEPS: LoadingStep[] = [
  { id: 'normalizer', label: 'Processing data...', icon: <Sparkles className="w-5 h-5" />, status: 'active' },
  { id: 'spine', label: 'Building knowledge graph...', icon: <Building2 className="w-5 h-5" />, status: 'pending' },
  { id: 'entities', label: 'Creating entities...', icon: <Users className="w-5 h-5" />, status: 'pending' },
  { id: 'insights', label: 'Generating insights...', icon: <FileText className="w-5 h-5" />, status: 'pending' },
];

export function WorkplaceLoading({ onReady, onStart }: WorkplaceLoadingProps) {
  const [steps, setSteps] = useState<LoadingStep[]>(INITIAL_STEPS);
  const [progress, setProgress] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const finishedRef = React.useRef(false);

  useEffect(() => {
    let cancelled = false;
    let fallbackTimer: number | undefined;
    let unsubscribe: (() => void) | undefined;

    const finish = () => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      setIsComplete(true);
      window.setTimeout(onReady, 1500);
    };

    const start = async () => {
      try {
        await onStart?.();
      } catch (err) {
        console.error('[WorkplaceLoading] Failed to start activation:', err);
      }

      if (cancelled) return;

      // Subscribe to sync progress
      unsubscribe = subscribeToProgress(
        (jobs) => {
          if (jobs.length === 0) {
            // Don't insta-complete on empty jobs; activation jobs may be inserting.
            setProgress((p) => (p > 0 ? p : 5));
            updateSteps(5);
            if (!fallbackTimer) {
              // Safety valve: never block the user forever if jobs don't show up.
              fallbackTimer = window.setTimeout(finish, 12_000);
            }
            return;
          }

          if (fallbackTimer) {
            window.clearTimeout(fallbackTimer);
            fallbackTimer = undefined;
          }

          // Calculate overall progress
          const totalJobs = jobs.length;
          const completedJobs = jobs.filter(j => j.status === 'completed').length;
          const percent = totalJobs > 0 ? Math.round((completedJobs / totalJobs) * 100) : 0;
          
          setProgress(percent);
          
          // Update steps based on progress
          updateSteps(percent);
          
          // Check if all jobs are complete
          if (jobs.length > 0 && jobs.every(j => j.status === 'completed')) {
            finish();
          }
        },
        (error) => {
          console.error('[WorkplaceLoading] Progress error:', error);
        }
      );
    };

    start();

    return () => {
      cancelled = true;
      if (fallbackTimer) {
        window.clearTimeout(fallbackTimer);
      }
      unsubscribe?.();
    };
  }, [onReady, onStart]);

  const updateSteps = (percent: number) => {
    setSteps(current => {
      const newSteps = [...current];
      
      if (percent >= 25) newSteps[0].status = 'completed';
      else if (percent > 0) newSteps[0].status = 'active';
      
      if (percent >= 50) {
        newSteps[0].status = 'completed';
        newSteps[1].status = 'completed';
      } else if (percent >= 25) {
        newSteps[1].status = 'active';
      }
      
      if (percent >= 75) {
        newSteps[2].status = 'completed';
      } else if (percent >= 50) {
        newSteps[2].status = 'active';
      }
      
      if (percent >= 100) {
        newSteps[3].status = 'completed';
      } else if (percent >= 75) {
        newSteps[3].status = 'active';
      }
      
      return newSteps;
    });
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[500px] max-w-lg mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-12"
      >
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          {isComplete ? 'Your workspace is ready!' : 'Preparing your workspace...'}
        </h2>
        <p className="text-gray-500">
          {isComplete 
            ? 'Redirecting you to your personalized workspace'
            : 'This will only take a moment'}
        </p>
      </motion.div>

      {/* Progress visualization */}
      <div className="w-full space-y-4 mb-8">
        {steps.map((step, index) => (
          <motion.div
            key={step.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className={`flex items-center gap-4 p-4 rounded-xl transition-colors ${
              step.status === 'active' 
                ? 'bg-blue-50 border border-blue-100' 
                : step.status === 'completed'
                ? 'bg-green-50 border border-green-100'
                : 'bg-gray-50 border border-gray-100'
            }`}
          >
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center transition-colors ${
              step.status === 'active'
                ? 'bg-[#5A7AA0] text-white'
                : step.status === 'completed'
                ? 'bg-green-500 text-white'
                : 'bg-gray-200 text-gray-400'
            }`}>
              {step.status === 'completed' ? (
                <CheckCircle2 className="w-5 h-5" />
              ) : (
                step.icon
              )}
            </div>
            
            <div className="flex-1">
              <p className={`font-medium ${
                step.status === 'active' 
                  ? 'text-[#5A7AA0]' 
                  : step.status === 'completed'
                  ? 'text-green-900'
                  : 'text-gray-500'
              }`}>
                {step.label}
              </p>
            </div>
            
            {step.status === 'active' && (
              <motion.div
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 1.5, repeat: Infinity }}
                className="w-2 h-2 bg-[#5A7AA0] rounded-full"
              />
            )}
          </motion.div>
        ))}
      </div>

      {/* Overall progress bar */}
      <div className="w-full space-y-2">
        <div className="flex justify-between text-sm text-gray-500">
          <span>Overall progress</span>
          <span>{progress}%</span>
        </div>
        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-blue-500 to-purple-600 rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          />
        </div>
      </div>

      {/* Complete state */}
      <AnimatePresence>
        {isComplete && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="mt-8"
          >
            <button
              onClick={onReady}
              className="flex items-center gap-2 px-6 py-3 bg-[#5A7AA0] text-white rounded-lg font-medium hover:bg-[#4A6A8A] transition-colors"
            >
              Enter Workspace
              <ArrowRight className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default WorkplaceLoading;
