/**
 * Step 1: Identity
 * 
 * Brand/workspace name selection.
 */

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Building2, ArrowRight } from 'lucide-react';

interface IdentityStepProps {
  onComplete: (data: { name: string; workspace: string }) => void;
}

export function IdentityStep({ onComplete }: IdentityStepProps) {
  const [name, setName] = useState('');
  const [workspace, setWorkspace] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !workspace.trim()) return;

    setIsSubmitting(true);
    
    // Simulate API call
    await new Promise(r => setTimeout(r, 500));
    
    onComplete({ name: name.trim(), workspace: workspace.trim() });
    setIsSubmitting(false);
  };

  // Auto-generate workspace slug from name
  const handleNameChange = (value: string) => {
    setName(value);
    if (!workspace || workspace === generateSlug(name)) {
      setWorkspace(generateSlug(value));
    }
  };

  const generateSlug = (text: string) => {
    return text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .substring(0, 30);
  };

  const isValid = name.trim().length >= 2 && workspace.trim().length >= 2;

  return (
    <div className="max-w-md mx-auto">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Building2 className="w-8 h-8 text-blue-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Let's set up your workspace
        </h2>
        <p className="text-gray-500">
          Tell us about your organization
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
            Company or team name
          </label>
          <input
            type="text"
            id="name"
            value={name}
            onChange={(e) => handleNameChange(e.target.value)}
            placeholder="Acme Inc."
            className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
            autoFocus
          />
        </div>

        <div>
          <label htmlFor="workspace" className="block text-sm font-medium text-gray-700 mb-1">
            Workspace URL
          </label>
          <div className="flex">
            <span className="inline-flex items-center px-4 py-3 border border-r-0 border-gray-200 bg-gray-50 text-gray-500 rounded-l-lg text-sm">
              app.integratewise.ai/
            </span>
            <input
              type="text"
              id="workspace"
              value={workspace}
              onChange={(e) => setWorkspace(generateSlug(e.target.value))}
              placeholder="acme"
              className="flex-1 px-4 py-3 border border-gray-200 rounded-r-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
            />
          </div>
          <p className="mt-1 text-sm text-gray-500">
            This will be your unique workspace URL
          </p>
        </div>

        <motion.button
          type="submit"
          disabled={!isValid || isSubmitting}
          whileHover={{ scale: isValid ? 1.02 : 1 }}
          whileTap={{ scale: isValid ? 0.98 : 1 }}
          className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isSubmitting ? (
            <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              Continue
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </motion.button>
      </form>
    </div>
  );
}

export default IdentityStep;
