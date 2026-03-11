# Spine Domain Schemas -- Part 2 (Domains 5-7)

**Last Updated:** 2026-03-11
**Architecture Version:** 3.6 (LOCKED)
**Coverage:** Domain 5 (Customer Support), Domain 6 (Finance), Domain 7 (Legal)

> This document provides full field-level definitions for every Spine entity table in Domains 5 through 7. Each table lists every field with its type, whether it is required or optional, and a description. Tables marked **(shared)** reuse the canonical schema defined once in the Shared Tables section at the end of this document.

---

## Domain 5: Customer Support

15 tables: Ticket_Master, SLA_Tracker, Knowledge_Article, CSAT_Survey, Agent_Performance, Escalation_Log, Queue_Management, Bug_Report, Feature_Request, Resolution_Log, Support_Metrics, Customer_Feedback, Engagement_Log (shared), Task_Manager (shared), Generated_Insights (shared)

---

### Ticket_Master

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Ticket_ID | UUID | Required | Primary key. Unique identifier for the support ticket. |
| Account | UUID | Required | Foreign key to the Account entity this ticket belongs to. |
| Ticket_Number | VARCHAR(32) | Required | Human-readable ticket number, auto-generated sequentially. |
| Subject | VARCHAR(255) | Required | Short summary or title of the support request. |
| Description | TEXT | Required | Full description of the issue or request as reported by the requester. |
| Status | ENUM | Required | Current lifecycle status. Values: new, open, pending, on_hold, solved, closed. |
| Priority | ENUM | Required | Severity/priority level. Values: low, normal, high, urgent, critical. |
| Type | ENUM | Optional | Classification of the ticket. Values: question, incident, problem, task. |
| Channel | ENUM | Required | Channel through which the ticket was created. Values: email, chat, phone, web, api, social. |
| Requester_Name | VARCHAR(128) | Required | Full name of the person who submitted the ticket. |
| Requester_Email | VARCHAR(255) | Required | Email address of the requester for correspondence. |
| Assigned_Agent | UUID | Optional | Foreign key to the Agent_Performance record of the assigned support agent. |
| Assigned_Group | VARCHAR(128) | Optional | Name of the support team or group the ticket is routed to. |
| Product_Area | VARCHAR(128) | Optional | Product area or module the ticket relates to. |
| Component | VARCHAR(128) | Optional | Specific component or sub-module within the product area. |
| Tags | TEXT[] | Optional | Array of freeform tags for categorization and filtering. |
| SLA_Policy | VARCHAR(128) | Optional | Name of the SLA policy applied to this ticket. |
| First_Response_Due | TIMESTAMP | Optional | Deadline for the first agent response per SLA policy. |
| First_Response_At | TIMESTAMP | Optional | Actual timestamp when the first agent response was sent. |
| Resolution_Due | TIMESTAMP | Optional | Deadline for ticket resolution per SLA policy. |
| Resolved_At | TIMESTAMP | Optional | Actual timestamp when the ticket was marked as resolved. |
| Closed_At | TIMESTAMP | Optional | Actual timestamp when the ticket was moved to closed status. |
| Reply_Count | INTEGER | Optional | Total number of agent replies on this ticket. Defaults to 0. |
| Reopen_Count | INTEGER | Optional | Number of times this ticket has been reopened after being solved. Defaults to 0. |
| Escalated | BOOLEAN | Optional | Whether this ticket has been escalated at any point. Defaults to false. |
| Satisfaction_Rating | INTEGER | Optional | CSAT rating provided by the requester after resolution (1-5 scale). |
| Satisfaction_Comment | TEXT | Optional | Freeform comment accompanying the satisfaction rating. |
| Related_Tickets | UUID[] | Optional | Array of Ticket_IDs for tickets related to or duplicates of this one. |
| External_Ticket_ID | VARCHAR(128) | Optional | Ticket identifier in the external source system (e.g., Zendesk, Freshdesk). |
| Source_System | VARCHAR(64) | Optional | Name of the external system from which this ticket was synced. |
| Created_Date | TIMESTAMP | Required | Timestamp when the ticket was created. |
| Last_Modified | TIMESTAMP | Required | Timestamp of the most recent update to any field on the ticket. |

---

### SLA_Tracker

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| SLA_ID | UUID | Required | Primary key. Unique identifier for this SLA tracking entry. |
| Account | UUID | Required | Foreign key to the Account entity. |
| Ticket_ID | UUID | Required | Foreign key to Ticket_Master. The ticket being tracked. |
| SLA_Policy_Name | VARCHAR(128) | Required | Name of the SLA policy being applied (e.g., Premium, Standard). |
| Metric_Type | ENUM | Required | Which SLA metric is being tracked. Values: first_response, next_reply, resolution. |
| Target_Hours | DECIMAL(8,2) | Required | Target time in hours for meeting this SLA metric. |
| Actual_Hours | DECIMAL(8,2) | Optional | Actual time in hours taken for this metric. Null if not yet met. |
| Breached | BOOLEAN | Required | Whether the SLA target was breached. Defaults to false. |
| Breach_Amount_Hours | DECIMAL(8,2) | Optional | How many hours past the target the breach occurred. Null if not breached. |
| Business_Hours_Only | BOOLEAN | Required | Whether the SLA clock counts only business hours. Defaults to true. |
| Priority_Override | ENUM | Optional | If the ticket priority was overridden for SLA purposes. Values: low, normal, high, urgent, critical. |
| Pause_Duration_Hours | DECIMAL(8,2) | Optional | Total hours the SLA clock was paused (e.g., awaiting customer reply). |
| Agent_ID | UUID | Optional | Foreign key to Agent_Performance. The agent responsible at time of measurement. |
| Escalation_Triggered | BOOLEAN | Optional | Whether an escalation was triggered due to this SLA metric. Defaults to false. |
| Created_Date | TIMESTAMP | Required | Timestamp when SLA tracking began for this metric. |
| Resolved_Date | TIMESTAMP | Optional | Timestamp when this SLA metric was fulfilled. |
| Status | ENUM | Required | Current status of the SLA tracking. Values: active, met, breached, paused, cancelled. |
| Notes | TEXT | Optional | Freeform notes regarding exceptions, overrides, or context. |

---

### Knowledge_Article

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Article_ID | UUID | Required | Primary key. Unique identifier for the knowledge article. |
| Title | VARCHAR(255) | Required | Title of the article displayed in search results and article pages. |
| Body_Content | TEXT | Required | Full article content in rich text or markdown format. |
| Category | VARCHAR(128) | Required | Primary category the article belongs to (e.g., Billing, Technical, Getting Started). |
| Sub_Category | VARCHAR(128) | Optional | Sub-category for finer classification within the primary category. |
| Tags | TEXT[] | Optional | Array of tags for search and filtering. |
| Author | UUID | Required | Foreign key to the user who authored the article. |
| Status | ENUM | Required | Publication status. Values: draft, published, archived, review. |
| Language | VARCHAR(10) | Optional | ISO 639-1 language code of the article. Defaults to "en". |
| View_Count | INTEGER | Optional | Total number of times the article has been viewed. Defaults to 0. |
| Helpful_Count | INTEGER | Optional | Number of users who marked the article as helpful. Defaults to 0. |
| Not_Helpful_Count | INTEGER | Optional | Number of users who marked the article as not helpful. Defaults to 0. |
| Helpfulness_Ratio | DECIMAL(5,2) | Optional | Computed ratio of Helpful_Count to total votes, as a percentage. |
| Linked_Tickets | UUID[] | Optional | Array of Ticket_IDs that reference or were resolved using this article. |
| Last_Used_In_Ticket | TIMESTAMP | Optional | Timestamp when this article was most recently linked to a ticket. |
| Version | INTEGER | Required | Version number of the article, incremented on each edit. Defaults to 1. |
| Published_Date | TIMESTAMP | Optional | Timestamp when the article was first published. |
| Last_Updated | TIMESTAMP | Required | Timestamp of the most recent edit to the article. |
| Review_Due_Date | DATE | Optional | Date by which the article should be reviewed for accuracy. |
| External_Article_ID | VARCHAR(128) | Optional | Identifier from the external knowledge base system (e.g., Zendesk Guide). |

---

### CSAT_Survey

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Survey_ID | UUID | Required | Primary key. Unique identifier for the survey response. |
| Ticket_ID | UUID | Optional | Foreign key to Ticket_Master. The ticket this survey relates to, if applicable. |
| Account | UUID | Required | Foreign key to the Account entity. |
| Agent_ID | UUID | Optional | Foreign key to Agent_Performance. The agent who handled the interaction. |
| Rating | INTEGER | Required | Customer satisfaction rating on a 1-5 scale where 5 is highest. |
| Comment | TEXT | Optional | Freeform comment provided by the customer with their rating. |
| Survey_Type | ENUM | Required | Type of survey. Values: post_ticket, periodic, nps. |
| NPS_Score | INTEGER | Optional | Net Promoter Score (0-10) if survey type is nps. |
| Response_Date | TIMESTAMP | Required | Timestamp when the customer submitted the survey response. |
| Sent_Date | TIMESTAMP | Required | Timestamp when the survey was sent to the customer. |
| Channel | ENUM | Optional | Channel through which the survey was delivered. Values: email, chat, phone, web, api, social. |
| Product_Area | VARCHAR(128) | Optional | Product area the surveyed interaction related to. |
| Resolution_Time_Hours | DECIMAL(8,2) | Optional | Time in hours from ticket creation to resolution for context. |
| First_Contact_Resolution | BOOLEAN | Optional | Whether the ticket was resolved on the first contact. |
| Follow_Up_Required | BOOLEAN | Optional | Whether the survey response requires follow-up action. Defaults to false. |

