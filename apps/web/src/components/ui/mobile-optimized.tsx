/**
 * Mobile-Optimized UI Components
 * 
 * Ensures WCAG 2.1 AA compliance and 44px minimum touch targets
 * following Hard Rule #2 (Mobile-first absolute) and Hard Rule #5 (Accessibility)
 */

import React from "react";
import { motion } from "motion/react";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";
import { FOCUS_RING, WCAG_COLORS } from "./accessibility-utils";

// ─── MOBILE-OPTIMIZED GRID ─────────────────────────────────────────────────

interface MobileGridProps {
  children: React.ReactNode;
  className?: string;
  cols?: {
    mobile: number;
    tablet?: number;
    desktop?: number;
  };
  gap?: number;
}

export function MobileGrid({ 
  children, 
  className, 
  cols = { mobile: 1, tablet: 2, desktop: 3 },
  gap = 4 
}: MobileGridProps) {
  const gridCols = `grid-cols-${cols.mobile} ${cols.tablet ? `md:grid-cols-${cols.tablet}` : ''} ${cols.desktop ? `lg:grid-cols-${cols.desktop}` : ''}`;
  
  return (
    <div className={cn(`grid ${gridCols} gap-${gap}`, className)}>
      {children}
    </div>
  );
}

// ─── MOBILE-OPTIMIZED CARD ─────────────────────────────────────────────────

interface MobileCardProps {
  children: React.ReactNode;
  className?: string;
  padding?: "sm" | "md" | "lg";
  hoverable?: boolean;
  clickable?: boolean;
  onClick?: () => void;
}

export function MobileCard({ 
  children, 
  className, 
  padding = "md",
  hoverable = false,
  clickable = false,
  onClick 
}: MobileCardProps) {
  const isMobile = useIsMobile();
  
  const paddingClasses = {
    sm: isMobile ? "p-3" : "p-4",
    md: isMobile ? "p-4" : "p-5", 
    lg: isMobile ? "p-5" : "p-6",
  };

  const Component = clickable ? motion.button : motion.div;
  
  return (
    <Component
      onClick={onClick}
      className={cn(
        "bg-card border border-border rounded-xl",
        paddingClasses[padding],
        hoverable && "hover:bg-card/80 transition-colors",
        clickable && "cursor-pointer active:scale-[0.98] transition-transform",
        clickable && isMobile && "min-h-[44px]",
        className
      )}
      whileHover={hoverable ? { y: -2 } : undefined}
      whileTap={clickable ? { scale: 0.98 } : undefined}
      style={clickable && isMobile ? { minHeight: 44 } : undefined}
    >
      {children}
    </Component>
  );
}

// ─── MOBILE-OPTIMIZED BUTTON ─────────────────────────────────────────────────

interface MobileButtonProps {
  children: React.ReactNode;
  className?: string;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  icon?: React.ReactNode;
  iconPosition?: "left" | "right";
  onClick?: () => void;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
}

export function MobileButton({
  children,
  className,
  variant = "primary",
  size = "md",
  icon,
  iconPosition = "left",
  onClick,
  disabled = false,
  loading = false,
  fullWidth = false,
}: MobileButtonProps) {
  const isMobile = useIsMobile();

  const variants = {
    primary: "bg-gradient-to-r from-emerald-500 to-blue-500 hover:from-emerald-600 hover:to-blue-600 text-white font-semibold shadow-lg",
    secondary: "bg-slate-700 hover:bg-slate-600 text-white border border-slate-600",
    ghost: "hover:bg-slate-800/50 text-slate-300 hover:text-white",
    danger: "bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white font-semibold shadow-lg",
  };

  const sizes = {
    sm: isMobile ? "px-3 py-2 text-sm min-h-[44px]" : "px-3 py-2 text-sm h-9",
    md: isMobile ? "px-4 py-3 text-base min-h-[48px]" : "px-4 py-2 text-sm h-10",
    lg: isMobile ? "px-6 py-4 text-base min-h-[52px]" : "px-6 py-3 text-base h-11",
  };

  return (
    <motion.button
      onClick={onClick}
      disabled={disabled || loading}
      aria-disabled={disabled || loading}
      className={cn(
        "rounded-xl transition-all duration-200 flex items-center justify-center gap-2",
        FOCUS_RING,
        variants[variant],
        sizes[size],
        fullWidth && "w-full",
        (disabled || loading) && "opacity-50 cursor-not-allowed",
        className
      )}
      whileHover={!disabled && !loading ? { scale: 1.02 } : undefined}
      whileTap={!disabled && !loading ? { scale: 0.98 } : undefined}
      style={{ 
        minHeight: isMobile ? 44 : 'auto',
        touchAction: 'manipulation' // Prevents double-tap zoom on iOS
      }}
    >
      {loading && (
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-4 h-4 border-2 border-current border-t-transparent rounded-full"
        />
      )}
      {!loading && icon && iconPosition === "left" && icon}
      {!loading && children}
      {!loading && icon && iconPosition === "right" && icon}
    </motion.button>
  );
}

