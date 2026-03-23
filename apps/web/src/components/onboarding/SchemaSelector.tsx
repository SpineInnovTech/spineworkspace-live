/**
 * Schema Selector Component
 * 
 * Step 4 of onboarding: Review the base schema derived from (Industry × Department).
 * The 12×11 Adaptive Spine drives schema; users can refine later in Workspace settings.
 */

import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { apiFetch } from '@/lib/api-client';
import { 
  ChevronRight,
  AlertCircle
} from 'lucide-react';

interface SchemaSelectorProps {
  connector: string;
  domain: string;
  industry?: string;
  department?: string;
  onSubmit: (selectedTypes: string[]) => void;
  onBack: () => void;
}

export function SchemaSelector({
  connector,
  domain,
  industry,
  department,
  onSubmit,
  onBack,
}: SchemaSelectorProps) {
  const [entityTypes, setEntityTypes] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const subtitle = useMemo(() => {
    const parts = [];
    if (domain) parts.push(domain);
    return parts.join(' • ');
  }, [domain]);

  useEffect(() => {
    let cancelled = false;

    async function loadTemplate() {
      setLoading(true);
      setLoadError(null);

      try {
        const qs = new URLSearchParams();
        if (department) qs.set('department', department);
        if (industry) qs.set('industry', industry);

        const res = await apiFetch<any>(
          `/api/v1/workspace/schema-template${qs.toString() ? `?${qs.toString()}` : ''}`,
          {},
          'SchemaTemplate'
        );
        const payload = res && typeof res === 'object' && 'data' in res ? (res as any).data : res;
        const types = Array.isArray(payload?.entityTypes) ? payload.entityTypes : [];

        if (!cancelled) {
          setEntityTypes(types);
        }
      } catch (err) {
        if (!cancelled) {
          setLoadError(err instanceof Error ? err.message : 'Failed to load schema template');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadTemplate();

    return () => {
      cancelled = true;
    };
  }, [department, industry]);

  const handleSubmit = async () => {
    if (entityTypes.length === 0) return;
    
    setIsSubmitting(true);
    try {
      await onSubmit(entityTypes);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Your base schema is ready
        </h2>
        <p className="text-gray-500">
          We derive your Adaptive Spine schema from Department × Industry before syncing data from {connector}.
        </p>
        {subtitle && <p className="text-xs text-gray-400 mt-2">{subtitle}</p>}
      </div>

      {/* Recommended banner */}
      <div className="flex items-center gap-2 p-4 bg-blue-50 border border-blue-100 rounded-lg mb-6">
        <AlertCircle className="w-5 h-5 text-blue-500" />
        <p className="text-sm text-blue-700">
          <strong>12×11 model:</strong> Industry defines the base vocabulary (resource types) and Department adds the functional layer (traits).
        </p>
      </div>

      {/* Entity types */}
      <div className="mb-8">
        {loading ? (
          <div className="p-6 bg-white border border-gray-100 rounded-xl text-sm text-gray-500 text-center">
            Loading schema template...
          </div>
        ) : loadError ? (
          <div className="p-6 bg-red-50 border border-red-100 rounded-xl text-sm text-red-700">
            {loadError}
          </div>
        ) : entityTypes.length === 0 ? (
          <div className="p-6 bg-white border border-gray-100 rounded-xl text-sm text-gray-500 text-center">
            No entity types were returned for this selection.
          </div>
        ) : (
          <div className="bg-white border border-gray-100 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-gray-900">Entity Types ({entityTypes.length})</h3>
              <span className="text-xs text-gray-400">Derived from Department × Industry</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {entityTypes.map((t) => (
                <span
                  key={t}
                  className="px-2.5 py-1 bg-gray-50 border border-gray-200 rounded-full text-xs text-gray-700"
                >
                  {t}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="px-6 py-2.5 text-gray-600 hover:text-gray-900 font-medium transition-colors"
        >
          Back
        </button>
        
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-500">
            {entityTypes.length} type{entityTypes.length !== 1 ? 's' : ''} ready
          </span>
          <button
            onClick={handleSubmit}
            disabled={loading || entityTypes.length === 0 || isSubmitting}
            className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isSubmitting ? (
              <>
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Setting up...
              </>
            ) : (
              <>
                Continue
                <ChevronRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default SchemaSelector;