---

### Agent_Performance

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Agent_ID | UUID | Required | Primary key. Unique identifier for the support agent. |
| Agent_Name | VARCHAR(128) | Required | Full name of the support agent. |
| Email | VARCHAR(255) | Required | Email address of the agent. |
| Team | VARCHAR(128) | Required | Support team or group the agent belongs to. |
| Role | VARCHAR(64) | Required | Agent role within the support organization (e.g., L1 Agent, L2 Specialist, Team Lead). |
| Tickets_Assigned | INTEGER | Required | Total number of tickets assigned to this agent in the period. |
| Tickets_Resolved | INTEGER | Required | Total number of tickets resolved by this agent in the period. |
| Avg_Resolution_Time_Hours | DECIMAL(8,2) | Optional | Average time in hours from ticket assignment to resolution. |
| Avg_First_Response_Time_Hours | DECIMAL(8,2) | Optional | Average time in hours from ticket assignment to first agent response. |
| CSAT_Average | DECIMAL(3,2) | Optional | Average CSAT rating received by this agent (1.00-5.00). |
| SLA_Compliance_Percent | DECIMAL(5,2) | Optional | Percentage of tickets where all SLA targets were met. |
| Reopen_Rate_Percent | DECIMAL(5,2) | Optional | Percentage of resolved tickets that were reopened. |
| First_Contact_Resolution_Rate | DECIMAL(5,2) | Optional | Percentage of tickets resolved on the first customer contact. |
| Escalation_Rate | DECIMAL(5,2) | Optional | Percentage of assigned tickets that required escalation. |
| Tickets_Per_Day_Avg | DECIMAL(6,2) | Optional | Average number of tickets handled per working day. |
| Current_Backlog | INTEGER | Optional | Number of open tickets currently assigned to this agent. |
| Utilization_Percent | DECIMAL(5,2) | Optional | Agent utilization as a percentage of available capacity. |
| Quality_Score | DECIMAL(5,2) | Optional | Composite quality score based on QA reviews (0-100). |
| Period_Start | DATE | Required | Start date of the performance measurement period. |
| Period_End | DATE | Required | End date of the performance measurement period. |

---

### Escalation_Log

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Escalation_ID | UUID | Required | Primary key. Unique identifier for the escalation event. |
| Ticket_ID | UUID | Required | Foreign key to Ticket_Master. The ticket being escalated. |
| Account | UUID | Required | Foreign key to the Account entity. |
| From_Agent | UUID | Optional | Foreign key to Agent_Performance. The agent escalating the ticket. |
| To_Agent | UUID | Optional | Foreign key to Agent_Performance. The agent receiving the escalation. |
| From_Group | VARCHAR(128) | Optional | The support group the ticket was escalated from. |
| To_Group | VARCHAR(128) | Optional | The support group the ticket was escalated to. |
| Escalation_Reason | TEXT | Required | Explanation of why the ticket was escalated. |
| Escalation_Level | ENUM | Required | Target escalation tier. Values: L1, L2, L3, manager, executive. |
| Priority_At_Escalation | ENUM | Required | Ticket priority at the time of escalation. Values: low, normal, high, urgent, critical. |
| Time_Before_Escalation_Hours | DECIMAL(8,2) | Optional | Hours elapsed from ticket creation to escalation. |
| Resolution_After_Escalation_Hours | DECIMAL(8,2) | Optional | Hours from escalation to ticket resolution. Null if unresolved. |
| Outcome | TEXT | Optional | Description of the outcome after escalation. |
| Escalated_At | TIMESTAMP | Required | Timestamp when the escalation occurred. |
| Resolved_At | TIMESTAMP | Optional | Timestamp when the escalated ticket was resolved. |

---

### Queue_Management

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Queue_ID | UUID | Required | Primary key. Unique identifier for the support queue. |
| Queue_Name | VARCHAR(128) | Required | Display name of the queue (e.g., Billing Support, Technical L2). |
| Description | TEXT | Optional | Description of the queue's purpose and scope. |
| Team | VARCHAR(128) | Required | Support team responsible for this queue. |
| Priority_Filter | ENUM[] | Optional | Array of priority levels this queue handles. Values per element: low, normal, high, urgent, critical. |
| Channel_Filter | ENUM[] | Optional | Array of channels this queue receives tickets from. Values per element: email, chat, phone, web, api, social. |
| Auto_Assignment_Enabled | BOOLEAN | Required | Whether tickets are automatically assigned to agents. Defaults to true. |
| Round_Robin | BOOLEAN | Optional | Whether auto-assignment uses round-robin distribution. Defaults to false. |
| Skill_Based_Routing | BOOLEAN | Optional | Whether tickets are routed based on agent skill tags. Defaults to false. |
| Current_Size | INTEGER | Required | Number of tickets currently in this queue. |
| Avg_Wait_Time_Minutes | DECIMAL(8,2) | Optional | Average time in minutes a ticket waits in this queue before assignment. |
| Longest_Wait_Minutes | DECIMAL(8,2) | Optional | Longest current wait time in minutes for any ticket in the queue. |
| Agents_Online | INTEGER | Optional | Number of agents currently online and available for this queue. |
| Capacity_Percent | DECIMAL(5,2) | Optional | Current queue utilization as a percentage of maximum capacity. |
| Last_Updated | TIMESTAMP | Required | Timestamp of the most recent update to queue metrics. |

---

### Bug_Report

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Bug_ID | UUID | Required | Primary key. Unique identifier for the bug report. |
| Ticket_ID | UUID | Optional | Foreign key to Ticket_Master if the bug was reported via a support ticket. |
| Account | UUID | Optional | Foreign key to the Account entity that reported the bug. |
| Title | VARCHAR(255) | Required | Short summary of the bug. |
| Description | TEXT | Required | Detailed description of the bug and its impact. |
| Severity | ENUM | Required | Severity classification. Values: blocker, critical, major, minor, trivial. |
| Component | VARCHAR(128) | Optional | Product component or module where the bug occurs. |
| Steps_To_Reproduce | TEXT | Optional | Step-by-step instructions to reproduce the bug. |
| Expected_Behavior | TEXT | Optional | Description of what should happen under normal conditions. |
| Actual_Behavior | TEXT | Optional | Description of what actually happens when the bug is triggered. |
| Environment | VARCHAR(128) | Optional | Environment where the bug was observed (e.g., production, staging, sandbox). |
| Browser_OS | VARCHAR(128) | Optional | Browser and operating system details of the reporter. |
| Assigned_Developer | UUID | Optional | Foreign key to the developer assigned to fix the bug. |
| Status | ENUM | Required | Current status of the bug. Values: new, confirmed, in_progress, fixed, verified, closed. |
| Fix_Version | VARCHAR(32) | Optional | Product version in which the fix is or will be released. |
| Workaround | TEXT | Optional | Temporary workaround for affected users until the fix is released. |
| Reported_Date | TIMESTAMP | Required | Timestamp when the bug was reported. |
| Resolved_Date | TIMESTAMP | Optional | Timestamp when the bug was fixed and verified. |

---

### Feature_Request

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Request_ID | UUID | Required | Primary key. Unique identifier for the feature request. |
| Account | UUID | Optional | Foreign key to the Account entity submitting the request. |
| Requester_Name | VARCHAR(128) | Required | Full name of the person who submitted the feature request. |
| Title | VARCHAR(255) | Required | Short title summarizing the requested feature. |
| Description | TEXT | Required | Detailed description of the feature being requested. |
| Use_Case | TEXT | Optional | Business use case or user story that the feature would address. |
| Business_Impact | TEXT | Optional | Description of expected business impact if the feature is delivered. |
| Priority | ENUM | Optional | Prioritization category. Values: must_have, should_have, nice_to_have. |
| Status | ENUM | Required | Current status of the request. Values: submitted, under_review, planned, in_progress, shipped, declined. |
| Votes | INTEGER | Optional | Number of customers or internal users who have upvoted this request. Defaults to 0. |
| ARR_Requesting_Accounts | DECIMAL(14,2) | Optional | Total ARR of all accounts requesting this feature, in USD. |
| Product_Area | VARCHAR(128) | Optional | Product area or module the feature would belong to. |
| Target_Release | VARCHAR(32) | Optional | Planned release version or milestone for this feature. |
| Assigned_PM | UUID | Optional | Foreign key to the product manager responsible for evaluation. |
| Submission_Date | TIMESTAMP | Required | Timestamp when the request was submitted. |
| Decision_Date | TIMESTAMP | Optional | Timestamp when a decision (planned, declined) was made. |
| Ship_Date | TIMESTAMP | Optional | Actual date the feature was shipped, if applicable. |
| Decline_Reason | TEXT | Optional | Explanation provided if the feature request was declined. |

---