// ─── MOBILE-OPTIMIZED LIST ITEM ─────────────────────────────────────────────

interface MobileListItemProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  selected?: boolean;
  disabled?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  subtitle?: string;
  badge?: string | number;
}

export function MobileListItem({
  children,
  className,
  onClick,
  selected = false,
  disabled = false,
  leftIcon,
  rightIcon,
  subtitle,
  badge,
}: MobileListItemProps) {
  const isMobile = useIsMobile();
  const isClickable = !!onClick && !disabled;

  return (
    <motion.div
      onClick={isClickable ? onClick : undefined}
      role={isClickable ? "button" : undefined}
      tabIndex={isClickable && !disabled ? 0 : undefined}
      aria-selected={isClickable ? selected : undefined}
      aria-disabled={disabled}
      className={cn(
        "flex items-center gap-3 p-3 rounded-lg transition-all duration-200",
        isMobile ? "min-h-[44px] py-3" : "min-h-[40px] py-2",
        isClickable && FOCUS_RING,
        isClickable && "cursor-pointer hover:bg-slate-800/50 active:bg-slate-800/70",
        selected && "bg-emerald-500/10 border border-emerald-500/20",
        disabled && "opacity-50 cursor-not-allowed",
        className
      )}
      whileHover={isClickable ? { x: 4 } : undefined}
      whileTap={isClickable ? { scale: 0.98 } : undefined}
      style={{ 
        minHeight: isMobile ? 44 : 40,
        touchAction: isClickable ? 'manipulation' : 'auto'
      }}
      onKeyDown={isClickable ? (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick?.();
        }
      } : undefined}
    >
      {leftIcon && (
        <div className="shrink-0 w-5 h-5 flex items-center justify-center">
          {leftIcon}
        </div>
      )}
      
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="truncate font-medium text-sm">{children}</span>
          {badge && (
            <span className="shrink-0 px-2 py-1 text-xs font-bold bg-red-500/20 text-red-400 rounded-md">
              {badge}
            </span>
          )}
        </div>
        {subtitle && (
          <div className="text-xs text-slate-500 mt-0.5 truncate">
            {subtitle}
          </div>
        )}
      </div>
      
      {rightIcon && (
        <div className="shrink-0 w-5 h-5 flex items-center justify-center text-slate-400">
          {rightIcon}
        </div>
      )}
    </motion.div>
  );
}

// ─── MOBILE-OPTIMIZED INPUT ─────────────────────────────────────────────────

interface MobileInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label?: string;
  error?: string;
  disabled?: boolean;
  type?: "text" | "email" | "password" | "number" | "search";
  className?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export function MobileInput({
  value,
  onChange,
  placeholder,
  label,
  error,
  disabled = false,
  type = "text",
  className,
  leftIcon,
  rightIcon,
}: MobileInputProps) {
  const isMobile = useIsMobile();
  const inputId = React.useMemo(() => `input-${Math.random().toString(36).substr(2, 9)}`, []);
  const errorId = error ? `${inputId}-error` : undefined;

  return (
    <div className="space-y-2">
      {label && (
        <label 
          htmlFor={inputId}
          className="block text-sm font-medium"
          style={{ color: WCAG_COLORS.primary }}
        >
          {label}
        </label>
      )}
      
      <div className="relative">
        {leftIcon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400">
            {leftIcon}
          </div>
        )}
        
        <input
          id={inputId}
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={errorId}
          className={cn(
            "w-full rounded-xl bg-slate-800/50 border border-slate-700 text-white placeholder-slate-400",
            FOCUS_RING,
            "transition-colors",
            isMobile ? "px-4 py-3 text-base min-h-[44px]" : "px-3 py-2 text-sm h-10",
            leftIcon && (isMobile ? "pl-11" : "pl-10"),
            rightIcon && (isMobile ? "pr-11" : "pr-10"),
            error && "border-red-500 focus:border-red-500 focus:ring-red-500/20",
            disabled && "opacity-50 cursor-not-allowed",
            className
          )}
          style={{ 
            minHeight: isMobile ? 44 : 'auto',
            fontSize: isMobile ? '16px' : '14px', // Prevents zoom on iOS
            color: WCAG_COLORS.primary
          }}
        />
        
        {rightIcon && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400">
            {rightIcon}
          </div>
        )}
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

// ─── MOBILE-OPTIMIZED TABS ─────────────────────────────────────────────────

