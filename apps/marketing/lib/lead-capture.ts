/**
 * Lead capture utilities for marketing site.
 * 
 * This file provides utilities for capturing and managing leads from the marketing site.
 * It handles form submissions, lead validation, and lead routing.
 */

/**
 * Lead source types.
 */
export type LeadSource =
  | "homepage"
  | "solution_page"
  | "pricing_page"
  | "blog"
  | "changelog"
  | "demo_request"
  | "contact_form"
  | "newsletter"
  | "marketplace"
  | "referral";

/**
 * Lead status types.
 */
export type LeadStatus =
  | "new"
  | "contacted"
  | "qualified"
  | "unqualified"
  | "converted"
  | "closed";

/**
 * Lead priority types.
 */
export type LeadPriority = "low" | "medium" | "high" | "urgent";

/**
 * Lead interface.
 */
export interface Lead {
  /** Unique identifier */
  id: string;
  /** Email address */
  email: string;
  /** First name */
  firstName?: string;
  /** Last name */
  lastName?: string;
  /** Full name (computed) */
  fullName?: string;
  /** Company name */
  company?: string;
  /** Job title */
  title?: string;
  /** Phone number */
  phone?: string;
  /** Source of the lead */
  source: LeadSource;
  /** UTm parameters */
  utm?: {
    source?: string;
    medium?: string;
    campaign?: string;
    term?: string;
    content?: string;
  };
  /** Referrer URL */
  referrer?: string;
  /** Current URL */
  currentUrl?: string;
  /** IP address */
  ip?: string;
  /** User agent */
  userAgent?: string;
  /** Solution of interest (for solution pages) */
  solutionId?: string;
  /** Message or notes */
  message?: string;
  /** Additional custom fields */
  customFields?: Record<string, unknown>;
  /** Lead priority */
  priority?: LeadPriority;
  /** Lead status */
  status?: LeadStatus;
  /** Tags for categorization */
  tags?: string[];
  /** Created timestamp */
  createdAt: number;
  /** Updated timestamp */
  updatedAt: number;
}

/**
 * Lead creation request interface.
 */
export interface CreateLeadRequest {
  email: string;
  firstName?: string;
  lastName?: string;
  company?: string;
  title?: string;
  phone?: string;
  source: LeadSource;
  utm?: Lead["utm"];
  referrer?: string;
  currentUrl?: string;
  ip?: string;
  userAgent?: string;
  solutionId?: string;
  message?: string;
  customFields?: Record<string, unknown>;
}

/**
 * Lead creation response interface.
 */
export interface CreateLeadResponse {
  success: boolean;
  lead?: Lead;
  error?: string;
  validationErrors?: Record<string, string[]>;
}

/**
 * Lead validation result.
 */
export interface LeadValidationResult {
  valid: boolean;
  errors: Record<string, string[]>;
}

/**
 * Validate a lead request.
 */