### Resolution_Log

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Resolution_ID | UUID | Required | Primary key. Unique identifier for the resolution record. |
| Ticket_ID | UUID | Required | Foreign key to Ticket_Master. The ticket that was resolved. |
| Account | UUID | Required | Foreign key to the Account entity. |
| Agent_ID | UUID | Required | Foreign key to Agent_Performance. The agent who resolved the ticket. |
| Resolution_Type | ENUM | Required | How the ticket was resolved. Values: solved, workaround, duplicate, wont_fix, known_issue. |
| Resolution_Notes | TEXT | Optional | Detailed notes on what was done to resolve the ticket. |
| Root_Cause_Category | VARCHAR(128) | Optional | Category of the root cause (e.g., configuration error, product bug, user error). |
| Time_To_Resolution_Hours | DECIMAL(8,2) | Required | Total hours from ticket creation to resolution. |
| First_Contact_Resolution | BOOLEAN | Required | Whether the ticket was resolved during the first customer contact. |
| Customer_Effort_Score | INTEGER | Optional | Customer effort score (1-5) indicating how easy the resolution process was. |
| Knowledge_Article_Used | UUID | Optional | Foreign key to Knowledge_Article if an existing article was used in resolution. |
| Knowledge_Article_Created | UUID | Optional | Foreign key to Knowledge_Article if a new article was created from this resolution. |
| Resolved_At | TIMESTAMP | Required | Timestamp when the resolution was recorded. |
| Verified_By_Customer | BOOLEAN | Optional | Whether the customer confirmed the resolution was satisfactory. Defaults to false. |

---

### Support_Metrics

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Metric_ID | UUID | Required | Primary key. Unique identifier for the metrics snapshot. |
| Account | UUID | Optional | Foreign key to the Account entity. Null for org-wide metrics. |
| Period | VARCHAR(32) | Required | The period this metrics record covers (e.g., "2026-03", "2026-Q1"). |
| Period_Type | ENUM | Required | Granularity of the period. Values: daily, weekly, monthly, quarterly. |
| Total_Tickets | INTEGER | Required | Total number of tickets created during the period. |
| Open_Tickets | INTEGER | Required | Number of tickets still open at the end of the period. |
| Avg_Resolution_Hours | DECIMAL(8,2) | Optional | Average hours from creation to resolution across all resolved tickets. |
| Avg_First_Response_Hours | DECIMAL(8,2) | Optional | Average hours from creation to first agent response. |
| SLA_Compliance_Percent | DECIMAL(5,2) | Optional | Percentage of tickets where all SLA targets were met. |
| CSAT_Score | DECIMAL(3,2) | Optional | Average CSAT score for the period (1.00-5.00). |
| NPS_Score | INTEGER | Optional | Net Promoter Score for the period (-100 to 100). |
| First_Contact_Resolution_Percent | DECIMAL(5,2) | Optional | Percentage of tickets resolved on first contact. |
| Reopen_Rate | DECIMAL(5,2) | Optional | Percentage of resolved tickets that were reopened. |
| Escalation_Rate | DECIMAL(5,2) | Optional | Percentage of tickets that required escalation. |
| Backlog_Size | INTEGER | Optional | Total number of open unresolved tickets at period end. |
| Ticket_Volume_Trend | DECIMAL(5,2) | Optional | Percentage change in ticket volume compared to the previous period. |
| Top_Category | VARCHAR(128) | Optional | Most frequent ticket category during the period. |
| Health_Status | ENUM | Optional | Computed health indicator. Values: healthy, attention, at_risk, critical. |

---

### Customer_Feedback

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Feedback_ID | UUID | Required | Primary key. Unique identifier for the feedback entry. |
| Account | UUID | Optional | Foreign key to the Account entity, if identifiable. |
| Contact_Name | VARCHAR(128) | Optional | Full name of the person providing feedback. |
| Contact_Email | VARCHAR(255) | Optional | Email address of the person providing feedback. |
| Feedback_Type | ENUM | Required | Classification of the feedback. Values: praise, complaint, suggestion, question. |
| Channel | ENUM | Optional | Channel through which feedback was received. Values: email, chat, phone, web, api, social. |
| Subject | VARCHAR(255) | Optional | Brief subject line summarizing the feedback. |
| Content | TEXT | Required | Full text of the feedback provided by the customer. |
| Sentiment | ENUM | Optional | AI-derived or manually tagged sentiment. Values: positive, neutral, negative. |
| Urgency | ENUM | Optional | Urgency level of the feedback. Values: low, medium, high, critical. |
| Assigned_To | UUID | Optional | Foreign key to the user responsible for following up on the feedback. |
| Status | ENUM | Required | Processing status. Values: new, acknowledged, in_progress, resolved. |
| Received_Date | TIMESTAMP | Required | Timestamp when the feedback was received. |
| Resolved_Date | TIMESTAMP | Optional | Timestamp when the feedback was addressed or closed. |

---

### Engagement_Log (shared)

