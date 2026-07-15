/**
 * Composite Field View Component
 * Displays a single field composed from multiple data sources
 * Shows source, confidence, and last updated information
 */

import React, { useState } from "react";
import type { CompositeField } from "@integratewise/core/workspace-context/types";

interface CompositeFieldViewProps {
  field: CompositeField;
  editable?: boolean;
  onEdit?: (fieldId: string, newValue: any) => void;
}

export const CompositeFieldView: React.FC<CompositeFieldViewProps> = ({
  field,
  editable = false,
  onEdit,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [editValue, setEditValue] = useState<string>("");

  /**
   * Format display value based on data type
   */
  const formatValue = (value: any, dataType?: string): string => {
    if (Array.isArray(value)) {
      return value.join(", ");
    }
    if (typeof value === "number") {
      return new Intl.NumberFormat("en-US").format(value);
    }
    if (typeof value === "boolean") {
      return value ? "Yes" : "No";
    }
    return String(value || "—");
  };

  /**
   * Get confidence color
   */
  const getConfidenceColor = (confidence?: number): string => {
    if (!confidence) return "text-gray-600";
    if (confidence >= 95) return "text-green-600";
    if (confidence >= 80) return "text-blue-600";
    if (confidence >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  /**
   * Render single source value
   */
  const renderSourceValue = (index: number) => {
    const value = field.values[index];
    const isPrimary = field.primary_source === value.source;

    return (
      <div
        key={`${value.source}-${index}`}
        className={`flex items-center justify-between p-3 rounded border ${
          isPrimary ? "border-blue-200 bg-blue-50" : "border-gray-200 bg-gray-50"
        }`}
      >
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <p className="text-xs font-medium text-gray-700 uppercase tracking-wide">
              {value.source}
            </p>
            {isPrimary && (
              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                Primary
              </span>
            )}
          </div>
          <p className="text-sm text-gray-900 font-medium">
            {formatValue(value.value, value.data_type)}
          </p>
          {value.last_updated && (
            <p className="text-xs text-gray-500 mt-1">
              Updated {new Date(value.last_updated).toLocaleDateString()}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2 ml-4">
          {value.confidence !== undefined && (
            <div className="flex flex-col items-end">
              <p className={`text-sm font-medium ${getConfidenceColor(value.confidence)}`}>
                {value.confidence}%
              </p>
              <p className="text-xs text-gray-600">confidence</p>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="border-b border-gray-200 pb-4 last:border-b-0">
      {/* Field Header */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between p-0 hover:bg-transparent transition-none"
      >
        <div className="flex-1 text-left">
          <p className="text-sm text-gray-600">{field.display_label}</p>
          <p className="text-base font-medium text-gray-900 mt-1">
            {formatValue(field.values[0]?.value, field.values[0]?.data_type)}
          </p>
        </div>
        {field.values.length > 1 && (
          <div className="flex items-center gap-2 ml-4">
            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
              {field.values.length} sources
            </span>
            <svg
              className={`w-4 h-4 text-gray-400 transition-transform ${
                isExpanded ? "rotate-180" : ""
              }`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 14l-7 7m0 0l-7-7m7 7V3"
              />
            </svg>
          </div>
        )}
      </button>

      {/* Expanded Source Details */}
      {isExpanded && field.values.length > 1 && (
        <div className="mt-3 space-y-2">
          {field.values.map((_, index) => renderSourceValue(index))}
        </div>
      )}

      {/* Edit Mode */}
      {editable && (
        <div className="mt-2 flex gap-2">
          <input
            type="text"
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            placeholder="Edit value"
            className="flex-1 px-3 py-2 border border-gray-300 rounded text-sm"
          />
          <button
            onClick={() => {
              onEdit?.(field.field_id, editValue);
              setEditValue("");
            }}
            className="px-3 py-2 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
          >
            Save
          </button>
        </div>
      )}
    </div>
  );
};