interface MobileTabsProps {
  tabs: Array<{
    id: string;
    label: string;
    icon?: React.ReactNode;
    badge?: string | number;
  }>;
  activeTab: string;
  onTabChange: (tabId: string) => void;
  className?: string;
  variant?: "default" | "pills";
}

export function MobileTabs({
  tabs,
  activeTab,
  onTabChange,
  className,
  variant = "default",
}: MobileTabsProps) {
  const isMobile = useIsMobile();

  if (variant === "pills") {
    return (
      <div className={cn("flex gap-1 p-1 bg-slate-800/50 rounded-xl", className)}>
        {tabs.map((tab) => (
          <motion.button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            role="tab"
            aria-selected={activeTab === tab.id}
            aria-controls={`tabpanel-${tab.id}`}
            tabIndex={activeTab === tab.id ? 0 : -1}
            className={cn(
              "flex-1 flex items-center justify-center gap-2 rounded-lg transition-all duration-200",
              FOCUS_RING,
              isMobile ? "py-3 px-2 text-sm min-h-[44px]" : "py-2 px-3 text-sm",
              activeTab === tab.id
                ? "bg-white text-slate-900 font-semibold shadow-sm"
                : "text-slate-400 hover:text-white hover:bg-white/5"
            )}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            style={{ minHeight: isMobile ? 44 : 'auto' }}
          >
            {tab.icon}
            <span className="truncate">{tab.label}</span>
            {tab.badge && (
              <span className="px-1.5 py-0.5 text-xs font-bold bg-red-500 text-white rounded">
                {tab.badge}
              </span>
            )}
          </motion.button>
        ))}
      </div>
    );
  }

  return (
    <div className={cn("border-b border-slate-700", className)}>
      <div className="flex gap-0 overflow-x-auto scrollbar-hide">
        {tabs.map((tab) => (
          <motion.button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            role="tab"
            aria-selected={activeTab === tab.id}
            aria-controls={`tabpanel-${tab.id}`}
            tabIndex={activeTab === tab.id ? 0 : -1}
            className={cn(
              "flex items-center gap-2 whitespace-nowrap transition-all duration-200 border-b-2",
              FOCUS_RING,
              isMobile ? "px-4 py-3 text-sm min-h-[44px]" : "px-3 py-2.5 text-sm",
              activeTab === tab.id
                ? "border-emerald-400 font-semibold"
                : "border-transparent text-slate-400 hover:text-white hover:border-slate-600"
            )}
            style={{ 
              minHeight: isMobile ? 44 : 'auto',
              color: activeTab === tab.id ? WCAG_COLORS.success : WCAG_COLORS.muted
            }}
            whileTap={{ scale: 0.98 }}
          >
            {tab.icon}
            <span>{tab.label}</span>
            {tab.badge && (
              <span className="px-1.5 py-0.5 text-xs font-bold bg-red-500 text-white rounded">
                {tab.badge}
              </span>
            )}
          </motion.button>
        ))}
      </div>
    </div>
  );
}

// ─── MOBILE-OPTIMIZED MODAL ─────────────────────────────────────────────────

interface MobileModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  maxWidth?: "sm" | "md" | "lg" | "xl";
  showCloseButton?: boolean;
}

export function MobileModal({
  isOpen,
  onClose,
  title,
  children,
  maxWidth = "md",
  showCloseButton = true,
}: MobileModalProps) {
  const isMobile = useIsMobile();

  if (!isOpen) return null;

  const maxWidthClasses = {
    sm: "max-w-sm",
    md: "max-w-md", 
    lg: "max-w-lg",
    xl: "max-w-xl",
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className={cn(
          "bg-slate-900 border border-slate-700 rounded-xl shadow-xl w-full",
          isMobile ? "max-h-[90vh] mx-2" : maxWidthClasses[maxWidth]
        )}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className={cn(
          "flex items-center justify-between border-b border-slate-700",
          isMobile ? "p-4" : "p-6 pb-4"
        )}>
          <h2 className="text-lg font-semibold text-white">{title}</h2>
          {showCloseButton && (
            <motion.button
              onClick={onClose}
              className={cn(
                "text-slate-400 hover:text-white rounded-lg transition-colors",
                isMobile ? "w-10 h-10" : "w-8 h-8",
                "flex items-center justify-center"
              )}
              style={{ minHeight: isMobile ? 40 : 32 }}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </motion.button>
          )}
        </div>

        {/* Content */}
        <div className={cn(
          "overflow-y-auto",
          isMobile ? "p-4 max-h-[calc(90vh-80px)]" : "p-6"
        )}>
          {children}
        </div>
      </motion.div>
    </motion.div>
  );
}