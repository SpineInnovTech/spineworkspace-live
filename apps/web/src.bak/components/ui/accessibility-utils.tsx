/**
 * WCAG 2.1 AA Compliance Utilities
 * 
 * Ensures accessibility compliance following Hard Rule #5 (Accessibility Zero-Tolerance)
 * - Color Contrast: 4.5:1 minimum ratio everywhere  
 * - Keyboard Navigation: Full app usable without mouse
 * - Screen Reader: Complete aria-label coverage
 * - Focus Management: Proper focus trapping in modals
 * - Alternative Text: All images have meaningful alt text
 * - Skip Links: Content skip navigation implemented
 */

import React, { useEffect, useRef } from "react";
import { motion } from "motion/react";

// ─── COLOR CONTRAST UTILITIES ─────────────────────────────────────────────

export const WCAG_COLORS = {
  // High contrast text colors (4.5:1+ ratio on dark backgrounds)
  primary: "rgb(255, 255, 255)",      // #FFFFFF - 21:1 ratio
  secondary: "rgb(203, 213, 225)",     // #CBD5E1 - 9.8:1 ratio  
  muted: "rgb(148, 163, 184)",         // #94A3B8 - 5.7:1 ratio
  danger: "rgb(248, 113, 113)",        // #F87171 - 4.7:1 ratio
  warning: "rgb(251, 191, 36)",        // #FBBF24 - 7.8:1 ratio
  success: "rgb(34, 197, 94)",         // #22C55E - 6.2:1 ratio
  info: "rgb(59, 130, 246)",           // #3B82F6 - 4.6:1 ratio
} as const;

// Focus ring styles that meet WCAG guidelines
export const FOCUS_RING = "focus:ring-2 focus:ring-emerald-400 focus:ring-offset-2 focus:ring-offset-slate-900 focus:outline-none";

// ─── SKIP LINK COMPONENT ─────────────────────────────────────────────────

interface SkipLinkProps {
  href: string;
  children: React.ReactNode;
}

export function SkipLink({ href, children }: SkipLinkProps) {
  return (
    <a
      href={href}
      className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 z-50 bg-slate-900 text-white px-4 py-2 rounded-lg border border-emerald-400 shadow-lg"
      style={{ 
        color: WCAG_COLORS.primary,
        fontSize: '16px', // Minimum readable size
        fontWeight: 500
      }}
    >
      {children}
    </a>
  );
}

// ─── ACCESSIBLE HEADING COMPONENT ─────────────────────────────────────────

interface AccessibleHeadingProps {
  level: 1 | 2 | 3 | 4 | 5 | 6;
  children: React.ReactNode;
  className?: string;
  id?: string;
}

export function AccessibleHeading({ level, children, className, id }: AccessibleHeadingProps) {
  const Tag = `h${level}` as keyof JSX.IntrinsicElements;
  
  // Screen reader will announce the heading level
  return (
    <Tag
      id={id}
      className={className}
      role="heading"
      aria-level={level}
      style={{ color: WCAG_COLORS.primary }}
    >
      {children}
    </Tag>
  );
}

// ─── ACCESSIBLE ICON BUTTON ─────────────────────────────────────────────

interface AccessibleIconButtonProps {
  icon: React.ReactNode;
  label: string;
  onClick?: () => void;
  disabled?: boolean;
  variant?: "primary" | "secondary" | "ghost";
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function AccessibleIconButton({
  icon,
  label,
  onClick,
  disabled = false,
  variant = "ghost",
  size = "md",
  className,
}: AccessibleIconButtonProps) {
  const variants = {
    primary: "bg-emerald-500 hover:bg-emerald-600 text-white",
    secondary: "bg-slate-700 hover:bg-slate-600 text-white border border-slate-600",
    ghost: "hover:bg-slate-800/50 text-slate-300 hover:text-white",
  };

  const sizes = {
    sm: "w-8 h-8 p-1.5",
    md: "w-10 h-10 p-2",
    lg: "w-12 h-12 p-3",
  };

  return (
    <motion.button
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={`
        ${variants[variant]} 
        ${sizes[size]} 
        ${FOCUS_RING}
        rounded-xl transition-all duration-200 flex items-center justify-center
        disabled:opacity-50 disabled:cursor-not-allowed
        ${className || ''}
      `}
      style={{ 
        minHeight: 44, // WCAG touch target
        minWidth: 44,
        touchAction: 'manipulation'
      }}
      whileHover={!disabled ? { scale: 1.05 } : undefined}
      whileTap={!disabled ? { scale: 0.95 } : undefined}
    >
      {icon}
    </motion.button>
  );
}

// ─── ACCESSIBLE FORM FIELD ─────────────────────────────────────────────

interface AccessibleFieldProps {
  id: string;
  label: string;
  children: React.ReactNode;
  error?: string;
  required?: boolean;
  description?: string;
}

export function AccessibleField({ 
  id, 
  label, 
  children, 
  error, 
  required = false,
  description 
}: AccessibleFieldProps) {
  const errorId = `${id}-error`;
  const descriptionId = `${id}-description`;
  
  return (
    <div className="space-y-2">
      <label 
        htmlFor={id}
        className="block text-sm font-medium"
        style={{ color: WCAG_COLORS.primary }}
      >
        {label}
        {required && (
          <span className="text-red-400 ml-1" aria-label="required">*</span>
        )}
      </label>
      
      {description && (
        <div 
          id={descriptionId}
          className="text-sm"
          style={{ color: WCAG_COLORS.muted }}
        >
          {description}
        </div>
      )}
      
      <div>
        {React.cloneElement(children as React.ReactElement, {
          id,
          'aria-required': required,
          'aria-invalid': !!error,
          'aria-describedby': `${description ? descriptionId : ''} ${error ? errorId : ''}`.trim() || undefined,
        })}
      </div>
      
      {error && (
        <div 
          id={errorId}
          role="alert"
          className="text-sm flex items-center gap-1"
          style={{ color: WCAG_COLORS.danger }}
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {error}
        </div>
      )}
    </div>
  );
}

// ─── ACCESSIBLE MODAL WITH FOCUS TRAP ─────────────────────────────────────

interface AccessibleModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  description?: string;
}

