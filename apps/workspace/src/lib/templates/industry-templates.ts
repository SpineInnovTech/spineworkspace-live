// Industry onboarding templates
export interface PipelineStage {
  name: string;
  color: string;
  probability: number;
}

export interface AccountItem {
  code: string;
  name: string;
}

export interface ServiceItem {
  name: string;
  hourlyRate?: number;
  fixedPrice?: number;
}

export interface KpiItem {
  name: string;
  target?: number;
  unit?: string;
}

export interface TaxConfig {
  taxType: string;
  defaultTaxRate: number;
}

export interface IndustryTemplate {
  id: string;
  name: string;
  industry: string;
  department: string;
  description: string;
  popular: boolean;
  color: string;
  icon: string;
  pipeline: PipelineStage[];
  chartOfAccounts: AccountItem[];
  services: ServiceItem[];
  kpis: KpiItem[];
  taxConfig: TaxConfig;
  defaultCurrency: string;
}

export const INDUSTRY_TEMPLATES: IndustryTemplate[] = [
  {
    id: "saas-startup",
    name: "SaaS Startup",
    industry: "technology",
    department: "product",
    description: "Fast-moving SaaS product team with recurring revenue model",
    popular: true,
    color: "blue",
    icon: "🚀",
    pipeline: [
      { name: "Lead", color: "#94a3b8", probability: 10 },
      { name: "Qualified", color: "#60a5fa", probability: 25 },
      { name: "Demo", color: "#3b82f6", probability: 50 },
      { name: "Trial", color: "#8b5cf6", probability: 75 },
      { name: "Closed Won", color: "#22c55e", probability: 100 },
    ],
    chartOfAccounts: [
      { code: "1000", name: "Cash & Bank" },
      { code: "1100", name: "Accounts Receivable" },
      { code: "1200", name: "Prepaid Expenses" },
      { code: "2000", name: "Accounts Payable" },
      { code: "2100", name: "Deferred Revenue" },
      { code: "3000", name: "Equity" },
      { code: "4000", name: "Subscription Revenue" },
      { code: "4100", name: "Professional Services" },
      { code: "5000", name: "Cost of Revenue" },
      { code: "6000", name: "Salaries & Wages" },
      { code: "6100", name: "Software & Tools" },
      { code: "6200", name: "Marketing Spend" },
      { code: "6300", name: "Office & Admin" },
      { code: "6400", name: "Travel & Meals" },
    ],
    services: [
      { name: "Onboarding Setup", fixedPrice: 25000 },
      { name: "Integration Support", hourlyRate: 5000 },
      { name: "Custom Development", hourlyRate: 8000 },
    ],
    kpis: [
      { name: "MRR", target: 100000, unit: "₹" },
      { name: "Churn Rate", target: 5, unit: "%" },
      { name: "CAC", target: 15000, unit: "₹" },
      { name: "LTV", target: 150000, unit: "₹" },
      { name: "NRR", target: 110, unit: "%" },
      { name: "Trial-to-Paid", target: 25, unit: "%" },
    ],
    taxConfig: { taxType: "gst", defaultTaxRate: 18 },
    defaultCurrency: "INR",
  },
  {
    id: "enterprise-sales",
    name: "Enterprise Sales",
    industry: "technology",
    department: "sales",
    description: "Enterprise sales organization with complex deal cycles",
    popular: true,
    color: "purple",
    icon: "🏢",
    pipeline: [
      { name: "Prospecting", color: "#94a3b8", probability: 10 },
      { name: "Qualification", color: "#60a5fa", probability: 25 },
      { name: "Proposal", color: "#3b82f6", probability: 50 },
      { name: "Negotiation", color: "#8b5cf6", probability: 75 },
      { name: "Closed Won", color: "#22c55e", probability: 100 },
    ],
    chartOfAccounts: [
      { code: "1000", name: "Cash & Bank" },
      { code: "1100", name: "Accounts Receivable" },
      { code: "2000", name: "Accounts Payable" },
      { code: "3000", name: "Equity" },
      { code: "4000", name: "License Revenue" },
      { code: "4100", name: "Implementation Revenue" },
      { code: "5000", name: "Cost of Sales" },
      { code: "6000", name: "Sales Compensation" },
      { code: "6100", name: "Travel & Entertainment" },
      { code: "6200", name: "Software & Tools" },
      { code: "6300", name: "Marketing Programs" },
    ],
    services: [
      { name: "Enterprise Implementation", fixedPrice: 500000 },
      { name: "Dedicated Account Manager", hourlyRate: 10000 },
      { name: "Custom Integration", hourlyRate: 12000 },
    ],
    kpis: [
      { name: "Pipeline Value", target: 50000000, unit: "₹" },
      { name: "Win Rate", target: 30, unit: "%" },
      { name: "ACV", target: 2500000, unit: "₹" },
      { name: "Sales Cycle", target: 90, unit: "days" },
      { name: "Quota Attainment", target: 80, unit: "%" },
      { name: "Forecast Accuracy", target: 90, unit: "%" },
    ],
    taxConfig: { taxType: "gst", defaultTaxRate: 18 },
    defaultCurrency: "INR",
  },
  {
    id: "customer-success",
    name: "Customer Success",
    industry: "technology",
    department: "customer-success",
    description: "CS-driven growth team focused on retention and expansion",
    popular: false,
    color: "green",
    icon: "🤝",
    pipeline: [
      { name: "Onboarding", color: "#94a3b8", probability: 20 },
      { name: "Adoption", color: "#60a5fa", probability: 40 },
      { name: "Expansion", color: "#3b82f6", probability: 60 },
      { name: "Renewal", color: "#22c55e", probability: 100 },
    ],
    chartOfAccounts: [
      { code: "1000", name: "Cash & Bank" },
      { code: "1100", name: "Accounts Receivable" },
      { code: "2000", name: "Accounts Payable" },
      { code: "3000", name: "Equity" },
      { code: "4000", name: "Subscription Revenue" },
      { code: "4100", name: "Expansion Revenue" },
      { code: "5000", name: "Cost of Revenue" },
      { code: "6000", name: "CS Team Salaries" },
      { code: "6100", name: "Tools & Software" },
      { code: "6200", name: "Training & Development" },
    ],
    services: [
      { name: "Health Check", fixedPrice: 15000 },
      { name: "QBR Preparation", hourlyRate: 3000 },
      { name: "Escalation Support", hourlyRate: 5000 },
    ],
    kpis: [
      { name: "NPS", target: 50, unit: "score" },
      { name: "CSAT", target: 4.5, unit: "score" },
      { name: "Retention", target: 95, unit: "%" },
      { name: "Expansion Revenue", target: 500000, unit: "₹" },
      { name: "Time-to-Value", target: 30, unit: "days" },
      { name: "Health Score", target: 85, unit: "score" },
    ],
    taxConfig: { taxType: "gst", defaultTaxRate: 18 },
    defaultCurrency: "INR",
  },
  {
    id: "retail-operations",
    name: "Retail Operations",
    industry: "retail",
    department: "operations",
    description: "Multi-channel retail operations with inventory and fulfillment",
    popular: false,
    color: "orange",
    icon: "🛍️",
    pipeline: [
      { name: "Inquiry", color: "#94a3b8", probability: 15 },
      { name: "Quote", color: "#60a5fa", probability: 35 },
      { name: "Order", color: "#3b82f6", probability: 60 },
      { name: "Fulfillment", color: "#8b5cf6", probability: 85 },
      { name: "Delivered", color: "#22c55e", probability: 100 },
    ],
    chartOfAccounts: [
      { code: "1000", name: "Cash & Bank" },
      { code: "1100", name: "Accounts Receivable" },
      { code: "1200", name: "Inventory" },
      { code: "1300", name: "Prepaid Expenses" },
      { code: "2000", name: "Accounts Payable" },
      { code: "3000", name: "Equity" },
      { code: "4000", name: "Product Sales" },
      { code: "4100", name: "Service Revenue" },
      { code: "5000", name: "Cost of Goods Sold" },
      { code: "6000", name: "Rent & Utilities" },
      { code: "6100", name: "Staff Salaries" },
      { code: "6200", name: "Marketing & Advertising" },
      { code: "6300", name: "Logistics & Delivery" },
    ],
    services: [
      { name: "Store Setup", fixedPrice: 100000 },
      { name: "Inventory Audit", hourlyRate: 2500 },
      { name: "Staff Training", fixedPrice: 25000 },
    ],
    kpis: [
      { name: "Inventory Turnover", target: 6, unit: "x/yr" },
      { name: "Gross Margin", target: 45, unit: "%" },
      { name: "Fulfillment Rate", target: 98, unit: "%" },
      { name: "Return Rate", target: 3, unit: "%" },
      { name: "Foot Traffic", target: 500, unit: "day" },
      { name: "Avg Transaction", target: 2500, unit: "₹" },
    ],
    taxConfig: { taxType: "gst", defaultTaxRate: 18 },
    defaultCurrency: "INR",
  },
  {
    id: "financial-services",
    name: "Financial Services",
    industry: "financial-services",
    department: "operations",
    description: "Regulated financial services firm with compliance requirements",
    popular: false,
    color: "indigo",
    icon: "🏦",
    pipeline: [
      { name: "Compliance", color: "#94a3b8", probability: 20 },
      { name: "Onboarding", color: "#60a5fa", probability: 40 },
      { name: "Servicing", color: "#3b82f6", probability: 60 },
      { name: "Reporting", color: "#22c55e", probability: 100 },
    ],
    chartOfAccounts: [
      { code: "1000", name: "Cash & Bank" },
      { code: "1100", name: "Investments" },
      { code: "1200", name: "Loans Receivable" },
      { code: "2000", name: "Deposits Payable" },
      { code: "3000", name: "Equity" },
      { code: "4000", name: "Interest Income" },
      { code: "4100", name: "Fee Income" },
      { code: "5000", name: "Interest Expense" },
      { code: "6000", name: "Salaries & Benefits" },
      { code: "6100", name: "Compliance Costs" },
      { code: "6200", name: "Technology" },
      { code: "6300", name: "Premises & Facilities" },
    ],
    services: [
      { name: "Wealth Advisory", hourlyRate: 15000 },
      { name: "Tax Planning", fixedPrice: 50000 },
      { name: "Audit Support", hourlyRate: 8000 },
    ],
    kpis: [
      { name: "AUM", target: 100000000, unit: "₹" },
      { name: "Compliance Score", target: 100, unit: "%" },
      { name: "Client Satisfaction", target: 4.8, unit: "score" },
      { name: "Risk Rating", target: 2, unit: "score" },
      { name: "Revenue per Client", target: 50000, unit: "₹" },
      { name: "Regulatory Breaches", target: 0, unit: "count" },
    ],
    taxConfig: { taxType: "gst", defaultTaxRate: 18 },
    defaultCurrency: "INR",
  },
];

export function getTemplateById(id: string): IndustryTemplate | undefined {
  return INDUSTRY_TEMPLATES.find((t) => t.id === id);
}

export default INDUSTRY_TEMPLATES;