export function validateLead(request: CreateLeadRequest): LeadValidationResult {
  const errors: Record<string, string[]> = {};

  // Email validation
  if (!request.email || request.email.trim() === "") {
    errors.email = ["Email is required"];
  } else if (!isValidEmail(request.email)) {
    errors.email = ["Please enter a valid email address"];
  }

  // Name validation
  if (!request.firstName || request.firstName.trim() === "") {
    errors.firstName = ["First name is required"];
  }

  // Company validation (optional but recommended)
  if (request.company && request.company.trim() !== "" && request.company.length > 100) {
    errors.company = ["Company name must be less than 100 characters"];
  }

  // Phone validation (if provided)
  if (request.phone && request.phone.trim() !== "" && !isValidPhone(request.phone)) {
    errors.phone = ["Please enter a valid phone number"];
  }

  // Message validation (if provided)
  if (request.message && request.message.length > 2000) {
    errors.message = ["Message must be less than 2000 characters"];
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Validate email format.
 */
function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validate phone format (basic international format).
 */
function isValidPhone(phone: string): boolean {
  const phoneRegex = /^\+?[\d\s\-\(\)\.]+$/;
  return phoneRegex.test(phone);
}

/**
 * Generate a unique lead ID.
 */
export function generateLeadId(): string {
  return `lead_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
}

/**
 * Create a lead from a request.
 */
export function createLead(request: CreateLeadRequest): CreateLeadResponse {
  const validation = validateLead(request);
  
  if (!validation.valid) {
    return {
      success: false,
      error: "Validation failed",
      validationErrors: validation.errors,
    };
  }

  const now = Date.now();
  const lead: Lead = {
    id: generateLeadId(),
    email: request.email.trim().toLowerCase(),
    firstName: request.firstName?.trim(),
    lastName: request.lastName?.trim(),
    fullName: request.firstName && request.lastName
      ? `${request.firstName.trim()} ${request.lastName.trim()}`
      : request.firstName?.trim(),
    company: request.company?.trim(),
    title: request.title?.trim(),
    phone: request.phone?.trim(),
    source: request.source,
    utm: request.utm,
    referrer: request.referrer,
    currentUrl: request.currentUrl,
    ip: request.ip,
    userAgent: request.userAgent,
    solutionId: request.solutionId,
    message: request.message?.trim(),
    customFields: request.customFields,
    priority: determinePriority(request),
    status: "new",
    tags: determineTags(request),
    createdAt: now,
    updatedAt: now,
  };

  // In a real implementation, this would send to a CRM or database
  // For now, we just return the lead object
  return {
    success: true,
    lead,
  };
}

/**
 * Determine lead priority based on request data.
 */
function determinePriority(request: CreateLeadRequest): LeadPriority {
  // High priority if from demo request or specific solutions
  if (request.source === "demo_request") return "high";
  if (request.solutionId && ["enterprise", "finance", "revops"].includes(request.solutionId)) {
    return "high";
  }

  // Medium priority if company is provided
  if (request.company) return "medium";

  // Default to low
  return "low";
}

/**
 * Determine lead tags based on request data.
 */
function determineTags(request: CreateLeadRequest): string[] {
  const tags: string[] = [];

  // Add source tag
  tags.push(request.source);

  // Add solution tag if present
  if (request.solutionId) {
    tags.push(`solution:${request.solutionId}`);
  }

  // Add UTM tags
  if (request.utm?.source) {
    tags.push(`utm_source:${request.utm.source}`);
  }
  if (request.utm?.medium) {
    tags.push(`utm_medium:${request.utm.medium}`);
  }
  if (request.utm?.campaign) {
    tags.push(`utm_campaign:${request.utm.campaign}`);
  }

  // Add company size tag if we can infer it
  if (request.company) {
    const companyLower = request.company.toLowerCase();
    if (companyLower.includes("enterprise") || companyLower.includes("corp")) {
      tags.push("company_size:enterprise");
    }
  }

  return tags;
}

/**
 * Extract UTM parameters from a URL.
 */
export function extractUtmParams(url: string): Lead["utm"] {
  try {
    const urlObj = new URL(url);
    const utm: Lead["utm"] = {};

    if (urlObj.searchParams.has("utm_source")) {
      utm.source = urlObj.searchParams.get("utm_source") || undefined;
    }
    if (urlObj.searchParams.has("utm_medium")) {
      utm.medium = urlObj.searchParams.get("utm_medium") || undefined;
    }
    if (urlObj.searchParams.has("utm_campaign")) {
      utm.campaign = urlObj.searchParams.get("utm_campaign") || undefined;
    }
    if (urlObj.searchParams.has("utm_term")) {
      utm.term = urlObj.searchParams.get("utm_term") || undefined;
    }
    if (urlObj.searchParams.has("utm_content")) {
      utm.content = urlObj.searchParams.get("utm_content") || undefined;
    }

    return utm;
  } catch {
    return {};
  }
}

/**
 * Create a lead from a form submission.
 */
export function createLeadFromForm(
  formData: FormData,
  source: LeadSource,
  currentUrl: string,
  referrer?: string
): CreateLeadResponse {
  const request: CreateLeadRequest = {
    email: formData.get("email") as string,
    firstName: formData.get("firstName") as string,
    lastName: formData.get("lastName") as string,
    company: formData.get("company") as string,
    title: formData.get("title") as string,
    phone: formData.get("phone") as string,
    message: formData.get("message") as string,
    source,
    currentUrl,
    referrer,
    utm: extractUtmParams(currentUrl),
    solutionId: formData.get("solutionId") as string,
    customFields: {
      // Extract any additional fields
      ...Object.fromEntries(formData.entries()),
    },
  };

  return createLead(request);
}

/**
 * Lead capture endpoint handler.
 * This would typically be used in an API route.
 */
export async function handleLeadCapture(
  request: Request,
  source: LeadSource
): Promise<Response> {
  try {
    const formData = await request.formData();
    const currentUrl = request.url;
    const referrer = request.headers.get("referer") || undefined;
    const ip = request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || undefined;
    const userAgent = request.headers.get("user-agent") || undefined;

    const response = createLeadFromForm(formData, source, currentUrl, referrer);

    if (!response.success) {
      return new Response(JSON.stringify(response), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    // In a real implementation, this would send the lead to a CRM
    // For now, we just return success
    return new Response(JSON.stringify(response), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(JSON.stringify({ success: false, error: "Internal server error" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}

/**
 * Newsletter signup handler.
 */
export async function handleNewsletterSignup(
  request: Request
): Promise<Response> {
  return handleLeadCapture(request, "newsletter");
}

/**
 * Demo request handler.
 */
export async function handleDemoRequest(
  request: Request
): Promise<Response> {
  return handleLeadCapture(request, "demo_request");
}

/**
 * Contact form handler.
 */
export async function handleContactForm(
  request: Request
): Promise<Response> {
  return handleLeadCapture(request, "contact_form");
}