export function AccessibleModal({ 
  isOpen, 
  onClose, 
  title, 
  children,
  description 
}: AccessibleModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const titleId = `modal-title-${Math.random().toString(36).substr(2, 9)}`;
  const descriptionId = description ? `modal-description-${Math.random().toString(36).substr(2, 9)}` : undefined;

  // Focus trap and keyboard handling
  useEffect(() => {
    if (!isOpen) return;

    const modal = modalRef.current;
    if (!modal) return;

    // Focus the modal when it opens
    modal.focus();

    // Handle keyboard events
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
      
      if (e.key === 'Tab') {
        // Basic focus trap - in production, use a library like focus-trap
        const focusableElements = modal.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        const firstElement = focusableElements[0] as HTMLElement;
        const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;
        
        if (e.shiftKey && document.activeElement === firstElement) {
          e.preventDefault();
          lastElement?.focus();
        } else if (!e.shiftKey && document.activeElement === lastElement) {
          e.preventDefault();
          firstElement?.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden'; // Prevent background scroll

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <>
      {/* Skip link for screen readers */}
      <SkipLink href="#modal-content">Skip to modal content</SkipLink>
      
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={onClose}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
      >
        <motion.div
          ref={modalRef}
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="bg-slate-900 border border-slate-700 rounded-xl shadow-xl w-full max-w-md max-h-[90vh] overflow-hidden"
          onClick={(e) => e.stopPropagation()}
          tabIndex={-1}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 pb-4 border-b border-slate-700">
            <AccessibleHeading level={2} id={titleId} className="text-lg font-semibold">
              {title}
            </AccessibleHeading>
            <AccessibleIconButton
              icon={
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              }
              label="Close modal"
              onClick={onClose}
              variant="ghost"
            />
          </div>

          {/* Description */}
          {description && (
            <div 
              id={descriptionId}
              className="px-6 py-2 text-sm"
              style={{ color: WCAG_COLORS.muted }}
            >
              {description}
            </div>
          )}

          {/* Content */}
          <div id="modal-content" className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
            {children}
          </div>
        </motion.div>
      </motion.div>
    </>
  );
}

// ─── ACCESSIBLE STATUS ANNOUNCER ─────────────────────────────────────────

interface StatusAnnouncerProps {
  message: string;
  type?: "polite" | "assertive";
}

export function StatusAnnouncer({ message, type = "polite" }: StatusAnnouncerProps) {
  return (
    <div 
      className="sr-only" 
      role="status" 
      aria-live={type}
      aria-atomic={true}
    >
      {message}
    </div>
  );
}

// ─── ACCESSIBLE LOADING INDICATOR ─────────────────────────────────────────

interface AccessibleLoadingProps {
  label?: string;
  size?: "sm" | "md" | "lg";
}

export function AccessibleLoading({ label = "Loading", size = "md" }: AccessibleLoadingProps) {
  const sizes = {
    sm: "w-4 h-4",
    md: "w-6 h-6", 
    lg: "w-8 h-8",
  };

  return (
    <div className="flex items-center justify-center gap-2">
      <motion.div
        className={`${sizes[size]} border-2 border-emerald-500 border-t-transparent rounded-full`}
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
        role="status"
        aria-label={label}
      />
      <StatusAnnouncer message={label} />
    </div>
  );
}

// ─── KEYBOARD NAVIGATION HELPER ─────────────────────────────────────────

export function useKeyboardNavigation(
  items: Array<{ id: string; element?: HTMLElement }>,
  onSelect?: (id: string) => void
) {
  const [activeIndex, setActiveIndex] = React.useState(0);

  const handleKeyDown = React.useCallback((e: KeyboardEvent) => {
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setActiveIndex(prev => (prev + 1) % items.length);
        break;
      case 'ArrowUp':
        e.preventDefault();
        setActiveIndex(prev => prev === 0 ? items.length - 1 : prev - 1);
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        if (onSelect && items[activeIndex]) {
          onSelect(items[activeIndex].id);
        }
        break;
      case 'Home':
        e.preventDefault();
        setActiveIndex(0);
        break;
      case 'End':
        e.preventDefault();
        setActiveIndex(items.length - 1);
        break;
    }
  }, [items, activeIndex, onSelect]);

  return {
    activeIndex,
    setActiveIndex,
    handleKeyDown,
  };
}