See [Shared Tables -- Engagement_Log](#engagement_log) below.

### Task_Manager (shared)

See [Shared Tables -- Task_Manager](#task_manager) below.

### Generated_Insights (shared)

See [Shared Tables -- Generated_Insights](#generated_insights) below.

---

## Domain 6: Finance

15 tables: Invoice_Master, Payment_Ledger, Subscription_Billing, Revenue_Recognition, Expense_Tracker, Budget_Master, Financial_Forecast, Tax_Record, Vendor_Payment, Account_Receivable, Account_Payable, Financial_Metrics, Audit_Trail, Task_Manager (shared), Generated_Insights (shared)

---

### Invoice_Master

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Invoice_ID | UUID | Required | Primary key. Unique identifier for the invoice. |
| Account | UUID | Required | Foreign key to the Account entity being billed. |
| Invoice_Number | VARCHAR(64) | Required | Human-readable invoice number, unique per tenant. |
| Invoice_Date | DATE | Required | Date the invoice was issued. |
| Due_Date | DATE | Required | Date by which payment is due. |
| Status | ENUM | Required | Current invoice status. Values: draft, sent, paid, overdue, void, disputed. |
| Currency | VARCHAR(3) | Required | ISO 4217 currency code (e.g., USD, EUR, INR). |
| Subtotal | DECIMAL(14,2) | Required | Invoice total before tax and discounts. |
| Tax_Amount | DECIMAL(14,2) | Optional | Total tax amount applied to the invoice. |
| Tax_Rate_Percent | DECIMAL(5,2) | Optional | Tax rate percentage applied. |
| Discount_Amount | DECIMAL(14,2) | Optional | Total discount amount applied to the invoice. |
| Discount_Percent | DECIMAL(5,2) | Optional | Discount percentage applied, if any. |
| Total_Amount | DECIMAL(14,2) | Required | Final invoice amount after tax and discounts. |
| Amount_Paid | DECIMAL(14,2) | Optional | Total amount paid against this invoice so far. Defaults to 0. |
| Amount_Due | DECIMAL(14,2) | Required | Remaining balance owed on the invoice. |
| Payment_Terms | ENUM | Required | Payment terms. Values: net_15, net_30, net_45, net_60, net_90. |
| Line_Items_Count | INTEGER | Optional | Number of line items on the invoice. |
| Billing_Period_Start | DATE | Optional | Start date of the billing period covered by this invoice. |
| Billing_Period_End | DATE | Optional | End date of the billing period covered by this invoice. |
| Subscription_ID | UUID | Optional | Foreign key to Subscription_Billing if this invoice is for a subscription. |
| PO_Number | VARCHAR(64) | Optional | Customer purchase order number for reference. |
| Billing_Contact_Name | VARCHAR(128) | Optional | Name of the billing contact at the customer organization. |
| Billing_Contact_Email | VARCHAR(255) | Optional | Email address of the billing contact. |
| Billing_Address | TEXT | Optional | Full billing address for the invoice. |
| Payment_Method | VARCHAR(64) | Optional | Payment method on file (e.g., credit_card, ach, wire). |
| Issued_By | UUID | Optional | Foreign key to the user who created or issued the invoice. |
| External_Invoice_ID | VARCHAR(128) | Optional | Invoice identifier in the external billing system (e.g., Stripe, QuickBooks). |
| Source_System | VARCHAR(64) | Optional | Name of the external system from which this invoice was synced. |
| Created_Date | TIMESTAMP | Required | Timestamp when the invoice record was created. |
| Last_Modified | TIMESTAMP | Required | Timestamp of the most recent update to the invoice. |

---

### Payment_Ledger

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Payment_ID | UUID | Required | Primary key. Unique identifier for the payment record. |
| Invoice_ID | UUID | Required | Foreign key to Invoice_Master. The invoice this payment applies to. |
| Account | UUID | Required | Foreign key to the Account entity. |
| Payment_Date | TIMESTAMP | Required | Date and time the payment was processed. |
| Amount | DECIMAL(14,2) | Required | Gross payment amount received. |
| Currency | VARCHAR(3) | Required | ISO 4217 currency code of the payment. |
| Payment_Method | ENUM | Required | Method of payment. Values: credit_card, ach, wire, check, paypal. |
| Transaction_ID | VARCHAR(128) | Optional | Transaction identifier from the payment gateway. |
| Status | ENUM | Required | Current payment status. Values: pending, completed, failed, refunded. |
| Failure_Reason | TEXT | Optional | Reason for payment failure, if status is failed. |
| Processing_Fee | DECIMAL(10,2) | Optional | Fee charged by the payment processor. |
| Net_Amount | DECIMAL(14,2) | Optional | Amount after deducting processing fees. |
| Gateway | VARCHAR(64) | Optional | Payment gateway used (e.g., Stripe, Braintree, Adyen). |
| Card_Last_Four | VARCHAR(4) | Optional | Last four digits of the card used, if payment method is credit_card. |
| Bank_Name | VARCHAR(128) | Optional | Name of the bank for ACH or wire payments. |
| Reconciled | BOOLEAN | Optional | Whether this payment has been reconciled with the bank statement. Defaults to false. |
| Reconciled_Date | TIMESTAMP | Optional | Date when the payment was reconciled. |
| GL_Account | VARCHAR(32) | Optional | General ledger account code for the payment. |
| Notes | TEXT | Optional | Freeform notes about the payment. |
| External_Payment_ID | VARCHAR(128) | Optional | Payment identifier in the external system. |

---

### Subscription_Billing

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Subscription_ID | UUID | Required | Primary key. Unique identifier for the subscription. |
| Account | UUID | Required | Foreign key to the Account entity. |
| Plan_Name | VARCHAR(128) | Required | Name of the subscription plan (e.g., Starter, Professional, Enterprise). |
| Plan_Tier | VARCHAR(64) | Optional | Tier within the plan, if plans have sub-tiers. |
| Status | ENUM | Required | Current subscription status. Values: trial, active, past_due, cancelled, expired. |
| Billing_Cycle | ENUM | Required | How often the subscription is billed. Values: monthly, quarterly, annual. |
| Start_Date | DATE | Required | Date the subscription originally started. |
| Current_Period_Start | DATE | Required | Start date of the current billing period. |
| Current_Period_End | DATE | Required | End date of the current billing period. |
| Next_Billing_Date | DATE | Optional | Date when the next invoice will be generated. |
| MRR | DECIMAL(14,2) | Required | Monthly recurring revenue for this subscription. |
| ARR | DECIMAL(14,2) | Optional | Annualized recurring revenue (MRR x 12). |
| Quantity | INTEGER | Optional | Number of seats or units included in the subscription. Defaults to 1. |
| Unit_Price | DECIMAL(10,2) | Optional | Price per unit or seat per billing cycle. |
| Currency | VARCHAR(3) | Required | ISO 4217 currency code for the subscription. |
| Auto_Renew | BOOLEAN | Required | Whether the subscription auto-renews at period end. Defaults to true. |
| Cancel_At_Period_End | BOOLEAN | Optional | Whether the subscription will cancel at the end of the current period. Defaults to false. |
| Cancelled_Date | DATE | Optional | Date the subscription was cancelled, if applicable. |
| Cancellation_Reason | TEXT | Optional | Reason provided for cancellation. |
| Trial_End_Date | DATE | Optional | Date the trial period ends, if status is trial. |
| Discount_Code | VARCHAR(64) | Optional | Promotional or discount code applied to the subscription. |
| External_Subscription_ID | VARCHAR(128) | Optional | Subscription identifier in the external billing system (e.g., Stripe sub_xxx). |

---

### Revenue_Recognition

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Recognition_ID | UUID | Required | Primary key. Unique identifier for the revenue recognition entry. |
| Invoice_ID | UUID | Required | Foreign key to Invoice_Master. The invoice whose revenue is being recognized. |
| Account | UUID | Required | Foreign key to the Account entity. |
| Revenue_Type | ENUM | Required | Type of revenue. Values: subscription, services, usage, one_time. |
| Recognition_Method | ENUM | Required | Method used for recognition. Values: rateable, milestone, delivered. |
| Total_Contract_Value | DECIMAL(14,2) | Required | Total value of the contract for this revenue stream. |
| Recognized_Amount | DECIMAL(14,2) | Required | Amount of revenue recognized to date. |
| Deferred_Amount | DECIMAL(14,2) | Required | Amount of revenue not yet recognized (deferred). |
| Recognition_Start_Date | DATE | Required | Date from which revenue recognition begins. |
| Recognition_End_Date | DATE | Required | Date at which revenue recognition is complete. |
| Period | VARCHAR(32) | Required | Accounting period for this recognition entry (e.g., "2026-03"). |
| ASC606_Category | VARCHAR(64) | Optional | ASC 606 revenue category for compliance reporting. |
| Performance_Obligation | VARCHAR(255) | Optional | Description of the performance obligation being satisfied. |
| Standalone_Selling_Price | DECIMAL(14,2) | Optional | Standalone selling price used for allocation in multi-element arrangements. |
| Allocation_Percent | DECIMAL(5,2) | Optional | Percentage of total contract value allocated to this performance obligation. |
| GL_Account | VARCHAR(32) | Optional | General ledger account for booking the recognized revenue. |
| Status | ENUM | Required | Recognition status. Values: pending, recognized, adjusted. |
| Notes | TEXT | Optional | Notes or explanations for adjustments or special treatment. |

---

### Expense_Tracker

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Expense_ID | UUID | Required | Primary key. Unique identifier for the expense record. |
| Department | VARCHAR(128) | Required | Department that incurred the expense. |
| Category | ENUM | Required | Expense category. Values: software, hardware, travel, marketing, personnel, consulting, infrastructure. |
| Description | TEXT | Required | Description of the expense. |
| Vendor | VARCHAR(128) | Optional | Name of the vendor or supplier. |
| Amount | DECIMAL(14,2) | Required | Expense amount. |
| Currency | VARCHAR(3) | Required | ISO 4217 currency code. |
| Expense_Date | DATE | Required | Date the expense was incurred. |
| Approval_Status | ENUM | Required | Approval workflow status. Values: pending, approved, rejected, reimbursed. |
| Approved_By | UUID | Optional | Foreign key to the user who approved the expense. |
| Budget_Line_Item | VARCHAR(128) | Optional | Budget line item this expense should be charged against. |
| PO_Number | VARCHAR(64) | Optional | Purchase order number, if applicable. |
| Receipt_URL | VARCHAR(512) | Optional | URL to the uploaded receipt or supporting document in R2 storage. |
| Recurring | BOOLEAN | Optional | Whether this is a recurring expense. Defaults to false. |
| Frequency | VARCHAR(32) | Optional | Recurrence frequency if recurring (e.g., monthly, quarterly, annual). |
| GL_Account | VARCHAR(32) | Optional | General ledger account code. |
| Cost_Center | VARCHAR(64) | Optional | Cost center code for departmental accounting. |
| Submitted_By | UUID | Required | Foreign key to the user who submitted the expense. |

---

### Budget_Master

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Budget_ID | UUID | Required | Primary key. Unique identifier for the budget record. |
| Department | VARCHAR(128) | Required | Department the budget is allocated to. |
| Fiscal_Year | INTEGER | Required | Fiscal year the budget applies to (e.g., 2026). |
| Fiscal_Quarter | VARCHAR(2) | Optional | Fiscal quarter if the budget is quarterly (e.g., Q1, Q2, Q3, Q4). |
| Category | VARCHAR(128) | Required | Budget category (e.g., personnel, software, marketing, infrastructure). |
| Budget_Name | VARCHAR(255) | Required | Descriptive name for the budget line item. |
| Allocated_Amount | DECIMAL(14,2) | Required | Total amount allocated for this budget line. |
| Committed_Amount | DECIMAL(14,2) | Optional | Amount committed via purchase orders or contracts. Defaults to 0. |
| Spent_Amount | DECIMAL(14,2) | Optional | Amount actually spent to date. Defaults to 0. |
| Remaining_Amount | DECIMAL(14,2) | Optional | Computed remaining balance (Allocated - Spent). |
| Utilization_Percent | DECIMAL(5,2) | Optional | Percentage of budget used (Spent / Allocated x 100). |
| Currency | VARCHAR(3) | Required | ISO 4217 currency code. |
| Status | ENUM | Required | Budget status. Values: draft, approved, active, closed. |
| Owner | UUID | Required | Foreign key to the user responsible for managing this budget. |
| Approved_By | UUID | Optional | Foreign key to the user who approved the budget. |
| Approval_Date | DATE | Optional | Date the budget was approved. |
| Variance_Percent | DECIMAL(5,2) | Optional | Percentage variance from the original allocation. |
| Notes | TEXT | Optional | Additional notes or context for the budget item. |

---

### Financial_Forecast

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Forecast_ID | UUID | Required | Primary key. Unique identifier for the forecast record. |
| Forecast_Name | VARCHAR(255) | Required | Descriptive name for the forecast (e.g., "Q2 2026 Revenue Forecast"). |
| Fiscal_Year | INTEGER | Required | Fiscal year the forecast covers. |
| Fiscal_Quarter | VARCHAR(2) | Optional | Fiscal quarter if the forecast is quarterly. |
| Period_Type | ENUM | Required | Granularity of the forecast. Values: monthly, quarterly, annual. |
| Revenue_Forecast | DECIMAL(14,2) | Required | Projected total revenue for the period. |
| Expense_Forecast | DECIMAL(14,2) | Required | Projected total expenses for the period. |
| Net_Income_Forecast | DECIMAL(14,2) | Optional | Projected net income (Revenue - Expenses). |
| Cash_Flow_Forecast | DECIMAL(14,2) | Optional | Projected cash flow for the period. |
| Confidence_Level | ENUM | Optional | Confidence in the forecast accuracy. Values: high, medium, low. |
| Model_Type | ENUM | Optional | Forecasting methodology used. Values: bottoms_up, top_down, blended. |
| Assumptions | TEXT | Optional | Key assumptions underlying the forecast. |
| Scenario | ENUM | Required | Forecast scenario. Values: base, optimistic, pessimistic. |
| Created_By | UUID | Required | Foreign key to the user who created the forecast. |
| Created_Date | TIMESTAMP | Required | Timestamp when the forecast was created. |
| Last_Updated | TIMESTAMP | Required | Timestamp of the most recent update to the forecast. |
| Variance_To_Actual_Percent | DECIMAL(5,2) | Optional | Percentage variance between forecast and actual results, once actuals are available. |
| Status | ENUM | Required | Forecast status. Values: draft, active, superseded, archived. |

---

### Tax_Record

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Tax_ID | UUID | Required | Primary key. Unique identifier for the tax record. |
| Invoice_ID | UUID | Optional | Foreign key to Invoice_Master if the tax is associated with a specific invoice. |
| Account | UUID | Optional | Foreign key to the Account entity, if applicable. |
| Tax_Type | ENUM | Required | Type of tax. Values: sales_tax, vat, gst, withholding. |
| Jurisdiction | VARCHAR(128) | Required | Tax jurisdiction (e.g., country, state, province). |
| Tax_Rate_Percent | DECIMAL(5,2) | Required | Applicable tax rate as a percentage. |
| Taxable_Amount | DECIMAL(14,2) | Required | Amount subject to taxation. |
| Tax_Amount | DECIMAL(14,2) | Required | Calculated tax amount. |
| Currency | VARCHAR(3) | Required | ISO 4217 currency code. |
| Filing_Period | VARCHAR(32) | Required | Tax filing period (e.g., "2026-Q1", "2026-03"). |
| Filing_Status | ENUM | Required | Status of the tax filing. Values: pending, filed, paid. |
| Due_Date | DATE | Required | Deadline for filing or paying the tax. |
| Paid_Date | DATE | Optional | Date the tax was actually paid. |
| Tax_Authority | VARCHAR(128) | Required | Name of the tax authority or agency. |
| Reference_Number | VARCHAR(64) | Optional | Filing reference or confirmation number from the tax authority. |
| Notes | TEXT | Optional | Additional notes or context regarding the tax record. |

---

### Vendor_Payment

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Payment_ID | UUID | Required | Primary key. Unique identifier for the vendor payment. |
| Vendor_Name | VARCHAR(128) | Required | Name of the vendor being paid. |
| Vendor_ID | UUID | Optional | Foreign key to a vendor record, if a vendor master list exists. |
| Invoice_Number | VARCHAR(64) | Required | Vendor invoice number being paid. |
| Amount | DECIMAL(14,2) | Required | Payment amount. |
| Currency | VARCHAR(3) | Required | ISO 4217 currency code. |
| Payment_Date | DATE | Optional | Date the payment was or will be made. |
| Due_Date | DATE | Required | Date by which the vendor invoice is due. |
| Status | ENUM | Required | Payment status. Values: scheduled, pending, completed, failed. |
| Payment_Method | VARCHAR(64) | Optional | Method of payment (e.g., ach, wire, check, credit_card). |
| Category | VARCHAR(128) | Optional | Expense category for the vendor payment. |
| Department | VARCHAR(128) | Optional | Department responsible for this vendor payment. |
| Approval_Status | ENUM | Optional | Approval status. Values: pending, approved, rejected. |
| Approved_By | UUID | Optional | Foreign key to the user who approved the payment. |
| GL_Account | VARCHAR(32) | Optional | General ledger account code. |
| PO_Number | VARCHAR(64) | Optional | Purchase order number associated with the payment. |
| Recurring | BOOLEAN | Optional | Whether this is a recurring vendor payment. Defaults to false. |
| Notes | TEXT | Optional | Additional notes about the payment. |

---

### Account_Receivable

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| AR_ID | UUID | Required | Primary key. Unique identifier for the accounts receivable entry. |
| Account | UUID | Required | Foreign key to the Account entity. |
| Invoice_ID | UUID | Required | Foreign key to Invoice_Master. |
| Amount_Due | DECIMAL(14,2) | Required | Original amount due on the invoice. |
| Amount_Received | DECIMAL(14,2) | Optional | Total amount received against this receivable. Defaults to 0. |
| Balance | DECIMAL(14,2) | Required | Outstanding balance (Amount_Due - Amount_Received). |
| Currency | VARCHAR(3) | Required | ISO 4217 currency code. |
| Due_Date | DATE | Required | Date by which payment is due. |
| Days_Outstanding | INTEGER | Optional | Number of days the receivable has been outstanding past the due date. |
| Aging_Bucket | ENUM | Required | Aging classification. Values: current, 30_days, 60_days, 90_days, 120_plus. |
| Status | ENUM | Required | Collection status. Values: open, partial, paid, written_off. |
| Collection_Status | ENUM | Optional | Active collection status. Values: not_started, in_progress, escalated, sent_to_collections. |
| Last_Contact_Date | DATE | Optional | Date of the most recent collection contact with the customer. |
| Collector_Assigned | UUID | Optional | Foreign key to the user assigned to collect on this receivable. |
| Payment_Plan | TEXT | Optional | Details of any payment plan agreed with the customer. |
| Notes | TEXT | Optional | Additional notes about the receivable or collection efforts. |

---

### Account_Payable

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| AP_ID | UUID | Required | Primary key. Unique identifier for the accounts payable entry. |
| Vendor_Name | VARCHAR(128) | Required | Name of the vendor owed. |
| Vendor_ID | UUID | Optional | Foreign key to a vendor master record, if applicable. |
| Invoice_Number | VARCHAR(64) | Required | Vendor invoice number. |
| Amount | DECIMAL(14,2) | Required | Total amount owed to the vendor. |
| Currency | VARCHAR(3) | Required | ISO 4217 currency code. |
| Invoice_Date | DATE | Required | Date the vendor invoice was received. |
| Due_Date | DATE | Required | Date by which payment is due to the vendor. |
| Status | ENUM | Required | Payment status. Values: pending, approved, scheduled, paid. |
| Payment_Priority | ENUM | Optional | Priority for payment scheduling. Values: low, normal, high, critical. |
| Discount_Available | DECIMAL(14,2) | Optional | Early payment discount amount available. |
| Discount_Deadline | DATE | Optional | Deadline to pay in order to receive the early payment discount. |
| GL_Account | VARCHAR(32) | Optional | General ledger account code. |
| Approved_By | UUID | Optional | Foreign key to the user who approved the payable for payment. |
| Scheduled_Payment_Date | DATE | Optional | Date the payment is scheduled to be processed. |
| Notes | TEXT | Optional | Additional notes about the payable. |

---

### Financial_Metrics

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Metric_ID | UUID | Required | Primary key. Unique identifier for the financial metrics snapshot. |
| Period | VARCHAR(32) | Required | Period this snapshot covers (e.g., "2026-03", "2026-Q1"). |
| Period_Type | ENUM | Required | Granularity of the period. Values: monthly, quarterly, annual. |
| Total_Revenue | DECIMAL(14,2) | Required | Total revenue for the period. |
| MRR | DECIMAL(14,2) | Optional | Monthly recurring revenue at period end. |
| ARR | DECIMAL(14,2) | Optional | Annual recurring revenue at period end. |
| Net_Revenue_Retention | DECIMAL(5,2) | Optional | Net revenue retention rate as a percentage. |
| Gross_Revenue_Retention | DECIMAL(5,2) | Optional | Gross revenue retention rate as a percentage. |
| Gross_Margin_Percent | DECIMAL(5,2) | Optional | Gross margin as a percentage of revenue. |
| Operating_Margin_Percent | DECIMAL(5,2) | Optional | Operating margin as a percentage of revenue. |
| Cash_Runway_Months | DECIMAL(6,1) | Optional | Number of months of cash remaining at current burn rate. |
| Burn_Rate | DECIMAL(14,2) | Optional | Monthly cash burn rate. |
| CAC | DECIMAL(10,2) | Optional | Customer acquisition cost. |
| LTV | DECIMAL(14,2) | Optional | Customer lifetime value. |
| LTV_CAC_Ratio | DECIMAL(6,2) | Optional | Ratio of LTV to CAC. |
| DSO_Days | DECIMAL(6,1) | Optional | Days sales outstanding, measuring average collection period. |
| Quick_Ratio | DECIMAL(6,2) | Optional | SaaS quick ratio (new MRR + expansion MRR) / (churned MRR + contraction MRR). |
| Health_Status | ENUM | Optional | Computed financial health indicator. Values: healthy, attention, at_risk, critical. |

---

### Audit_Trail

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Audit_ID | UUID | Required | Primary key. Unique identifier for the audit trail entry. |
| Entity_Type | VARCHAR(64) | Required | Type of entity that was modified (e.g., Invoice, Payment, Subscription). |
| Entity_ID | UUID | Required | Foreign key to the specific entity record that was modified. |
| Action | ENUM | Required | Action performed. Values: create, update, delete, approve, reject. |
| Field_Changed | VARCHAR(128) | Optional | Name of the specific field that was changed, if action is update. |
| Old_Value | TEXT | Optional | Previous value of the field before the change. |
| New_Value | TEXT | Optional | New value of the field after the change. |
| Changed_By | UUID | Required | Foreign key to the user who performed the action. |
| Changed_At | TIMESTAMP | Required | Timestamp when the action was performed. |
| IP_Address | VARCHAR(45) | Optional | IP address from which the change was made (supports IPv6). |
| Reason | TEXT | Optional | Reason or justification provided for the change. |
| Approval_Required | BOOLEAN | Optional | Whether this change required approval via Govern gate. Defaults to false. |
| Approval_Status | ENUM | Optional | Approval status if approval was required. Values: pending, approved, rejected. |
| Correlation_ID | UUID | Optional | Correlation ID linking related audit events within a single transaction. |

---

### Task_Manager (shared)

See [Shared Tables -- Task_Manager](#task_manager) below.

### Generated_Insights (shared)

See [Shared Tables -- Generated_Insights](#generated_insights) below.

---

## Domain 7: Legal

14 tables: Contract_Master, Compliance_Check, Legal_Entity, NDA_Tracker, IP_Asset, Litigation_Log, Regulatory_Filing, Policy_Register, Amendment_Log, Approval_Workflow, Legal_Risk_Assessment, Legal_Metrics, Task_Manager (shared), Generated_Insights (shared)

---

### Contract_Master

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Contract_ID | UUID | Required | Primary key. Unique identifier for the contract. |
| Account | UUID | Required | Foreign key to the Account entity the contract is with. |
| Contract_Name | VARCHAR(255) | Required | Descriptive name of the contract. |
| Contract_Type | ENUM | Required | Type of contract. Values: subscription, services, nda, partnership, vendor, employment. |
| Status | ENUM | Required | Current contract status. Values: draft, in_review, pending_signature, active, expired, terminated. |
| Version | INTEGER | Required | Version number of the contract document. Defaults to 1. |
| Effective_Date | DATE | Required | Date the contract becomes legally effective. |
| Expiration_Date | DATE | Optional | Date the contract expires. Null for indefinite contracts. |
| Auto_Renew | BOOLEAN | Optional | Whether the contract auto-renews upon expiration. Defaults to false. |
| Renewal_Notice_Days | INTEGER | Optional | Number of days before expiration that notice of non-renewal must be given. |
| Total_Value | DECIMAL(14,2) | Optional | Total monetary value of the contract over its full term. |
| Currency | VARCHAR(3) | Optional | ISO 4217 currency code for the contract value. |
| Payment_Terms | VARCHAR(64) | Optional | Payment terms specified in the contract (e.g., net_30, upon_delivery). |
| Governing_Law | VARCHAR(128) | Optional | Jurisdiction whose laws govern the contract. |
| Jurisdiction | VARCHAR(128) | Optional | Jurisdiction for dispute resolution. |
| Signatory_Customer | VARCHAR(255) | Optional | Name and title of the customer signatory. |
| Signatory_Internal | VARCHAR(255) | Optional | Name and title of the internal (company) signatory. |
| Signed_Date | DATE | Optional | Date the contract was fully executed by all parties. |
| Document_URL | VARCHAR(512) | Optional | URL to the signed contract document in R2 storage. |
| Parent_Contract_ID | UUID | Optional | Foreign key to a parent contract if this is a sub-agreement or SOW. |
| Amendment_Count | INTEGER | Optional | Number of amendments made to this contract. Defaults to 0. |
| SLA_Terms | TEXT | Optional | Summary of service level agreement terms within the contract. |
| Termination_Clause | TEXT | Optional | Summary of termination provisions and conditions. |
| Liability_Cap | DECIMAL(14,2) | Optional | Maximum liability amount specified in the contract. |
| Indemnification | TEXT | Optional | Summary of indemnification terms and obligations. |
| Data_Processing_Agreement | BOOLEAN | Optional | Whether a DPA is included or referenced. Defaults to false. |
| Confidentiality_Period_Years | INTEGER | Optional | Number of years confidentiality obligations survive after termination. |
| Owner | UUID | Required | Foreign key to the user responsible for managing this contract. |
| Tags | TEXT[] | Optional | Array of tags for categorization and search. |
| Created_Date | TIMESTAMP | Required | Timestamp when the contract record was created. |
| Last_Modified | TIMESTAMP | Required | Timestamp of the most recent update to the contract record. |

---

### Compliance_Check

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Check_ID | UUID | Required | Primary key. Unique identifier for the compliance check. |
| Framework | ENUM | Required | Compliance framework being assessed. Values: SOC2, GDPR, HIPAA, ISO27001, PCI_DSS, CCPA. |
| Requirement_ID | VARCHAR(32) | Required | Identifier of the specific requirement within the framework (e.g., CC6.1, Art.17). |
| Requirement_Name | VARCHAR(255) | Required | Human-readable name of the requirement. |
| Description | TEXT | Optional | Detailed description of what the requirement entails. |
| Status | ENUM | Required | Compliance status. Values: compliant, non_compliant, partial, not_applicable. |
| Evidence_URL | VARCHAR(512) | Optional | URL to evidence documentation supporting the compliance status. |
| Last_Assessed_Date | DATE | Required | Date the compliance check was most recently assessed. |
| Next_Assessment_Due | DATE | Optional | Date by which the next assessment should be completed. |
| Assessor | UUID | Optional | Foreign key to the user who performed the assessment. |
| Risk_If_Non_Compliant | TEXT | Optional | Description of risks if the organization is non-compliant with this requirement. |
| Remediation_Plan | TEXT | Optional | Plan to achieve or restore compliance, if currently non-compliant. |
| Remediation_Owner | UUID | Optional | Foreign key to the user responsible for remediation. |
| Remediation_Due_Date | DATE | Optional | Deadline for completing the remediation plan. |
| Control_Type | ENUM | Optional | Type of control. Values: preventive, detective, corrective. |
| Frequency | VARCHAR(32) | Optional | How often this check should be performed (e.g., monthly, quarterly, annual). |
| Department | VARCHAR(128) | Optional | Department responsible for this compliance area. |
| Notes | TEXT | Optional | Additional notes or context about the compliance check. |

---

### Legal_Entity

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Entity_ID | UUID | Required | Primary key. Unique identifier for the legal entity. |
| Legal_Name | VARCHAR(255) | Required | Full legal name of the entity as registered. |
| Entity_Type | ENUM | Required | Type of legal entity. Values: corporation, llc, llp, partnership, sole_proprietor. |
| Jurisdiction | VARCHAR(128) | Required | Jurisdiction where the entity is registered. |
| Registration_Number | VARCHAR(64) | Optional | Official registration or incorporation number. |
| Tax_ID | VARCHAR(64) | Optional | Tax identification number (EIN, GSTIN, VAT number, etc.). |
| Registered_Address | TEXT | Required | Official registered address of the entity. |
| Parent_Entity_ID | UUID | Optional | Foreign key to the parent Legal_Entity for subsidiary relationships. |
| Status | ENUM | Required | Current status of the entity. Values: active, dormant, dissolved. |
| Formation_Date | DATE | Optional | Date the entity was formed or incorporated. |
| Fiscal_Year_End | VARCHAR(5) | Optional | Month and day the fiscal year ends (e.g., "12-31", "03-31"). |
| Registered_Agent | VARCHAR(255) | Optional | Name and address of the registered agent for service of process. |
| Directors | TEXT | Optional | Comma-separated list of directors or managing members. |
| Annual_Filing_Due | DATE | Optional | Next due date for annual corporate filings. |
| Last_Filing_Date | DATE | Optional | Date of the most recent annual filing. |
| Notes | TEXT | Optional | Additional notes about the legal entity. |

---

### NDA_Tracker

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| NDA_ID | UUID | Required | Primary key. Unique identifier for the NDA. |
| Counterparty | VARCHAR(255) | Required | Name of the other party to the NDA. |
| NDA_Type | ENUM | Required | Type of NDA. Values: mutual, one_way_inbound, one_way_outbound. |
| Status | ENUM | Required | Current NDA status. Values: draft, active, expired, terminated. |
| Effective_Date | DATE | Required | Date the NDA becomes effective. |
| Expiration_Date | DATE | Optional | Date the NDA expires. Null if indefinite until termination. |
| Duration_Years | INTEGER | Optional | Duration of the NDA in years from the effective date. |
| Scope | TEXT | Optional | Description of the scope of confidential information covered. |
| Permitted_Disclosures | TEXT | Optional | Circumstances under which disclosure is permitted. |
| Exclusions | TEXT | Optional | Categories of information excluded from confidentiality obligations. |
| Signatory_Customer | VARCHAR(255) | Optional | Name and title of the counterparty signatory. |
| Signatory_Internal | VARCHAR(255) | Optional | Name and title of the internal signatory. |
| Document_URL | VARCHAR(512) | Optional | URL to the signed NDA document in R2 storage. |
| Linked_Contract_ID | UUID | Optional | Foreign key to Contract_Master if the NDA is associated with a broader contract. |
| Owner | UUID | Required | Foreign key to the user managing this NDA. |
| Notes | TEXT | Optional | Additional context or notes about the NDA. |

---

### IP_Asset

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| IP_ID | UUID | Required | Primary key. Unique identifier for the intellectual property asset. |
| Asset_Name | VARCHAR(255) | Required | Name of the IP asset. |
| IP_Type | ENUM | Required | Type of intellectual property. Values: patent, trademark, copyright, trade_secret, domain. |
| Registration_Number | VARCHAR(64) | Optional | Official registration or application number. |
| Jurisdiction | VARCHAR(128) | Optional | Jurisdiction where the IP is registered or filed. |
| Status | ENUM | Required | Current status of the IP asset. Values: pending, registered, active, expired, abandoned. |
| Filing_Date | DATE | Optional | Date the application or registration was filed. |
| Registration_Date | DATE | Optional | Date the IP was officially registered or granted. |
| Expiration_Date | DATE | Optional | Date the IP registration expires. |
| Renewal_Due | DATE | Optional | Next renewal deadline to maintain the registration. |
| Owner_Entity | UUID | Optional | Foreign key to Legal_Entity that owns the IP. |
| Inventor_Author | VARCHAR(255) | Optional | Name of the inventor (patents) or author (copyrights). |
| Description | TEXT | Optional | Description of the IP asset and what it covers. |
| Valuation_USD | DECIMAL(14,2) | Optional | Estimated monetary value of the IP asset in USD. |
| Licensing_Status | VARCHAR(64) | Optional | Current licensing status (e.g., exclusively_licensed, open_license, not_licensed). |
| Notes | TEXT | Optional | Additional notes about the IP asset. |

---

### Litigation_Log

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Litigation_ID | UUID | Required | Primary key. Unique identifier for the litigation matter. |
| Case_Name | VARCHAR(255) | Required | Official case name (e.g., "Smith v. IntegrateWise LLP"). |
| Case_Number | VARCHAR(64) | Optional | Court-assigned case or docket number. |
| Court_Jurisdiction | VARCHAR(128) | Required | Court and jurisdiction where the case is filed. |
| Case_Type | ENUM | Required | Type of litigation. Values: breach_of_contract, ip_infringement, employment, regulatory, other. |
| Status | ENUM | Required | Current status of the litigation. Values: pre_litigation, filed, discovery, trial, appeal, settled, closed. |
| Filing_Date | DATE | Optional | Date the case was filed with the court. |
| Plaintiff | VARCHAR(255) | Required | Name of the plaintiff or petitioner. |
| Defendant | VARCHAR(255) | Required | Name of the defendant or respondent. |
| Our_Role | ENUM | Required | Our organization's role in the litigation. Values: plaintiff, defendant, third_party. |
| External_Counsel | VARCHAR(255) | Optional | Name and firm of external legal counsel retained. |
| Internal_Lead | UUID | Optional | Foreign key to the internal team member leading the matter. |
| Estimated_Exposure_USD | DECIMAL(14,2) | Optional | Estimated maximum financial exposure in USD. |
| Actual_Settlement_USD | DECIMAL(14,2) | Optional | Actual settlement amount in USD, if settled. |
| Key_Dates | TEXT | Optional | JSON or structured text listing key dates (hearings, depositions, deadlines). |
| Next_Deadline | DATE | Optional | Next upcoming deadline or court date. |
| Reserve_Amount_USD | DECIMAL(14,2) | Optional | Financial reserve set aside for potential liability. |
| Notes | TEXT | Optional | Additional notes and case strategy information. |

---

### Regulatory_Filing

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Filing_ID | UUID | Required | Primary key. Unique identifier for the regulatory filing. |
| Regulatory_Body | VARCHAR(128) | Required | Name of the regulatory agency or body (e.g., SEC, MCA, RBI). |
| Filing_Type | VARCHAR(128) | Required | Type of filing (e.g., annual_return, form_10K, DPIIT_compliance). |
| Description | TEXT | Optional | Description of what the filing covers. |
| Jurisdiction | VARCHAR(128) | Required | Jurisdiction the filing applies to. |
| Due_Date | DATE | Required | Date by which the filing must be submitted. |
| Filed_Date | DATE | Optional | Date the filing was actually submitted. |
| Status | ENUM | Required | Filing status. Values: not_started, in_progress, filed, accepted, rejected. |
| Filing_Reference | VARCHAR(64) | Optional | Reference or confirmation number from the regulatory body. |
| Document_URL | VARCHAR(512) | Optional | URL to the filed document in R2 storage. |
| Preparer | UUID | Optional | Foreign key to the user who prepared the filing. |
| Reviewer | UUID | Optional | Foreign key to the user who reviewed the filing before submission. |
| Approval_Status | ENUM | Optional | Internal approval status. Values: pending, approved, rejected. |
| Penalty_If_Late_USD | DECIMAL(10,2) | Optional | Estimated penalty for late filing, in USD. |
| Filing_Fee_USD | DECIMAL(10,2) | Optional | Fee required for the filing, in USD. |
| Notes | TEXT | Optional | Additional notes or context about the filing. |

---

### Policy_Register

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Policy_ID | UUID | Required | Primary key. Unique identifier for the policy. |
| Policy_Name | VARCHAR(255) | Required | Name of the policy (e.g., "Data Retention Policy", "Acceptable Use Policy"). |
| Category | ENUM | Required | Policy category. Values: privacy, security, employment, compliance, governance, data_retention. |
| Version | INTEGER | Required | Version number of the policy. Defaults to 1. |
| Status | ENUM | Required | Current policy status. Values: draft, active, under_review, archived. |
| Effective_Date | DATE | Required | Date the policy becomes effective. |
| Review_Due_Date | DATE | Optional | Date by which the policy should be reviewed and updated. |
| Owner | UUID | Required | Foreign key to the user responsible for maintaining the policy. |
| Approver | UUID | Optional | Foreign key to the user who approved the current version. |
| Scope | TEXT | Optional | Description of who and what the policy applies to. |
| Summary | TEXT | Optional | Brief summary of the policy's key provisions. |
| Document_URL | VARCHAR(512) | Optional | URL to the full policy document in R2 storage. |
| Linked_Compliance_Framework | VARCHAR(128) | Optional | Compliance framework the policy supports (e.g., SOC2, GDPR). |
| Distribution_List | TEXT[] | Optional | Array of teams or roles that must receive and acknowledge the policy. |
| Acknowledgement_Required | BOOLEAN | Optional | Whether employees must formally acknowledge the policy. Defaults to false. |
| Last_Updated | TIMESTAMP | Required | Timestamp of the most recent update to the policy. |

---

### Amendment_Log

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Amendment_ID | UUID | Required | Primary key. Unique identifier for the amendment. |
| Contract_ID | UUID | Required | Foreign key to Contract_Master. The contract being amended. |
| Amendment_Number | INTEGER | Required | Sequential amendment number for the contract (1, 2, 3, etc.). |
| Description | TEXT | Required | Description of what the amendment changes. |
| Change_Summary | TEXT | Optional | Summary of the specific changes made to contract terms. |
| Effective_Date | DATE | Required | Date the amendment becomes effective. |
| Signed_Date | DATE | Optional | Date the amendment was fully executed by all parties. |
| Financial_Impact_USD | DECIMAL(14,2) | Optional | Net financial impact of the amendment in USD (positive for increases). |
| Signatory_Customer | VARCHAR(255) | Optional | Name and title of the customer signatory on the amendment. |
| Signatory_Internal | VARCHAR(255) | Optional | Name and title of the internal signatory on the amendment. |
| Document_URL | VARCHAR(512) | Optional | URL to the signed amendment document in R2 storage. |
| Status | ENUM | Required | Amendment status. Values: draft, pending_signature, executed. |
| Requested_By | UUID | Optional | Foreign key to the user who initiated the amendment request. |
| Notes | TEXT | Optional | Additional notes about the amendment. |

---

### Approval_Workflow

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Approval_ID | UUID | Required | Primary key. Unique identifier for the approval workflow instance. |
| Entity_Type | VARCHAR(64) | Required | Type of entity being approved (e.g., Contract, Expense, Policy, Filing). |
| Entity_ID | UUID | Required | Foreign key to the specific entity record requiring approval. |
| Workflow_Type | ENUM | Required | Type of approval workflow. Values: contract, expense, policy, filing. |
| Current_Step | INTEGER | Required | Current step in the approval chain (1-indexed). |
| Total_Steps | INTEGER | Required | Total number of steps in the approval chain. |
| Status | ENUM | Required | Overall workflow status. Values: pending, approved, rejected, escalated. |
| Requestor | UUID | Required | Foreign key to the user who submitted the approval request. |
| Current_Approver | UUID | Optional | Foreign key to the user who is currently responsible for approving. |
| Approval_Chain | TEXT | Optional | JSON array describing the ordered list of approvers and their roles. |
| Requested_Date | TIMESTAMP | Required | Timestamp when the approval request was created. |
| Decision_Date | TIMESTAMP | Optional | Timestamp when the final approval or rejection decision was made. |
| Decision_Reason | TEXT | Optional | Reason or comments provided with the approval or rejection decision. |
| SLA_Hours | INTEGER | Optional | Number of hours within which the approval should be completed. |
| Escalation_Triggered | BOOLEAN | Optional | Whether the workflow was escalated due to SLA breach. Defaults to false. |
| Notes | TEXT | Optional | Additional context or notes about the approval workflow. |

---

### Legal_Risk_Assessment

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Risk_ID | UUID | Required | Primary key. Unique identifier for the risk assessment. |
| Category | ENUM | Required | Risk category. Values: contractual, regulatory, litigation, ip, compliance. |
| Risk_Title | VARCHAR(255) | Required | Short title summarizing the identified risk. |
| Description | TEXT | Required | Detailed description of the risk and its potential consequences. |
| Likelihood | ENUM | Required | Probability of the risk materializing. Values: rare, unlikely, possible, likely, almost_certain. |
| Impact | ENUM | Required | Severity if the risk materializes. Values: insignificant, minor, moderate, major, catastrophic. |
| Risk_Score | INTEGER | Optional | Numeric risk score calculated from likelihood and impact (e.g., 1-25 matrix). |
| Risk_Level | ENUM | Required | Computed risk level. Values: low, medium, high, critical. |
| Mitigation_Strategy | TEXT | Optional | Description of actions to reduce the likelihood or impact of the risk. |
| Mitigation_Owner | UUID | Optional | Foreign key to the user responsible for executing the mitigation strategy. |
| Status | ENUM | Required | Current status of the risk. Values: identified, mitigating, accepted, resolved. |
| Related_Contract_ID | UUID | Optional | Foreign key to Contract_Master if the risk is associated with a specific contract. |
| Related_Litigation_ID | UUID | Optional | Foreign key to Litigation_Log if the risk is associated with active litigation. |
| Date_Identified | DATE | Required | Date the risk was first identified. |
| Review_Date | DATE | Optional | Date by which the risk should be reviewed and reassessed. |
| Notes | TEXT | Optional | Additional notes or context about the risk assessment. |

---

### Legal_Metrics

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Metric_ID | UUID | Required | Primary key. Unique identifier for the legal metrics snapshot. |
| Period | VARCHAR(32) | Required | Period this snapshot covers (e.g., "2026-03", "2026-Q1"). |
| Period_Type | ENUM | Required | Granularity of the period. Values: monthly, quarterly, annual. |
| Active_Contracts | INTEGER | Required | Total number of contracts with status active. |
| Expiring_Next_30_Days | INTEGER | Optional | Number of contracts expiring within the next 30 days. |
| Expiring_Next_90_Days | INTEGER | Optional | Number of contracts expiring within the next 90 days. |
| Avg_Contract_Value | DECIMAL(14,2) | Optional | Average total value across all active contracts. |
| Total_Litigation_Exposure | DECIMAL(14,2) | Optional | Sum of estimated exposure across all active litigation matters, in USD. |
| Active_Litigation_Count | INTEGER | Optional | Number of active litigation matters (not settled or closed). |
| Compliance_Score_Percent | DECIMAL(5,2) | Optional | Overall compliance score as percentage of checks that are compliant. |
| Overdue_Filings | INTEGER | Optional | Number of regulatory filings that are past their due date. |
| NDA_Coverage_Percent | DECIMAL(5,2) | Optional | Percentage of active business relationships covered by NDAs. |
| Avg_Contract_Cycle_Days | INTEGER | Optional | Average number of days from contract draft to execution. |
| Policy_Review_Compliance | DECIMAL(5,2) | Optional | Percentage of policies reviewed on or before their review due date. |
| IP_Portfolio_Value | DECIMAL(14,2) | Optional | Total estimated value of all IP assets in the portfolio, in USD. |
| Health_Status | ENUM | Optional | Computed legal health indicator. Values: healthy, attention, at_risk, critical. |

---

### Task_Manager (shared)

See [Shared Tables -- Task_Manager](#task_manager) below.

### Generated_Insights (shared)

See [Shared Tables -- Generated_Insights](#generated_insights) below.

---

## Shared Tables

The following tables are shared across multiple domains. Each domain that uses them stores domain-specific records in the same schema, differentiated by the Domain field.

---

### Engagement_Log

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Engagement_ID | UUID | Required | Primary key. Unique identifier for the engagement event. |
| Account | UUID | Required | Foreign key to the Account entity. |
| Contact_Name | VARCHAR(128) | Optional | Name of the contact involved in the engagement. |
| Contact_Email | VARCHAR(255) | Optional | Email of the contact involved in the engagement. |
| Domain | VARCHAR(64) | Required | Domain this engagement belongs to (e.g., customer_support, csm, sales). |
| Engagement_Type | ENUM | Required | Type of engagement. Values: email, call, meeting, chat, note, task, event. |
| Direction | ENUM | Optional | Direction of the engagement. Values: inbound, outbound, internal. |
| Subject | VARCHAR(255) | Optional | Subject line or title of the engagement. |
| Body | TEXT | Optional | Full content or notes from the engagement. |
| Outcome | VARCHAR(128) | Optional | Result of the engagement (e.g., follow_up_scheduled, issue_resolved, no_response). |
| Duration_Minutes | INTEGER | Optional | Duration of the engagement in minutes, for calls and meetings. |
| Sentiment | ENUM | Optional | Detected or tagged sentiment. Values: positive, neutral, negative. |
| Related_Entity_Type | VARCHAR(64) | Optional | Type of related entity (e.g., Ticket, Opportunity, Contract). |
| Related_Entity_ID | UUID | Optional | Foreign key to the related entity record. |
| Logged_By | UUID | Required | Foreign key to the user who logged the engagement. |
| Engagement_Date | TIMESTAMP | Required | Date and time the engagement occurred. |
| Created_Date | TIMESTAMP | Required | Timestamp when the record was created in the system. |
| Tags | TEXT[] | Optional | Array of tags for categorization. |

---

### Task_Manager

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Task_ID | UUID | Required | Primary key. Unique identifier for the task. |
| Account | UUID | Optional | Foreign key to the Account entity, if the task is account-specific. |
| Domain | VARCHAR(64) | Required | Domain this task belongs to (e.g., customer_support, finance, legal). |
| Title | VARCHAR(255) | Required | Short title describing the task. |
| Description | TEXT | Optional | Detailed description of what needs to be done. |
| Status | ENUM | Required | Current task status. Values: todo, in_progress, blocked, done, cancelled. |
| Priority | ENUM | Required | Task priority. Values: low, medium, high, critical. |
| Assigned_To | UUID | Optional | Foreign key to the user the task is assigned to. |
| Created_By | UUID | Required | Foreign key to the user who created the task. |
| Due_Date | DATE | Optional | Date by which the task should be completed. |
| Completed_Date | TIMESTAMP | Optional | Timestamp when the task was marked as done. |
| Related_Entity_Type | VARCHAR(64) | Optional | Type of entity the task relates to (e.g., Ticket, Contract, Invoice). |
| Related_Entity_ID | UUID | Optional | Foreign key to the related entity record. |
| Tags | TEXT[] | Optional | Array of tags for categorization and filtering. |
| Recurrence | VARCHAR(32) | Optional | Recurrence pattern if the task repeats (e.g., daily, weekly, monthly). |
| Time_Estimate_Hours | DECIMAL(6,2) | Optional | Estimated time to complete the task in hours. |
| Time_Spent_Hours | DECIMAL(6,2) | Optional | Actual time spent on the task in hours. |
| Created_Date | TIMESTAMP | Required | Timestamp when the task was created. |
| Last_Modified | TIMESTAMP | Required | Timestamp of the most recent update to the task. |

---

### Generated_Insights

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Insight_ID | UUID | Required | Primary key. Unique identifier for the generated insight. |
| Account | UUID | Optional | Foreign key to the Account entity, if the insight is account-specific. |
| Domain | VARCHAR(64) | Required | Domain this insight belongs to (e.g., customer_support, finance, legal). |
| Insight_Type | ENUM | Required | Classification of the insight. Values: anomaly, trend, recommendation, risk, opportunity, summary. |
| Title | VARCHAR(255) | Required | Short title summarizing the insight. |
| Description | TEXT | Required | Detailed explanation of the insight and its significance. |
| Confidence_Score | DECIMAL(3,2) | Optional | AI confidence score for the insight (0.00-1.00). |
| Severity | ENUM | Optional | Severity or importance level. Values: info, low, medium, high, critical. |
| Data_Sources | TEXT[] | Optional | Array of data source names or entity types that contributed to the insight. |
| Supporting_Evidence | TEXT | Optional | JSON or structured text with the data points supporting the insight. |
| Recommended_Action | TEXT | Optional | Suggested action the user should take based on the insight. |
| Action_Taken | BOOLEAN | Optional | Whether the user has acted on the insight. Defaults to false. |
| Action_Notes | TEXT | Optional | Notes on what action was taken, if any. |
| Generated_By | VARCHAR(64) | Required | System or model that generated the insight (e.g., cognitive-brain, analytics-engine). |
| Related_Entity_Type | VARCHAR(64) | Optional | Type of entity the insight relates to (e.g., Ticket, Invoice, Contract). |
| Related_Entity_ID | UUID | Optional | Foreign key to the related entity record. |
| Expires_At | TIMESTAMP | Optional | Timestamp after which the insight is no longer relevant. |
| Dismissed | BOOLEAN | Optional | Whether the user dismissed the insight without acting. Defaults to false. |
| Created_Date | TIMESTAMP | Required | Timestamp when the insight was generated. |
| Last_Modified | TIMESTAMP | Required | Timestamp of the most recent update to the insight record. |

---

**End of Part 2 -- Domains 5-7**
