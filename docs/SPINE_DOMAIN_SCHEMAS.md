# IntegrateWise OS — Spine Domain Schemas (Field-Level)

> Architecture v3.6 | All 12 Domains | Full Field Definitions
> Each domain defines its Spine tables with complete field-level detail.
> Shared tables (People_Team, Engagement_Log, Task_Manager, Generated_Insights) appear in every domain.

---

## Part 1 of 3 — Domains 1-4

---

## Domain 1: Account Success / CSM

15 tables covering the full customer success lifecycle: account health, strategic alignment, capability maturity, value realization, risk management, and stakeholder outcomes.

---

### Account_Master

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Account_ID | UUID | Yes | Primary key; unique identifier for the customer account |
| Account_Name | TEXT | Yes | Legal or common name of the customer organization |
| CSM_Narrative | TEXT | No | Free-text summary of the account relationship, context, and strategic posture |
| Industry_Vertical | TEXT | Yes | Top-level industry classification (e.g., Financial Services, Healthcare, Retail) |
| Industry_Sub_Sector | TEXT | No | More specific sector within the vertical (e.g., Neobanking, Specialty Pharma) |
| Contract_Type | TEXT | Yes | Type of agreement: Subscription, Enterprise License, Usage-Based, Hybrid |
| Contract_Start_Date | DATE | Yes | Date the current contract period began |
| Contract_End_Date | DATE | Yes | Date the current contract period ends |
| Renewal_Date | DATE | Yes | Date by which renewal decision must be made |
| Days_To_Renewal | INTEGER | Yes | Computed: calendar days remaining until Renewal_Date |
| Renewal_Risk_Level | TEXT | No | Risk classification for upcoming renewal: Low, Medium, High, Critical |
| ARR | DECIMAL | Yes | Annual Recurring Revenue in USD |
| ACV | DECIMAL | No | Annual Contract Value in USD (may differ from ARR for multi-year deals) |
| Customer_Success_Manager | TEXT | Yes | Name or Person_ID of the assigned CSM |
| Account_Executive | TEXT | No | Name or Person_ID of the assigned AE |
| Solutions_Architect | TEXT | No | Name or Person_ID of the assigned SA |
| Executive_Sponsor_Customer | TEXT | No | Customer-side executive sponsor name and title |
| Executive_Sponsor_Internal | TEXT | No | Internal executive sponsor name and title |
| Health_Score | DECIMAL | Yes | Composite account health score (0-100) |
| Health_Score_Trend_3M | TEXT | No | Trend direction over the last 3 months: Improving, Stable, Declining |
| Health_Score_Change | DECIMAL | No | Numeric change in health score over the trailing period |
| SP_Rating | TEXT | No | Success Plan rating: On Track, At Risk, Off Track, Not Started |
| Customer_Annual_Revenue | DECIMAL | No | Customer's own annual revenue in USD (for firmographic context) |
| Employee_Count | INTEGER | No | Customer's approximate employee count |
| Geography | TEXT | No | Region or territory: NA, EMEA, APAC, LATAM |
| Country | TEXT | No | Customer's primary country of operation |
| Primary_Contact_Name | TEXT | Yes | Name of the day-to-day primary contact |
| Primary_Contact_Email | TEXT | Yes | Email address of the primary contact |
| Primary_Contact_Role | TEXT | No | Job title or functional role of the primary contact |
| Account_Status | TEXT | Yes | Current status: Active, Churned, Onboarding, Paused, Pending Renewal |
| Last_Engagement_Date | DATE | No | Date of the most recent interaction with the customer |
| Next_Engagement_Due | DATE | No | Date the next scheduled engagement should occur |
| Engagement_Cadence | TEXT | No | Expected engagement frequency: Weekly, Bi-Weekly, Monthly, Quarterly |
| Created_Date | TIMESTAMP | Yes | Record creation timestamp |
| Last_Modified | TIMESTAMP | Yes | Timestamp of last update to this record |
| Modified_By | TEXT | No | Person_ID or email of the user who last modified the record |
| Data_Source | TEXT | No | Origin system for this record: Manual, Salesforce, HubSpot, CSV Import |

---

### People_Team

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Person_ID | UUID | Yes | Primary key; unique identifier for the person |
| Full_Name | TEXT | Yes | Full display name of the individual |
| Email | TEXT | Yes | Primary email address; used for identity resolution |
| Role | TEXT | Yes | Functional role: CSM, AE, SA, Manager, VP, Director |
| Department | TEXT | No | Department affiliation: Customer Success, Sales, Engineering, Product |
| Region | TEXT | No | Geographic region: NA, EMEA, APAC, LATAM |
| Slack_User_ID | TEXT | No | Slack member ID for notification and collaboration routing |
| Active_Status | BOOLEAN | Yes | Whether this person is currently active in the system |
| Accounts_Assigned | TEXT[] | No | Array of Account_IDs this person is assigned to |
| Account_Count | INTEGER | No | Computed: number of accounts currently assigned |
| Total_ARR_Managed | DECIMAL | No | Computed: sum of ARR across all assigned accounts |
| Avg_Health_Score | DECIMAL | No | Computed: average health score across assigned accounts |
| At_Risk_Account_Count | INTEGER | No | Computed: number of assigned accounts with Health_Score below threshold |

---

### Business_Context

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Context_ID | UUID | Yes | Primary key; unique identifier for this context record |
| Account | UUID | Yes | Foreign key to Account_Master.Account_ID |
| Business_Model | TEXT | Yes | Customer's business model: B2B SaaS, B2C, Marketplace, Hybrid |
| Market_Position | TEXT | No | Competitive position: Leader, Challenger, Niche, Emerging |
| Operating_Environment | TEXT | No | Description of regulatory, geographic, or operational constraints |
| Key_Business_Challenges | TEXT | No | Free-text summary of the customer's top business challenges |
| Strategic_Priorities_Current | TEXT | No | Customer's stated strategic priorities for the current period |
| Digital_Maturity | TEXT | No | Assessment of digital maturity: Early, Developing, Advanced, Leading |
| IT_Complexity_Score | INTEGER | No | Numeric score (1-10) rating overall IT environment complexity |
| Legacy_System_Count | INTEGER | No | Approximate number of legacy systems in the customer's estate |
| Cloud_Strategy | TEXT | No | Cloud posture: Cloud-Native, Hybrid, Lift-and-Shift, On-Prem |
| Data_Classification | TEXT | No | Data sensitivity level: Public, Internal, Confidential, Restricted |
| Last_Updated | TIMESTAMP | Yes | Timestamp of the last update to this context record |
| Updated_By | TEXT | No | Person_ID or email of the user who last updated the record |

---

### Strategic_Objectives

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Objective_ID | UUID | Yes | Primary key; unique identifier for the strategic objective |
| Account | UUID | Yes | Foreign key to Account_Master.Account_ID |
| Strategic_Pillar | TEXT | Yes | High-level pillar: Growth, Efficiency, Innovation, Risk Reduction, CX |
| Objective_Name | TEXT | Yes | Short name for the objective |
| Description | TEXT | No | Detailed description of the objective and its business context |
| Business_Driver | TEXT | No | Underlying business driver: Revenue Growth, Cost Reduction, Compliance, Speed-to-Market |
| Quantified_Goal | TEXT | No | Measurable target statement (e.g., "Reduce order-to-cash cycle by 40%") |
| Target_Date | DATE | No | Date by which the objective should be achieved |
| Business_Owner | TEXT | No | Customer-side owner responsible for this objective |
| Business_Value_USD | DECIMAL | No | Estimated monetary value of achieving this objective |
| Platform_Relevance | TEXT | No | How the integration platform enables this objective: Direct, Indirect, Enabler |
| Status | TEXT | Yes | Current status: Not Started, In Progress, On Track, At Risk, Achieved, Abandoned |
| Progress_Percent | INTEGER | No | Completion percentage (0-100) |
| Health_Indicator | TEXT | No | Health signal: Green, Yellow, Red |
| Last_Review_Date | DATE | No | Date of the most recent review of this objective |
| Notes | TEXT | No | Additional notes, context, or commentary |
| Linked_Capabilities | TEXT[] | No | Array of Capability_IDs that support this objective |
| Linked_Value_Streams | TEXT[] | No | Array of Stream_IDs enabled by this objective |
| Linked_Initiatives | TEXT[] | No | Array of Initiative_IDs executing toward this objective |

---

### Capabilities

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Capability_ID | UUID | Yes | Primary key; unique identifier for the capability |
| Account | UUID | Yes | Foreign key to Account_Master.Account_ID |
| Capability_Domain | TEXT | Yes | Domain area: Integration, API Management, Data, Security, DevOps, Automation |
| Capability_Name | TEXT | Yes | Name of the specific capability |
| Description | TEXT | No | Detailed description of the capability and its role |
| Current_Maturity | TEXT | Yes | Current maturity level: Initial, Repeatable, Defined, Managed, Optimized |
| Current_Maturity_Num | INTEGER | No | Numeric equivalent (1-5) of Current_Maturity |
| Target_Maturity | TEXT | No | Target maturity level for the planning horizon |
| Target_Maturity_Num | INTEGER | No | Numeric equivalent (1-5) of Target_Maturity |
| Maturity_Gap | INTEGER | No | Computed: Target_Maturity_Num minus Current_Maturity_Num |
| Gap_Status | TEXT | No | Gap classification: No Gap, Minor, Significant, Critical |
| Linked_Strategic_Objectives | TEXT[] | No | Array of Objective_IDs this capability supports |
| Supporting_Value_Streams | TEXT[] | No | Array of Stream_IDs this capability enables |
| Investment_Required_USD | DECIMAL | No | Estimated investment to close the maturity gap |
| Priority | TEXT | No | Priority ranking: P0-Critical, P1-High, P2-Medium, P3-Low |
| Implementation_Status | TEXT | No | Implementation state: Not Started, Planning, In Progress, Completed |
| Business_Impact_Status | TEXT | No | Whether business impact has been realized: Pending, Partial, Full, None |
| Technical_Owner_Customer | TEXT | No | Customer-side technical owner for this capability |
| Last_Assessment_Date | DATE | No | Date of the most recent capability maturity assessment |

---

### Value_Streams

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Stream_ID | UUID | Yes | Primary key; unique identifier for the value stream |
| Account | UUID | Yes | Foreign key to Account_Master.Account_ID |
| Value_Stream_Name | TEXT | Yes | Name of the end-to-end value stream |
| Business_Process | TEXT | Yes | The business process this stream represents (e.g., Order-to-Cash, Hire-to-Retire) |
| Process_Owner | TEXT | No | Customer-side process owner responsible for the value stream |
| Linked_Strategic_Objectives | TEXT[] | No | Array of Objective_IDs this value stream supports |
| Enabled_Capabilities | TEXT[] | No | Array of Capability_IDs enabling this value stream |
| Integration_Endpoints | INTEGER | No | Number of integration endpoints involved in this stream |
| APIs_Consumed | INTEGER | No | Number of APIs consumed within this value stream |
| Annual_Transaction_Volume | BIGINT | No | Total annual transaction count flowing through this stream |
| Cycle_Time_Baseline_Hours | DECIMAL | No | Original process cycle time in hours before optimization |
| Cycle_Time_Current_Hours | DECIMAL | No | Current measured cycle time in hours |
| Cycle_Time_Target_Hours | DECIMAL | No | Target cycle time in hours |
| Cycle_Time_Reduction_Percent | DECIMAL | No | Computed: percentage reduction from baseline to current |
| Total_Business_Value_USD | DECIMAL | No | Estimated total business value delivered by this stream |
| Customer_Satisfaction_Score | DECIMAL | No | CSAT or NPS score associated with this value stream |
| Operational_Risk_Level | TEXT | No | Risk level: Low, Medium, High, Critical |

---

### Integration_Portfolio

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| API_ID | UUID | Yes | Primary key; unique identifier for the API or integration asset |
| Account | UUID | Yes | Foreign key to Account_Master.Account_ID |
| API_Name | TEXT | Yes | Name of the API or integration asset |
| API_Type | TEXT | Yes | Type: REST, SOAP, GraphQL, Event, File, Batch, Webhook |
| API_Version | TEXT | No | Version identifier (e.g., v1.2, 2024-03) |
| Business_Capability | TEXT | No | Business capability this API supports |
| Linked_Value_Streams | TEXT[] | No | Array of Stream_IDs this API participates in |
| Linked_Strategic_Objectives | TEXT[] | No | Array of Objective_IDs this API contributes to |
| Environment | TEXT | Yes | Deployment environment: Production, Staging, Development, Sandbox |
| Monthly_Transactions | BIGINT | No | Average monthly transaction volume |
| Avg_Response_Time_ms | DECIMAL | No | Average response time in milliseconds |
| SLA_Target_ms | DECIMAL | No | SLA response time target in milliseconds |
| SLA_Compliance_Percent | DECIMAL | No | Percentage of requests meeting SLA target |
| Error_Rate_Percent | DECIMAL | No | Percentage of requests resulting in errors |
| Uptime_Percent | DECIMAL | No | Availability percentage over the measurement period |
| Consuming_Applications | TEXT[] | No | Array of application names consuming this API |
| Business_Criticality | TEXT | No | Criticality rating: Mission-Critical, High, Medium, Low |
| Health_Status | TEXT | No | Current health: Healthy, Degraded, Down, Unknown |
| Owner_Team | TEXT | No | Team or individual responsible for this API |
| Last_Sync_From_Anypoint | TIMESTAMP | No | Timestamp of last data sync from the integration platform |

---

### Platform_Health_Metrics

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Metric_ID | UUID | Yes | Primary key; unique identifier for the metric record |
| Account | UUID | Yes | Foreign key to Account_Master.Account_ID |
| Metric_Category | TEXT | Yes | Category: Performance, Reliability, Security, Adoption, Governance |
| Metric_Name | TEXT | Yes | Name of the specific metric being tracked |
| Metric_Type | TEXT | No | Classification: Leading, Lagging, Diagnostic |
| Current_Value | DECIMAL | Yes | Most recent measured value |
| Target_Value | DECIMAL | No | Target value for this metric |
| Threshold_Warning | DECIMAL | No | Value at which a warning alert is triggered |
| Threshold_Critical | DECIMAL | No | Value at which a critical alert is triggered |
| Unit | TEXT | No | Unit of measurement: %, ms, count, USD, score |
| Measurement_Frequency | TEXT | No | How often the metric is measured: Real-Time, Hourly, Daily, Weekly, Monthly |
| Health_Status | TEXT | No | Current status: Healthy, Warning, Critical, Unknown |
| Health_Status_Numeric | INTEGER | No | Numeric health: 3=Healthy, 2=Warning, 1=Critical, 0=Unknown |
| Trend_Is_Good | TEXT | No | Whether the current trend is favorable: Improving, Stable, Declining |
| Last_Measured | TIMESTAMP | No | Timestamp of the most recent measurement |
| Linked_Capability | UUID | No | Foreign key to Capabilities.Capability_ID |
| Data_Source | TEXT | No | Source of metric data: Platform API, Manual, Monitoring Tool, Computed |
| Business_Impact_Status | TEXT | No | Business impact assessment: None, Minor, Moderate, Significant, Severe |

---

### Initiatives

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Initiative_ID | UUID | Yes | Primary key; unique identifier for the initiative |
| Account | UUID | Yes | Foreign key to Account_Master.Account_ID |
| Initiative_Name | TEXT | Yes | Name of the initiative |
| Initiative_Type | TEXT | Yes | Type: Implementation, Migration, Optimization, Expansion, Remediation |
| Linked_Strategic_Objectives | TEXT[] | No | Array of Objective_IDs this initiative supports |
| Linked_Capabilities | TEXT[] | No | Array of Capability_IDs this initiative develops |
| Business_Driver | TEXT | No | Primary business driver motivating this initiative |
| Proposed_By | TEXT | No | Person or team who proposed the initiative |
| Priority | TEXT | Yes | Priority: P0-Critical, P1-High, P2-Medium, P3-Low |
| Phase | TEXT | No | Current phase: Discovery, Planning, Execution, Validation, Closed |
| Status | TEXT | Yes | Status: Not Started, In Progress, On Hold, Completed, Cancelled |
| Start_Date | DATE | No | Planned or actual start date |
| Target_Completion_Date | DATE | No | Planned completion date |
| Actual_Completion_Date | DATE | No | Actual completion date (populated when finished) |
| Days_Overdue | INTEGER | No | Computed: days past Target_Completion_Date if not yet completed |
| Investment_Amount_USD | DECIMAL | No | Total investment amount in USD |
| Platform_Services_USD | DECIMAL | No | Portion of investment attributed to platform services |
| Expected_Annual_Benefits_USD | DECIMAL | No | Projected annual benefit upon completion |
| Expected_Payback_Months | INTEGER | No | Estimated payback period in months |
| Realized_Annual_Benefits_USD | DECIMAL | No | Actual realized annual benefits to date |
| Success_Criteria | TEXT | No | Definition of success for this initiative |
| Owner_Internal | TEXT | No | Internal owner (Person_ID or name) |
| Owner_Customer | TEXT | No | Customer-side owner (name or title) |
| Blockers | TEXT | No | Description of current blockers or impediments |

---

### Risk_Register

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Risk_ID | UUID | Yes | Primary key; unique identifier for the risk entry |
| Account | UUID | Yes | Foreign key to Account_Master.Account_ID |
| Risk_Category | TEXT | Yes | Category: Technical, Commercial, Adoption, Security, Compliance, Operational |
| Risk_Title | TEXT | Yes | Short title describing the risk |
| Description | TEXT | No | Detailed description of the risk and its potential consequences |
| Affected_Capability | UUID | No | Foreign key to Capabilities.Capability_ID |
| Affected_APIs | TEXT[] | No | Array of API_IDs affected by this risk |
| Linked_Strategic_Objectives | TEXT[] | No | Array of Objective_IDs impacted by this risk |
| Impact | TEXT | Yes | Impact level: Low, Medium, High, Critical |
| Impact_Score | INTEGER | No | Numeric impact score (1-5) |
| Probability | TEXT | No | Likelihood: Low, Medium, High, Very High |
| Probability_Score | INTEGER | No | Numeric probability score (1-5) |
| Risk_Score | INTEGER | No | Computed: Impact_Score multiplied by Probability_Score |
| Risk_Level | TEXT | No | Derived risk level based on Risk_Score: Low, Medium, High, Critical |
| Mitigation_Strategy | TEXT | No | Description of the planned mitigation approach |
| Mitigation_Initiative | UUID | No | Foreign key to Initiatives.Initiative_ID if a formal initiative exists |
| Mitigation_Owner | TEXT | No | Person responsible for executing the mitigation |
| Target_Resolution_Date | DATE | No | Date by which the risk should be mitigated or resolved |
| Status | TEXT | Yes | Current status: Open, Mitigating, Mitigated, Accepted, Closed |
| Date_Identified | DATE | Yes | Date the risk was first identified |

---

### Stakeholder_Outcomes

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Outcome_ID | UUID | Yes | Primary key; unique identifier for the stakeholder outcome |
| Account | UUID | Yes | Foreign key to Account_Master.Account_ID |
| Stakeholder_Type | TEXT | Yes | Type of stakeholder: Executive, Business User, Technical, Operations, End Customer |
| Stakeholder_Name | TEXT | Yes | Name of the specific stakeholder or stakeholder group |
| Outcome_Statement | TEXT | Yes | Clear statement of the desired outcome from this stakeholder's perspective |
| Linked_Strategic_Objectives | TEXT[] | No | Array of Objective_IDs aligned to this outcome |
| Linked_Value_Streams | TEXT[] | No | Array of Stream_IDs contributing to this outcome |
| Success_Metric_Name | TEXT | No | Name of the metric used to measure outcome achievement |
| Baseline_Value | DECIMAL | No | Metric value at the start of the measurement period |
| Current_Value | DECIMAL | No | Most recent measured metric value |
| Target_Value | DECIMAL | No | Target metric value representing full outcome achievement |
| Unit | TEXT | No | Unit of measurement: %, USD, hours, count, score |
| Target_Achievement_Percent | DECIMAL | No | Computed: progress toward target as a percentage |
| Measurement_Method | TEXT | No | How the metric is measured: Survey, System Data, Manual Report, Calculated |
| Status | TEXT | Yes | Current status: Not Started, Tracking, On Target, Behind, Achieved |

---

### Engagement_Log

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Engagement_ID | UUID | Yes | Primary key; unique identifier for the engagement record |
| Account | UUID | Yes | Foreign key to Account_Master.Account_ID |
| Engagement_Date | DATE | Yes | Date the engagement occurred |
| Engagement_Type | TEXT | Yes | Type: QBR, EBR, Check-In, Workshop, Escalation, Training, Support Call |
| Attendees_Internal | TEXT[] | No | Array of internal attendee names or Person_IDs |
| Attendees_Customer | TEXT[] | No | Array of customer attendee names |
| Customer_Seniority | TEXT | No | Highest seniority level present: C-Suite, VP, Director, Manager, IC |
| Topics_Discussed | TEXT | No | Summary of topics covered during the engagement |
| Action_Items | TEXT | No | List of action items generated from the engagement |
| Sentiment | TEXT | No | Overall sentiment: Very Positive, Positive, Neutral, Negative, Very Negative |
| Relationship_Depth_Score | INTEGER | No | Numeric score (1-10) rating the depth of the relationship interaction |
| Next_Steps | TEXT | No | Agreed-upon next steps following the engagement |
| Next_Engagement_Date | DATE | No | Scheduled date for the next engagement |

---

### Success_Plan_Tracker

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Success_Plan_ID | UUID | Yes | Primary key; unique identifier for the success plan |
| Account | UUID | Yes | Foreign key to Account_Master.Account_ID |
| Executive_Summary | TEXT | No | High-level summary of the success plan and its goals |
| Plan_Period | TEXT | Yes | Time period covered: Q1 2026, H1 2026, FY2026 |
| Plan_Status | TEXT | Yes | Current status: Draft, Active, Under Review, Completed, Archived |
| Creation_Date | DATE | Yes | Date the success plan was created |
| Last_Updated | TIMESTAMP | Yes | Timestamp of the last update to the plan |
| Strategic_Objectives_Summary | TEXT | No | Summary of the key strategic objectives in the plan |
| Key_Initiatives | TEXT | No | Summary of the major initiatives driving the plan |
| Top_3_Risks | TEXT | No | Brief description of the top three risks to plan success |
| Executive_Sponsor_Customer | TEXT | No | Customer executive sponsor for the success plan |
| Executive_Sponsor_Internal | TEXT | No | Internal executive sponsor for the success plan |
| Next_QBR_Date | DATE | No | Date of the next Quarterly Business Review |

---

### Task_Manager

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Task_ID | UUID | Yes | Primary key; unique identifier for the task |
| Task_Name | TEXT | Yes | Short description of the task |
| Account | UUID | No | Foreign key to Account_Master.Account_ID (optional for non-account tasks) |
| Owner | TEXT | Yes | Person_ID or name of the task owner |
| Due_Date | DATE | No | Date by which the task should be completed |
| Status | TEXT | Yes | Current status: Open, In Progress, Blocked, Completed, Cancelled |
| Priority | TEXT | No | Priority level: Urgent, High, Medium, Low |
| Linked_Risk | UUID | No | Foreign key to Risk_Register.Risk_ID if task is risk-related |
| Linked_Initiative | UUID | No | Foreign key to Initiatives.Initiative_ID if task is initiative-related |
| Source | TEXT | No | How the task was created: Manual, AI-Generated, Engagement, Escalation |
| External_Task_ID | TEXT | No | ID in an external system (e.g., Jira ticket key, Asana task ID) |

---

### Generated_Insights

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Insight_ID | UUID | Yes | Primary key; unique identifier for the generated insight |
| Account | UUID | Yes | Foreign key to Account_Master.Account_ID |
| CSM | TEXT | No | Person_ID or name of the CSM the insight is generated for |
| Insight_Text | TEXT | Yes | The AI-generated insight in natural language |
| Recommended_Action | TEXT | No | Suggested next action based on the insight |
| Status | TEXT | Yes | Current status: New, Reviewed, Accepted, Dismissed, Acted Upon |
| Date_Generated | TIMESTAMP | Yes | Timestamp when the insight was generated |
| Linked_Metric | UUID | No | Foreign key to Platform_Health_Metrics.Metric_ID |
| Linked_Risk | UUID | No | Foreign key to Risk_Register.Risk_ID |
| Linked_Initiative | UUID | No | Foreign key to Initiatives.Initiative_ID |
| Linked_Objective | UUID | No | Foreign key to Strategic_Objectives.Objective_ID |

---

---

## Domain 2: Revenue Operations (RevOps)

15 tables covering the full revenue lifecycle: revenue tracking, pipeline intelligence, deal management, forecasting, quota management, attribution, subscription analytics, billing, territory planning, commissions, and churn analysis.

---

### Revenue_Master

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Revenue_ID | UUID | Yes | Primary key; unique identifier for the revenue record |
| Account | UUID | Yes | Foreign key to Account_Master.Account_ID |
| Account_Name | TEXT | Yes | Name of the account for denormalized reporting |
| ARR | DECIMAL | Yes | Annual Recurring Revenue in USD |
| MRR | DECIMAL | Yes | Monthly Recurring Revenue in USD |
| TCV | DECIMAL | No | Total Contract Value over the full contract term |
| ACV | DECIMAL | No | Annual Contract Value in USD |
| Contract_Start_Date | DATE | Yes | Start date of the revenue-generating contract |
| Contract_End_Date | DATE | Yes | End date of the current contract term |
| Contract_Term_Months | INTEGER | No | Duration of the contract in months |
| Expansion_ARR | DECIMAL | No | ARR from upsells and expansions during the current period |
| Contraction_ARR | DECIMAL | No | ARR lost from downgrades during the current period |
| Net_New_ARR | DECIMAL | No | ARR from new logo acquisitions |
| Churned_ARR | DECIMAL | No | ARR lost from churned accounts |
| Net_Retention_Rate | DECIMAL | No | Net dollar retention rate as a percentage |
| Logo_Retention_Rate | DECIMAL | No | Logo (customer count) retention rate as a percentage |
| Cohort | TEXT | No | Acquisition cohort identifier (e.g., Q1-2025, H2-2024) |
| Revenue_Type | TEXT | Yes | Classification: New, Expansion, Renewal, Professional Services, Usage |
| Payment_Terms | TEXT | No | Payment terms: Net 30, Net 60, Net 90, Prepaid |
| Billing_Frequency | TEXT | No | Billing cadence: Monthly, Quarterly, Annually, Custom |
| Currency | TEXT | Yes | ISO 4217 currency code (e.g., USD, EUR, GBP) |
| Recognition_Method | TEXT | No | Revenue recognition method: Ratable, Milestone, Usage-Based, Upfront |
| Booking_Date | DATE | Yes | Date the deal was booked |
| Close_Date | DATE | No | Date the opportunity was closed-won |
| Renewal_Probability | DECIMAL | No | Predicted probability of renewal (0-100%) |
| Upsell_Potential_USD | DECIMAL | No | Estimated upsell potential in USD based on whitespace analysis |
| CSM_Owner | TEXT | No | Assigned Customer Success Manager |
| AE_Owner | TEXT | No | Assigned Account Executive |
| Revenue_Stage | TEXT | No | Current revenue stage: Booked, Invoiced, Recognized, Collected |
| Data_Source | TEXT | No | Origin system: Salesforce, HubSpot, Stripe, Manual |
| Last_Modified | TIMESTAMP | Yes | Timestamp of the last update |

---

### Pipeline_Intelligence

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Pipeline_ID | UUID | Yes | Primary key; unique identifier for the pipeline record |
| Account | UUID | No | Foreign key to Account_Master.Account_ID |
| Deal_Name | TEXT | Yes | Name of the deal or opportunity |
| Stage | TEXT | Yes | Current pipeline stage: Prospecting, Discovery, Proposal, Negotiation, Closed Won, Closed Lost |
| Amount | DECIMAL | Yes | Deal amount in USD |
| Weighted_Amount | DECIMAL | No | Computed: Amount multiplied by Probability |
| Probability | DECIMAL | No | Win probability percentage (0-100) |
| Expected_Close_Date | DATE | No | Forecasted close date |
| Pipeline_Created_Date | DATE | Yes | Date the opportunity entered the pipeline |
| Days_In_Pipeline | INTEGER | No | Computed: total days since pipeline entry |
| Days_In_Current_Stage | INTEGER | No | Computed: days in the current stage |
| Stage_Velocity_Days | DECIMAL | No | Average days spent in each stage for this deal type |
| Pipeline_Source | TEXT | No | Origin: Inbound, Outbound, Partner, Referral, Event, PLG |
| Deal_Type | TEXT | No | Type: New Business, Expansion, Renewal, Cross-Sell |
| Forecast_Category | TEXT | No | Forecast bucket: Commit, Best Case, Pipeline, Omitted |
| Engagement_Score | DECIMAL | No | Composite engagement score based on activity signals (0-100) |
| Last_Activity_Date | DATE | No | Date of the most recent activity on this deal |
| Next_Step | TEXT | No | Defined next step to advance the deal |
| Champion | TEXT | No | Internal champion at the prospect organization |
| Economic_Buyer | TEXT | No | Person with budget authority |
| Competitor | TEXT | No | Primary competitor in this deal |
| Risk_Flags | TEXT[] | No | Array of identified risk indicators for this deal |
| Owner | TEXT | Yes | Person_ID or name of the deal owner |
| Data_Source | TEXT | No | Origin system: Salesforce, HubSpot, Pipedrive, Manual |
| Last_Modified | TIMESTAMP | Yes | Timestamp of the last update |

---

### Deal_Tracker

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Deal_ID | UUID | Yes | Primary key; unique identifier for the deal |
| Account | UUID | Yes | Foreign key to Account_Master.Account_ID |
| Deal_Name | TEXT | Yes | Name of the deal |
| Stage | TEXT | Yes | Current deal stage |
| Amount | DECIMAL | Yes | Total deal amount in USD |
| ARR_Impact | DECIMAL | No | ARR impact of this deal if closed |
| Deal_Type | TEXT | Yes | Type: New Logo, Expansion, Renewal, Migration |
| Close_Date | DATE | No | Actual or expected close date |
| Win_Probability | DECIMAL | No | Estimated win probability (0-100%) |
| Sales_Cycle_Days | INTEGER | No | Total number of days from creation to close |
| Discount_Percent | DECIMAL | No | Discount applied as a percentage of list price |
| Products | TEXT[] | No | Array of product SKUs or names included in the deal |
| Contract_Term_Months | INTEGER | No | Duration of the proposed contract |
| Payment_Terms | TEXT | No | Agreed payment terms |
| Decision_Criteria | TEXT | No | Key criteria the buyer is using to make their decision |
| Decision_Process | TEXT | No | Description of the buyer's internal decision process |
| Identified_Pain | TEXT | No | Primary pain point driving this deal |
| Champion_Strength | TEXT | No | Strength of internal champion: Strong, Moderate, Weak, None |
| Competitor_Threat | TEXT | No | Level of competitive threat: High, Medium, Low, None |
| Win_Loss_Reason | TEXT | No | Reason for win or loss (populated at close) |
| Owner | TEXT | Yes | Deal owner (Person_ID or name) |
| Technical_Evaluator | TEXT | No | Customer-side technical evaluator |
| Legal_Status | TEXT | No | Legal review status: Not Started, In Review, Approved, Redlined |
| Last_Modified | TIMESTAMP | Yes | Timestamp of the last update |

---

### Forecast_Model

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Forecast_ID | UUID | Yes | Primary key; unique identifier for the forecast entry |
| Period | TEXT | Yes | Forecast period: Q1-2026, H1-2026, FY2026 |
| Forecast_Type | TEXT | Yes | Type: Bookings, Revenue, ARR, Pipeline |
| Region | TEXT | No | Geographic region for the forecast |
| Segment | TEXT | No | Market segment: Enterprise, Mid-Market, SMB, Startup |
| Team | TEXT | No | Sales team or pod associated with this forecast |
| Owner | TEXT | No | Person responsible for the forecast |
| Commit_Amount | DECIMAL | Yes | Amount in the Commit category |
| Best_Case_Amount | DECIMAL | No | Amount in the Best Case category |
| Pipeline_Amount | DECIMAL | No | Total pipeline amount |
| Weighted_Pipeline | DECIMAL | No | Probability-weighted pipeline value |
| Closed_Won_Amount | DECIMAL | No | Amount already closed within the period |
| Target_Amount | DECIMAL | Yes | Quota or target for the period |
| Gap_To_Target | DECIMAL | No | Computed: Target_Amount minus Closed_Won_Amount minus Commit_Amount |
| Coverage_Ratio | DECIMAL | No | Computed: total pipeline divided by remaining target |
| Forecast_Accuracy_Prev | DECIMAL | No | Accuracy of the prior period's forecast as a percentage |
| AI_Predicted_Close | DECIMAL | No | AI-generated predicted close amount for the period |
| Confidence_Score | DECIMAL | No | AI confidence in the prediction (0-100) |
| Last_Updated | TIMESTAMP | Yes | Timestamp of the last forecast update |
| Data_Source | TEXT | No | Source: CRM Roll-Up, Manual, AI Model |

---

### Quota_Attainment

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Attainment_ID | UUID | Yes | Primary key; unique identifier for the attainment record |
| Person | UUID | Yes | Foreign key to People_Team.Person_ID |
| Period | TEXT | Yes | Quota period: Q1-2026, H1-2026, FY2026 |
| Quota_Amount | DECIMAL | Yes | Assigned quota in USD |
| Closed_Won_Amount | DECIMAL | Yes | Total closed-won revenue attributed to this person |
| Attainment_Percent | DECIMAL | No | Computed: Closed_Won_Amount divided by Quota_Amount as a percentage |
| Ranking | INTEGER | No | Rank among peers for this period |
| Deals_Closed | INTEGER | No | Number of deals closed in the period |
| Avg_Deal_Size | DECIMAL | No | Computed: Closed_Won_Amount divided by Deals_Closed |
| Pipeline_Generated | DECIMAL | No | Total pipeline generated by this person in the period |
| Win_Rate | DECIMAL | No | Percentage of opportunities won |
| Avg_Sales_Cycle_Days | DECIMAL | No | Average sales cycle length for closed deals |
| Ramp_Status | TEXT | No | Rep ramp status: Ramping, Fully Ramped, Veteran |
| Territory | TEXT | No | Assigned territory or segment |
| Last_Updated | TIMESTAMP | Yes | Timestamp of the last update |

---

### Revenue_Attribution

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Attribution_ID | UUID | Yes | Primary key; unique identifier for the attribution record |
| Revenue_ID | UUID | Yes | Foreign key to Revenue_Master.Revenue_ID |
| Account | UUID | Yes | Foreign key to Account_Master.Account_ID |
| Attribution_Model | TEXT | Yes | Model used: First Touch, Last Touch, Linear, U-Shaped, W-Shaped, Custom |
| Channel | TEXT | Yes | Marketing or sales channel: Organic, Paid, Referral, Partner, Direct, Event |
| Campaign_ID | UUID | No | Foreign key to Campaign_Master.Campaign_ID if applicable |
| Touchpoint_Date | DATE | Yes | Date of the attributed touchpoint |
| Touchpoint_Type | TEXT | No | Type of touchpoint: Content, Demo, Call, Email, Ad, Event, Webinar |
| Attribution_Percent | DECIMAL | Yes | Percentage of revenue attributed to this touchpoint |
| Attributed_Amount | DECIMAL | No | Computed: total revenue multiplied by Attribution_Percent |
| Influenced_Amount | DECIMAL | No | Revenue influenced (may exceed attributed due to multi-touch) |
| Time_To_Close_Days | INTEGER | No | Days from this touchpoint to deal close |
| Is_Primary_Touch | BOOLEAN | No | Whether this was the primary conversion touchpoint |
| Data_Source | TEXT | No | Source system: Marketing Automation, CRM, Manual |
| Last_Modified | TIMESTAMP | Yes | Timestamp of the last update |

---

### Subscription_Analytics

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Subscription_ID | UUID | Yes | Primary key; unique identifier for the subscription |
| Account | UUID | Yes | Foreign key to Account_Master.Account_ID |
| Product | TEXT | Yes | Product or SKU name |
| Plan_Tier | TEXT | No | Subscription tier: Free, Starter, Professional, Enterprise, Custom |
| Status | TEXT | Yes | Subscription status: Active, Paused, Cancelled, Expired, Trial |
| Start_Date | DATE | Yes | Subscription start date |
| End_Date | DATE | No | Subscription end or renewal date |
| MRR | DECIMAL | Yes | Monthly Recurring Revenue for this subscription |
| Quantity | INTEGER | No | Number of seats, units, or licenses |
| Unit_Price | DECIMAL | No | Price per unit or seat |
| Billing_Interval | TEXT | No | Billing interval: Monthly, Quarterly, Annually |
| Auto_Renew | BOOLEAN | No | Whether the subscription is set to auto-renew |
| Usage_Percent | DECIMAL | No | Percentage of entitled capacity being used |
| Feature_Adoption_Score | DECIMAL | No | Score (0-100) measuring feature adoption breadth and depth |
| Last_Login_Date | DATE | No | Date of the most recent user login |
| DAU | INTEGER | No | Daily Active Users for the trailing period |
| MAU | INTEGER | No | Monthly Active Users for the trailing period |
| Expansion_Signals | TEXT[] | No | Array of signals indicating expansion opportunity |
| Churn_Risk_Score | DECIMAL | No | AI-predicted churn risk (0-100) |
| Data_Source | TEXT | No | Origin: Stripe, Chargebee, Recurly, Manual |
| Last_Modified | TIMESTAMP | Yes | Timestamp of the last update |

---

### Billing_Sync

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Billing_ID | UUID | Yes | Primary key; unique identifier for the billing record |
| Account | UUID | Yes | Foreign key to Account_Master.Account_ID |
| Invoice_Number | TEXT | Yes | Invoice number from the billing system |
| Invoice_Date | DATE | Yes | Date the invoice was issued |
| Due_Date | DATE | Yes | Payment due date |
| Amount | DECIMAL | Yes | Invoice amount in USD |
| Currency | TEXT | No | ISO 4217 currency code |
| Status | TEXT | Yes | Invoice status: Draft, Sent, Paid, Overdue, Void, Disputed |
| Payment_Date | DATE | No | Date payment was received |
| Payment_Method | TEXT | No | Payment method: Wire, ACH, Credit Card, Check |
| Days_Outstanding | INTEGER | No | Computed: days between Invoice_Date and payment or current date |
| AR_Bucket | TEXT | No | Aging bucket: Current, 1-30, 31-60, 61-90, 90+ |
| Line_Items | JSONB | No | Array of invoice line items with product, quantity, and amount |
| Subscription_ID | UUID | No | Foreign key to Subscription_Analytics.Subscription_ID |
| Credit_Applied | DECIMAL | No | Credits or adjustments applied to this invoice |
| Tax_Amount | DECIMAL | No | Tax amount applied |
| Data_Source | TEXT | No | Origin: Stripe, QuickBooks, NetSuite, Chargebee |
| Last_Synced | TIMESTAMP | Yes | Timestamp of the last sync from billing system |

---

### Territory_Map

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Territory_ID | UUID | Yes | Primary key; unique identifier for the territory |
| Territory_Name | TEXT | Yes | Name of the territory |
| Territory_Type | TEXT | Yes | Type: Geographic, Named Account, Industry, Segment, Hybrid |
| Region | TEXT | No | High-level region: NA, EMEA, APAC, LATAM |
| Sub_Region | TEXT | No | Sub-region or state/province |
| Country | TEXT | No | Country within the territory |
| Segment | TEXT | No | Market segment: Enterprise, Mid-Market, SMB |
| Industry_Vertical | TEXT | No | Industry vertical assigned to the territory |
| Assigned_Rep | TEXT | Yes | Person_ID or name of the assigned sales representative |
| Assigned_SE | TEXT | No | Person_ID or name of the assigned sales engineer |
| Account_Count | INTEGER | No | Number of accounts in this territory |
| Total_ARR | DECIMAL | No | Total ARR from accounts in this territory |
| Open_Pipeline | DECIMAL | No | Total open pipeline in this territory |
| Quota_Assigned | DECIMAL | No | Total quota assigned to this territory |
| TAM_Estimate | DECIMAL | No | Total Addressable Market estimate for this territory |
| Coverage_Score | DECIMAL | No | Score (0-100) measuring how well the territory is covered |
| Last_Rebalanced | DATE | No | Date the territory was last rebalanced or reassigned |
| Data_Source | TEXT | No | Origin: CRM, Manual, Territory Planning Tool |
| Last_Modified | TIMESTAMP | Yes | Timestamp of the last update |

---

### Commission_Tracker

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Commission_ID | UUID | Yes | Primary key; unique identifier for the commission record |
| Person | UUID | Yes | Foreign key to People_Team.Person_ID |
| Deal_ID | UUID | No | Foreign key to Deal_Tracker.Deal_ID |
| Revenue_ID | UUID | No | Foreign key to Revenue_Master.Revenue_ID |
| Period | TEXT | Yes | Commission period: Q1-2026, Jan-2026 |
| Commission_Plan | TEXT | No | Name of the commission plan applied |
| Base_Rate | DECIMAL | No | Base commission rate as a percentage |
| Accelerator_Rate | DECIMAL | No | Accelerated rate applied above quota |
| Deal_Amount | DECIMAL | No | Deal amount used for commission calculation |
| Commission_Amount | DECIMAL | Yes | Calculated commission payout in USD |
| SPIF_Amount | DECIMAL | No | Additional SPIF (Sales Performance Incentive Fund) earned |
| Clawback_Amount | DECIMAL | No | Amount clawed back due to churn or contract modification |
| Net_Commission | DECIMAL | No | Computed: Commission_Amount plus SPIF minus Clawback |
| Payment_Status | TEXT | Yes | Status: Calculated, Approved, Paid, Disputed, Adjusted |
| Payment_Date | DATE | No | Date the commission was paid |
| Approved_By | TEXT | No | Manager who approved the commission |
| Notes | TEXT | No | Additional notes or adjustment explanations |
| Last_Modified | TIMESTAMP | Yes | Timestamp of the last update |

---

### Revenue_Metrics

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Metric_ID | UUID | Yes | Primary key; unique identifier for the revenue metric |
| Period | TEXT | Yes | Reporting period: Q1-2026, Jan-2026, FY2026 |
| Metric_Category | TEXT | Yes | Category: Growth, Efficiency, Retention, Pipeline, Profitability |
| Metric_Name | TEXT | Yes | Name of the metric |
| Metric_Value | DECIMAL | Yes | Current measured value |
| Prior_Period_Value | DECIMAL | No | Value from the prior comparable period |
| Period_Change_Percent | DECIMAL | No | Computed: percentage change from prior period |
| Target_Value | DECIMAL | No | Target or benchmark value |
| Attainment_Percent | DECIMAL | No | Computed: Metric_Value divided by Target_Value as a percentage |
| Segment | TEXT | No | Market segment for the metric: Enterprise, Mid-Market, SMB, All |
| Region | TEXT | No | Geographic region for the metric |
| Unit | TEXT | No | Unit of measurement: USD, %, ratio, count, months |
| Trend_Direction | TEXT | No | Trend: Improving, Stable, Declining |
| Benchmark_Industry | DECIMAL | No | Industry benchmark value for comparison |
| Data_Source | TEXT | No | Origin: Calculated, CRM, Finance System |
| Last_Updated | TIMESTAMP | Yes | Timestamp of the last calculation |

---

### Churn_Analysis

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Churn_ID | UUID | Yes | Primary key; unique identifier for the churn analysis record |
| Account | UUID | Yes | Foreign key to Account_Master.Account_ID |
| Churn_Date | DATE | No | Date the account churned or is predicted to churn |
| Churn_Type | TEXT | Yes | Type: Voluntary, Involuntary, Downgrade, Non-Renewal, Logo Loss |
| Churn_Reason_Primary | TEXT | No | Primary reason for churn: Budget, Product Fit, Competitor, Adoption, Support |
| Churn_Reason_Secondary | TEXT | No | Secondary contributing factor |
| ARR_Lost | DECIMAL | No | ARR amount lost due to churn |
| MRR_Lost | DECIMAL | No | MRR amount lost due to churn |
| Tenure_Months | INTEGER | No | Number of months the customer was active before churn |
| Health_Score_At_Churn | DECIMAL | No | Account health score at the time of churn |
| NPS_At_Churn | INTEGER | No | Net Promoter Score at the time of churn |
| Last_Engagement_Days_Before | INTEGER | No | Days since last engagement when churn occurred |
| Win_Back_Probability | DECIMAL | No | AI-predicted probability of winning the account back (0-100) |
| Win_Back_Status | TEXT | No | Status: Not Attempted, In Progress, Won Back, Declined |
| Preventable | TEXT | No | Assessment: Preventable, Partially Preventable, Not Preventable |
| Lessons_Learned | TEXT | No | Notes on what could have been done differently |
| CSM_At_Churn | TEXT | No | CSM assigned at time of churn |
| Cohort | TEXT | No | Original acquisition cohort of the churned account |
| Data_Source | TEXT | No | Origin: CRM, Manual, System Event |
| Last_Modified | TIMESTAMP | Yes | Timestamp of the last update |

---

### Engagement_Log

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Engagement_ID | UUID | Yes | Primary key; unique identifier for the engagement record |
| Account | UUID | Yes | Foreign key to Account_Master.Account_ID |
| Engagement_Date | DATE | Yes | Date the engagement occurred |
| Engagement_Type | TEXT | Yes | Type: QBR, EBR, Check-In, Workshop, Escalation, Training, Support Call |
| Attendees_Internal | TEXT[] | No | Array of internal attendee names or Person_IDs |
| Attendees_Customer | TEXT[] | No | Array of customer attendee names |
| Customer_Seniority | TEXT | No | Highest seniority level present: C-Suite, VP, Director, Manager, IC |
| Topics_Discussed | TEXT | No | Summary of topics covered during the engagement |
| Action_Items | TEXT | No | List of action items generated from the engagement |
| Sentiment | TEXT | No | Overall sentiment: Very Positive, Positive, Neutral, Negative, Very Negative |
| Relationship_Depth_Score | INTEGER | No | Numeric score (1-10) rating the depth of the relationship interaction |
| Next_Steps | TEXT | No | Agreed-upon next steps following the engagement |
| Next_Engagement_Date | DATE | No | Scheduled date for the next engagement |

---

### Task_Manager

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Task_ID | UUID | Yes | Primary key; unique identifier for the task |
| Task_Name | TEXT | Yes | Short description of the task |
| Account | UUID | No | Foreign key to Account_Master.Account_ID (optional for non-account tasks) |
| Owner | TEXT | Yes | Person_ID or name of the task owner |
| Due_Date | DATE | No | Date by which the task should be completed |
| Status | TEXT | Yes | Current status: Open, In Progress, Blocked, Completed, Cancelled |
| Priority | TEXT | No | Priority level: Urgent, High, Medium, Low |
| Linked_Risk | UUID | No | Foreign key to Risk_Register.Risk_ID if task is risk-related |
| Linked_Initiative | UUID | No | Foreign key to related initiative if applicable |
| Source | TEXT | No | How the task was created: Manual, AI-Generated, Engagement, Escalation |
| External_Task_ID | TEXT | No | ID in an external system (e.g., Jira ticket key, Asana task ID) |

---

### Generated_Insights

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Insight_ID | UUID | Yes | Primary key; unique identifier for the generated insight |
| Account | UUID | Yes | Foreign key to Account_Master.Account_ID |
| Owner | TEXT | No | Person_ID or name of the RevOps analyst the insight is generated for |
| Insight_Text | TEXT | Yes | The AI-generated insight in natural language |
| Recommended_Action | TEXT | No | Suggested next action based on the insight |
| Status | TEXT | Yes | Current status: New, Reviewed, Accepted, Dismissed, Acted Upon |
| Date_Generated | TIMESTAMP | Yes | Timestamp when the insight was generated |
| Linked_Metric | UUID | No | Foreign key to Revenue_Metrics.Metric_ID |
| Linked_Risk | UUID | No | Foreign key to related risk if applicable |
| Linked_Initiative | UUID | No | Foreign key to related initiative if applicable |
| Linked_Objective | UUID | No | Foreign key to related strategic objective if applicable |

---

---

## Domain 3: Sales Operations (SalesOps)

15 tables covering the full sales lifecycle: deal management, lead management, opportunity tracking, activity and call logging, prospect intelligence, quotes, proposals, competitor analysis, rep performance, territory assignment, and sales forecasting.

---

### Deal_Master

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Deal_ID | UUID | Yes | Primary key; unique identifier for the deal |
| Account | UUID | Yes | Foreign key to Account_Master.Account_ID |
| Deal_Name | TEXT | Yes | Name or title of the deal |
| Stage | TEXT | Yes | Current stage: Qualification, Discovery, Demo, Proposal, Negotiation, Closed Won, Closed Lost |
| Amount | DECIMAL | Yes | Total deal amount in USD |
| ARR_Amount | DECIMAL | No | Annual recurring component of the deal |
| Probability | DECIMAL | No | Win probability percentage (0-100) |
| Expected_Close_Date | DATE | No | Forecasted close date |
| Actual_Close_Date | DATE | No | Date the deal was actually closed |
| Deal_Type | TEXT | Yes | Type: New Business, Expansion, Renewal, Cross-Sell, Up-Sell |
| Pipeline | TEXT | No | Pipeline name or identifier for multi-pipeline organizations |
| Forecast_Category | TEXT | No | Forecast bucket: Commit, Best Case, Upside, Pipeline, Omitted |
| Source | TEXT | No | Original deal source: Inbound, Outbound, Referral, Partner, Event, PLG |
| Lead_Source | TEXT | No | Specific lead source: Website, Webinar, Cold Call, LinkedIn, Conference |
| Champion | TEXT | No | Name and title of the internal champion at the prospect |
| Economic_Buyer | TEXT | No | Person with budget authority and final decision power |
| Next_Step | TEXT | No | Defined next action to advance the deal |
| Days_In_Stage | INTEGER | No | Computed: number of days in the current stage |
| Total_Days_Open | INTEGER | No | Computed: total days since the deal was created |
| Competitor | TEXT | No | Primary competitor in this deal |
| Win_Loss_Reason | TEXT | No | Reason for win or loss (populated at close) |
| Win_Loss_Detail | TEXT | No | Detailed explanation of the win/loss reason |
| Products | TEXT[] | No | Array of product SKUs or names included |
| Discount_Percent | DECIMAL | No | Discount applied as a percentage |
| Contract_Term_Months | INTEGER | No | Proposed contract duration |
| Decision_Criteria | TEXT | No | Key criteria the buyer is evaluating |
| MEDDPICC_Score | INTEGER | No | Composite MEDDPICC qualification score (0-40) |
| Engagement_Score | DECIMAL | No | Composite engagement activity score (0-100) |
| Owner | TEXT | Yes | Deal owner (Person_ID or name) |
| Created_Date | TIMESTAMP | Yes | Timestamp of deal creation |
| Last_Modified | TIMESTAMP | Yes | Timestamp of the last update |
| Data_Source | TEXT | No | Origin: Salesforce, HubSpot, Pipedrive, Manual |

---

### Lead_Master

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Lead_ID | UUID | Yes | Primary key; unique identifier for the lead |
| First_Name | TEXT | Yes | Lead's first name |
| Last_Name | TEXT | Yes | Lead's last name |
| Email | TEXT | Yes | Lead's email address |
| Phone | TEXT | No | Lead's phone number |
| Company | TEXT | Yes | Company name |
| Title | TEXT | No | Job title |
| Industry | TEXT | No | Industry vertical |
| Company_Size | TEXT | No | Company size bucket: 1-50, 51-200, 201-1000, 1001-5000, 5000+ |
| Annual_Revenue | DECIMAL | No | Company annual revenue estimate in USD |
| Lead_Source | TEXT | Yes | Source: Website, Webinar, Content, Cold Call, Referral, Event, Partner, PLG |
| Lead_Status | TEXT | Yes | Status: New, Contacted, Qualified, MQL, SQL, SAL, Converted, Disqualified |
| Lead_Score | INTEGER | No | Composite lead score based on fit and engagement (0-100) |
| Fit_Score | INTEGER | No | Ideal customer profile fit score (0-50) |
| Engagement_Score | INTEGER | No | Behavioral engagement score (0-50) |
| Campaign_ID | UUID | No | Foreign key to the originating campaign if applicable |
| UTM_Source | TEXT | No | UTM source parameter from the originating web session |
| UTM_Medium | TEXT | No | UTM medium parameter |
| UTM_Campaign | TEXT | No | UTM campaign parameter |
| First_Touch_Date | DATE | No | Date of the lead's first interaction |
| MQL_Date | DATE | No | Date the lead became Marketing Qualified |
| SQL_Date | DATE | No | Date the lead became Sales Qualified |
| Converted_Date | DATE | No | Date the lead was converted to an opportunity |
| Converted_Deal_ID | UUID | No | Foreign key to Deal_Master.Deal_ID upon conversion |
| Assigned_Rep | TEXT | No | Person_ID or name of the assigned sales rep |
| Assigned_SDR | TEXT | No | Person_ID or name of the assigned SDR |
| Region | TEXT | No | Geographic region: NA, EMEA, APAC, LATAM |
| Disqualification_Reason | TEXT | No | Reason for disqualification if applicable |
| Created_Date | TIMESTAMP | Yes | Timestamp of lead creation |
| Last_Modified | TIMESTAMP | Yes | Timestamp of the last update |
| Data_Source | TEXT | No | Origin: HubSpot, Salesforce, Marketo, Manual |

---

### Opportunity_Pipeline

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Opportunity_ID | UUID | Yes | Primary key; unique identifier for the opportunity |
| Deal_ID | UUID | Yes | Foreign key to Deal_Master.Deal_ID |
| Account | UUID | Yes | Foreign key to Account_Master.Account_ID |
| Stage | TEXT | Yes | Current pipeline stage |
| Stage_Entry_Date | DATE | Yes | Date the opportunity entered the current stage |
| Previous_Stage | TEXT | No | Previous pipeline stage |
| Stage_Duration_Days | INTEGER | No | Computed: days spent in the current stage |
| Amount | DECIMAL | Yes | Opportunity amount in USD |
| Weighted_Amount | DECIMAL | No | Computed: Amount multiplied by stage probability |
| Stage_Probability | DECIMAL | No | Default probability for the current stage |
| Override_Probability | DECIMAL | No | Rep-overridden probability if different from stage default |
| Forecast_Category | TEXT | No | Forecast bucket: Commit, Best Case, Pipeline, Omitted |
| Is_Pushed | BOOLEAN | No | Whether the close date has been pushed back |
| Push_Count | INTEGER | No | Number of times the close date has been moved |
| Original_Close_Date | DATE | No | Original expected close date at creation |
| Current_Close_Date | DATE | No | Current expected close date |
| Aging_Flag | TEXT | No | Aging indicator: On Track, Aging, Stale |
| Last_Activity_Date | DATE | No | Date of the most recent activity |
| Activity_Gap_Days | INTEGER | No | Computed: days since Last_Activity_Date |
| Owner | TEXT | Yes | Opportunity owner (Person_ID or name) |
| Last_Modified | TIMESTAMP | Yes | Timestamp of the last update |

---

### Activity_Log

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Activity_ID | UUID | Yes | Primary key; unique identifier for the activity |
| Deal_ID | UUID | No | Foreign key to Deal_Master.Deal_ID |
| Lead_ID | UUID | No | Foreign key to Lead_Master.Lead_ID |
| Account | UUID | No | Foreign key to Account_Master.Account_ID |
| Activity_Type | TEXT | Yes | Type: Email Sent, Email Received, Call, Meeting, Demo, LinkedIn, Chat |
| Activity_Date | TIMESTAMP | Yes | Timestamp of the activity |
| Direction | TEXT | No | Direction: Outbound, Inbound |
| Subject | TEXT | No | Subject line or title of the activity |
| Description | TEXT | No | Details or notes about the activity |
| Duration_Minutes | INTEGER | No | Duration of the activity in minutes |
| Outcome | TEXT | No | Outcome: Connected, Voicemail, No Answer, Replied, Bounced, Attended |
| Sentiment | TEXT | No | Detected sentiment: Positive, Neutral, Negative |
| Contacts_Involved | TEXT[] | No | Array of contact names or emails involved |
| Next_Step | TEXT | No | Follow-up action identified from this activity |
| Logged_By | TEXT | Yes | Person_ID or name of the person who performed the activity |
| Is_Auto_Logged | BOOLEAN | No | Whether the activity was automatically captured |
| Sequence_ID | TEXT | No | ID of the sales sequence or cadence this activity belongs to |
| Sequence_Step | INTEGER | No | Step number within the sequence |
| Data_Source | TEXT | No | Origin: Outreach, Salesloft, CRM, Manual, Email Sync |
| Last_Modified | TIMESTAMP | Yes | Timestamp of the last update |

---

### Prospect_Intelligence

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Intel_ID | UUID | Yes | Primary key; unique identifier for the intelligence record |
| Account | UUID | No | Foreign key to Account_Master.Account_ID |
| Lead_ID | UUID | No | Foreign key to Lead_Master.Lead_ID |
| Company_Name | TEXT | Yes | Company name for the prospect |
| Website | TEXT | No | Company website URL |
| Technographics | JSONB | No | JSON object of identified technologies in use |
| Tech_Stack_Score | INTEGER | No | Fit score based on technology stack alignment (0-100) |
| Firmographic_Score | INTEGER | No | Fit score based on firmographic attributes (0-100) |
| Intent_Signals | TEXT[] | No | Array of identified intent signals (e.g., "researching integration platforms") |
| Intent_Score | INTEGER | No | Composite intent score (0-100) |
| Buying_Stage_Predicted | TEXT | No | AI-predicted buying stage: Research, Evaluation, Decision, Purchase |
| Key_Decision_Makers | JSONB | No | JSON array of identified decision makers with name, title, LinkedIn |
| Org_Chart_Depth | INTEGER | No | Depth of org chart intelligence: 0=None, 1=C-Suite, 2=VP, 3=Director+ |
| Recent_News | TEXT | No | Summary of recent company news relevant to sales outreach |
| Funding_Round | TEXT | No | Most recent funding round: Seed, Series A/B/C/D, IPE, Public |
| Funding_Amount_USD | DECIMAL | No | Amount of most recent funding round |
| Hiring_Signals | TEXT[] | No | Array of relevant hiring signals (e.g., "hiring integration engineers") |
| Competitor_Installed | TEXT[] | No | Array of known competitor products in use |
| Last_Enriched | TIMESTAMP | No | Timestamp of the last data enrichment |
| Data_Source | TEXT | No | Origin: ZoomInfo, Clearbit, LinkedIn, 6sense, Manual |
| Last_Modified | TIMESTAMP | Yes | Timestamp of the last update |

---

### Call_Log

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Call_ID | UUID | Yes | Primary key; unique identifier for the call |
| Deal_ID | UUID | No | Foreign key to Deal_Master.Deal_ID |
| Lead_ID | UUID | No | Foreign key to Lead_Master.Lead_ID |
| Account | UUID | No | Foreign key to Account_Master.Account_ID |
| Call_Date | TIMESTAMP | Yes | Timestamp of the call |
| Call_Type | TEXT | Yes | Type: Discovery, Demo, Follow-Up, Cold Call, Warm Call, Reference |
| Direction | TEXT | Yes | Direction: Outbound, Inbound |
| Duration_Seconds | INTEGER | No | Call duration in seconds |
| Outcome | TEXT | Yes | Outcome: Connected, Voicemail, No Answer, Busy, Wrong Number |
| Talk_Time_Percent | DECIMAL | No | Percentage of the call spent talking versus listening |
| Questions_Asked | INTEGER | No | Number of discovery questions asked |
| Next_Steps_Discussed | BOOLEAN | No | Whether concrete next steps were discussed |
| Sentiment | TEXT | No | Call sentiment: Positive, Neutral, Negative |
| Key_Quotes | TEXT | No | Notable quotes or statements from the call |
| Call_Summary | TEXT | No | AI-generated or manual summary of the call |
| Recording_URL | TEXT | No | URL to the call recording |
| Transcript_Available | BOOLEAN | No | Whether a transcript is available |
| Caller | TEXT | Yes | Person_ID or name of the caller |
| Contact_Reached | TEXT | No | Name or title of the person reached |
| Data_Source | TEXT | No | Origin: Gong, Chorus, Dialpad, RingCentral, Manual |
| Last_Modified | TIMESTAMP | Yes | Timestamp of the last update |

---

### Meeting_Log

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Meeting_ID | UUID | Yes | Primary key; unique identifier for the meeting |
| Deal_ID | UUID | No | Foreign key to Deal_Master.Deal_ID |
| Lead_ID | UUID | No | Foreign key to Lead_Master.Lead_ID |
| Account | UUID | No | Foreign key to Account_Master.Account_ID |
| Meeting_Date | TIMESTAMP | Yes | Scheduled date and time of the meeting |
| Meeting_Type | TEXT | Yes | Type: Discovery, Demo, Technical Deep Dive, Executive Briefing, POC Review, Negotiation |
| Duration_Minutes | INTEGER | No | Duration of the meeting in minutes |
| Status | TEXT | Yes | Status: Scheduled, Completed, No-Show, Cancelled, Rescheduled |
| Attendees_Internal | TEXT[] | No | Array of internal attendees (Person_IDs or names) |
| Attendees_External | TEXT[] | No | Array of external attendees (names and titles) |
| External_Seniority_Max | TEXT | No | Highest seniority level among external attendees: C-Suite, VP, Director, Manager, IC |
| Agenda | TEXT | No | Meeting agenda or objectives |
| Notes | TEXT | No | Meeting notes and key discussion points |
| Action_Items | TEXT[] | No | Array of action items from the meeting |
| Outcome | TEXT | No | Meeting outcome: Positive, Neutral, Negative, Inconclusive |
| Next_Meeting_Date | DATE | No | Date of the scheduled follow-up meeting |
| Organizer | TEXT | Yes | Person who organized the meeting |
| Calendar_Source | TEXT | No | Origin: Google Calendar, Outlook, Calendly, Manual |
| Recording_URL | TEXT | No | URL to the meeting recording |
| Last_Modified | TIMESTAMP | Yes | Timestamp of the last update |

---

### Quote_Master

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Quote_ID | UUID | Yes | Primary key; unique identifier for the quote |
| Deal_ID | UUID | Yes | Foreign key to Deal_Master.Deal_ID |
| Account | UUID | Yes | Foreign key to Account_Master.Account_ID |
| Quote_Number | TEXT | Yes | Human-readable quote number |
| Version | INTEGER | Yes | Quote version number (increments with each revision) |
| Status | TEXT | Yes | Status: Draft, Sent, Viewed, Accepted, Rejected, Expired, Superseded |
| Created_Date | DATE | Yes | Date the quote was created |
| Sent_Date | DATE | No | Date the quote was sent to the prospect |
| Expiration_Date | DATE | No | Date the quote expires |
| Total_Amount | DECIMAL | Yes | Total quoted amount in USD |
| Recurring_Amount | DECIMAL | No | Recurring component of the quote |
| One_Time_Amount | DECIMAL | No | One-time charges in the quote |
| Discount_Percent | DECIMAL | No | Overall discount applied |
| Discount_Amount | DECIMAL | No | Dollar amount of discount |
| Line_Items | JSONB | Yes | Array of quote line items with product, quantity, unit price, amount |
| Contract_Term_Months | INTEGER | No | Proposed contract duration |
| Payment_Terms | TEXT | No | Proposed payment terms |
| Special_Terms | TEXT | No | Any special terms or conditions |
| Approved_By | TEXT | No | Internal approver for non-standard pricing |
| Approval_Status | TEXT | No | Approval status: Not Required, Pending, Approved, Rejected |
| Owner | TEXT | Yes | Quote creator (Person_ID or name) |
| Data_Source | TEXT | No | Origin: CPQ, PandaDoc, Manual |
| Last_Modified | TIMESTAMP | Yes | Timestamp of the last update |

---

### Proposal_Tracker

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Proposal_ID | UUID | Yes | Primary key; unique identifier for the proposal |
| Deal_ID | UUID | Yes | Foreign key to Deal_Master.Deal_ID |
| Account | UUID | Yes | Foreign key to Account_Master.Account_ID |
| Proposal_Name | TEXT | Yes | Title or name of the proposal |
| Proposal_Type | TEXT | Yes | Type: Standard, Custom, RFP Response, POC, SOW |
| Status | TEXT | Yes | Status: Drafting, Internal Review, Sent, Viewed, Accepted, Rejected |
| Created_Date | DATE | Yes | Date the proposal was created |
| Sent_Date | DATE | No | Date the proposal was sent |
| Viewed_Date | DATE | No | Date the proposal was first viewed by the prospect |
| View_Count | INTEGER | No | Total number of times the proposal has been viewed |
| Time_Spent_Viewing_Sec | INTEGER | No | Total time spent viewing the proposal in seconds |
| Pages_Most_Viewed | TEXT | No | Pages or sections with the most view time |
| Accepted_Date | DATE | No | Date the proposal was accepted |
| Rejected_Date | DATE | No | Date the proposal was rejected |
| Document_URL | TEXT | No | URL to the proposal document |
| Owner | TEXT | Yes | Proposal owner (Person_ID or name) |
| Contributors | TEXT[] | No | Array of people who contributed to the proposal |
| Data_Source | TEXT | No | Origin: PandaDoc, Proposify, DocuSign, Manual |
| Last_Modified | TIMESTAMP | Yes | Timestamp of the last update |

---

### Competitor_Intel

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Intel_ID | UUID | Yes | Primary key; unique identifier for the competitive intelligence record |
| Competitor_Name | TEXT | Yes | Name of the competitor |
| Deal_ID | UUID | No | Foreign key to Deal_Master.Deal_ID if from a specific deal |
| Account | UUID | No | Foreign key to Account_Master.Account_ID |
| Category | TEXT | Yes | Intel category: Pricing, Product, Strategy, Win/Loss, Positioning, Partnership |
| Intel_Summary | TEXT | Yes | Summary of the competitive intelligence |
| Source | TEXT | No | Source of intelligence: Win/Loss Interview, Deal Debrief, Public, Partner, Analyst |
| Confidence | TEXT | No | Confidence level: Confirmed, Likely, Rumored |
| Competitor_Strength | TEXT | No | Identified strength of the competitor in this area |
| Competitor_Weakness | TEXT | No | Identified weakness of the competitor |
| Our_Differentiator | TEXT | No | Our differentiation against this competitive point |
| Battle_Card_Section | TEXT | No | Which section of the battle card this intelligence maps to |
| Date_Collected | DATE | Yes | Date the intelligence was collected |
| Valid_Until | DATE | No | Date until which this intelligence is considered current |
| Contributed_By | TEXT | No | Person who contributed this intelligence |
| Data_Source | TEXT | No | Origin: Klue, Crayon, Manual, CRM |
| Last_Modified | TIMESTAMP | Yes | Timestamp of the last update |

---

### Rep_Performance

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Performance_ID | UUID | Yes | Primary key; unique identifier for the performance record |
| Person | UUID | Yes | Foreign key to People_Team.Person_ID |
| Period | TEXT | Yes | Performance period: Q1-2026, Jan-2026, FY2026 |
| Quota | DECIMAL | Yes | Assigned quota for the period in USD |
| Closed_Won | DECIMAL | Yes | Total closed-won amount in the period |
| Attainment_Percent | DECIMAL | No | Computed: Closed_Won divided by Quota as a percentage |
| Pipeline_Generated | DECIMAL | No | Total pipeline value generated in the period |
| Pipeline_Coverage | DECIMAL | No | Computed: pipeline divided by remaining quota gap |
| Deals_Won | INTEGER | No | Number of deals won |
| Deals_Lost | INTEGER | No | Number of deals lost |
| Win_Rate | DECIMAL | No | Computed: Deals_Won divided by total closed deals as a percentage |
| Avg_Deal_Size | DECIMAL | No | Computed: Closed_Won divided by Deals_Won |
| Avg_Sales_Cycle_Days | DECIMAL | No | Average days from opportunity creation to close |
| Activities_Total | INTEGER | No | Total number of logged sales activities |
| Calls_Made | INTEGER | No | Number of calls made |
| Emails_Sent | INTEGER | No | Number of emails sent |
| Meetings_Held | INTEGER | No | Number of meetings held |
| Demos_Given | INTEGER | No | Number of product demos delivered |
| Activity_Score | DECIMAL | No | Composite activity score (0-100) |
| Coaching_Notes | TEXT | No | Manager coaching observations and recommendations |
| Ramp_Status | TEXT | No | Ramp status: Ramping, Fully Ramped, Veteran |
| Start_Date | DATE | No | Rep start date (for ramp calculation) |
| Territory | TEXT | No | Assigned territory |
| Last_Modified | TIMESTAMP | Yes | Timestamp of the last update |

---

### Territory_Assignment

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Assignment_ID | UUID | Yes | Primary key; unique identifier for the territory assignment |
| Person | UUID | Yes | Foreign key to People_Team.Person_ID |
| Territory_Name | TEXT | Yes | Name of the assigned territory |
| Territory_Type | TEXT | Yes | Type: Geographic, Named Account, Industry, Segment, Hybrid |
| Region | TEXT | No | Region: NA, EMEA, APAC, LATAM |
| Segment | TEXT | No | Segment: Enterprise, Mid-Market, SMB |
| Industry_Vertical | TEXT | No | Industry vertical restriction for this assignment |
| Named_Accounts | TEXT[] | No | Array of specific named Account_IDs in this territory |
| Account_Count | INTEGER | No | Total number of accounts in the territory |
| Territory_ARR | DECIMAL | No | Total ARR from the territory |
| Open_Pipeline | DECIMAL | No | Total open pipeline in the territory |
| Quota_Assigned | DECIMAL | No | Quota assigned for this territory |
| Effective_Date | DATE | Yes | Date this assignment became effective |
| End_Date | DATE | No | Date this assignment ended (null if current) |
| Is_Active | BOOLEAN | Yes | Whether this assignment is currently active |
| Assigned_By | TEXT | No | Person who made the territory assignment |
| Last_Modified | TIMESTAMP | Yes | Timestamp of the last update |

---

### Sales_Forecast

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Forecast_ID | UUID | Yes | Primary key; unique identifier for the sales forecast |
| Person | UUID | No | Foreign key to People_Team.Person_ID for individual forecasts |
| Team | TEXT | No | Team or pod name for team-level forecasts |
| Period | TEXT | Yes | Forecast period: Q1-2026, Jan-2026, FY2026 |
| Forecast_Date | DATE | Yes | Date this forecast snapshot was taken |
| Commit | DECIMAL | Yes | Amount the rep or team commits to closing |
| Best_Case | DECIMAL | No | Best-case amount including stretch deals |
| Upside | DECIMAL | No | Upside amount from early-stage high-value deals |
| Pipeline | DECIMAL | No | Total open pipeline for the period |
| Closed_Won_To_Date | DECIMAL | No | Amount already closed-won in the period |
| Gap_To_Commit | DECIMAL | No | Computed: Commit minus Closed_Won_To_Date |
| AI_Predicted_Close | DECIMAL | No | AI-model predicted close amount |
| AI_Confidence | DECIMAL | No | AI model confidence score (0-100) |
| Manager_Override | DECIMAL | No | Manager's override forecast amount |
| Forecast_Vs_Prior_Week | DECIMAL | No | Change in forecast compared to the prior week |
| Notes | TEXT | No | Forecast commentary or call notes |
| Submitted_By | TEXT | No | Person who submitted the forecast |
| Last_Modified | TIMESTAMP | Yes | Timestamp of the last update |

---

### Task_Manager

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Task_ID | UUID | Yes | Primary key; unique identifier for the task |
| Task_Name | TEXT | Yes | Short description of the task |
| Account | UUID | No | Foreign key to Account_Master.Account_ID |
| Owner | TEXT | Yes | Person_ID or name of the task owner |
| Due_Date | DATE | No | Date by which the task should be completed |
| Status | TEXT | Yes | Current status: Open, In Progress, Blocked, Completed, Cancelled |
| Priority | TEXT | No | Priority level: Urgent, High, Medium, Low |
| Linked_Deal | UUID | No | Foreign key to Deal_Master.Deal_ID |
| Linked_Lead | UUID | No | Foreign key to Lead_Master.Lead_ID |
| Source | TEXT | No | How the task was created: Manual, AI-Generated, Sequence, Engagement |
| External_Task_ID | TEXT | No | ID in an external system (e.g., Jira, Asana, CRM task) |

---

### Generated_Insights

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Insight_ID | UUID | Yes | Primary key; unique identifier for the generated insight |
| Account | UUID | No | Foreign key to Account_Master.Account_ID |
| Owner | TEXT | No | Person_ID or name of the rep or manager the insight is for |
| Insight_Text | TEXT | Yes | The AI-generated insight in natural language |
| Recommended_Action | TEXT | No | Suggested next action based on the insight |
| Status | TEXT | Yes | Current status: New, Reviewed, Accepted, Dismissed, Acted Upon |
| Date_Generated | TIMESTAMP | Yes | Timestamp when the insight was generated |
| Linked_Deal | UUID | No | Foreign key to Deal_Master.Deal_ID |
| Linked_Lead | UUID | No | Foreign key to Lead_Master.Lead_ID |
| Linked_Metric | UUID | No | Foreign key to related performance metric |
| Linked_Competitor | UUID | No | Foreign key to Competitor_Intel.Intel_ID |

---

---

## Domain 4: Marketing

15 tables covering the full marketing lifecycle: campaign management, lead source attribution, email campaigns, social campaigns, content management, landing pages, form submissions, website analytics, SEO tracking, ad spend, audience segmentation, funnel tracking, and marketing metrics.

---

### Campaign_Master

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Campaign_ID | UUID | Yes | Primary key; unique identifier for the campaign |
| Campaign_Name | TEXT | Yes | Name of the campaign |
| Campaign_Type | TEXT | Yes | Type: Demand Gen, Brand, ABM, Product Launch, Event, Webinar, Content, Nurture |
| Channel | TEXT | Yes | Primary channel: Email, Paid Search, Paid Social, Organic, Events, Direct Mail, Partner |
| Status | TEXT | Yes | Status: Planning, Active, Paused, Completed, Archived |
| Budget_USD | DECIMAL | No | Allocated budget for the campaign in USD |
| Actual_Spend_USD | DECIMAL | No | Actual spend to date in USD |
| Budget_Remaining_USD | DECIMAL | No | Computed: Budget minus Actual Spend |
| Start_Date | DATE | Yes | Campaign start date |
| End_Date | DATE | No | Campaign end date |
| Target_Audience | TEXT | No | Description of the target audience or ICP |
| Target_Segment | TEXT | No | Target segment: Enterprise, Mid-Market, SMB, All |
| Impressions | BIGINT | No | Total impressions delivered |
| Clicks | INTEGER | No | Total clicks generated |
| CTR | DECIMAL | No | Computed: Click-Through Rate as a percentage |
| Conversions | INTEGER | No | Total conversions (form fills, sign-ups, registrations) |
| Conversion_Rate | DECIMAL | No | Computed: Conversions divided by Clicks as a percentage |
| Leads_Generated | INTEGER | No | Total leads generated by the campaign |
| MQLs_Generated | INTEGER | No | Marketing Qualified Leads generated |
| SQLs_Generated | INTEGER | No | Sales Qualified Leads generated |
| CPL | DECIMAL | No | Computed: Cost Per Lead (Actual_Spend divided by Leads_Generated) |
| CAC | DECIMAL | No | Computed: Customer Acquisition Cost |
| ROI | DECIMAL | No | Computed: Return on Investment as a percentage |
| Attributed_Revenue_USD | DECIMAL | No | Revenue attributed to this campaign |
| Attributed_Pipeline_USD | DECIMAL | No | Pipeline value attributed to this campaign |
| Owner | TEXT | Yes | Campaign owner (Person_ID or name) |
| Linked_Goals | TEXT[] | No | Array of strategic goal IDs this campaign supports |
| Tags | TEXT[] | No | Array of tags for categorization and filtering |
| Data_Source | TEXT | No | Origin: HubSpot, Marketo, Salesforce, Manual |
| Created_Date | TIMESTAMP | Yes | Timestamp of campaign creation |
| Last_Modified | TIMESTAMP | Yes | Timestamp of the last update |

---

### Lead_Source_Attribution

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Attribution_ID | UUID | Yes | Primary key; unique identifier for the attribution record |
| Lead_ID | UUID | Yes | Foreign key to Lead_Master.Lead_ID or Marketing lead record |
| Campaign_ID | UUID | No | Foreign key to Campaign_Master.Campaign_ID |
| Channel | TEXT | Yes | Attribution channel: Organic Search, Paid Search, Paid Social, Email, Referral, Direct, Event |
| Source | TEXT | No | Specific source: Google, LinkedIn, Facebook, Webinar, Conference |
| Medium | TEXT | No | Medium: CPC, Email, Social, Organic, Referral |
| UTM_Source | TEXT | No | UTM source parameter |
| UTM_Medium | TEXT | No | UTM medium parameter |
| UTM_Campaign | TEXT | No | UTM campaign parameter |
| UTM_Content | TEXT | No | UTM content parameter |
| UTM_Term | TEXT | No | UTM term parameter |
| Attribution_Model | TEXT | Yes | Model: First Touch, Last Touch, Linear, U-Shaped, W-Shaped, Time Decay |
| Attribution_Weight | DECIMAL | No | Weight assigned to this touchpoint (0-1) |
| Touchpoint_Date | DATE | Yes | Date of the attributed touchpoint |
| Touchpoint_Type | TEXT | No | Type: Content Download, Webinar Attendance, Demo Request, Form Fill, Ad Click |
| Is_First_Touch | BOOLEAN | No | Whether this is the first touch in the journey |
| Is_Last_Touch | BOOLEAN | No | Whether this is the last touch before conversion |
| Attributed_Revenue | DECIMAL | No | Revenue attributed to this touchpoint |
| Content_Asset_ID | UUID | No | Foreign key to Content_Asset.Asset_ID if applicable |
| Landing_Page_ID | UUID | No | Foreign key to Landing_Page.Page_ID if applicable |
| Data_Source | TEXT | No | Origin: Marketing Automation, Analytics, Manual |
| Last_Modified | TIMESTAMP | Yes | Timestamp of the last update |

---

### Email_Campaign

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Email_ID | UUID | Yes | Primary key; unique identifier for the email campaign |
| Campaign_ID | UUID | No | Foreign key to Campaign_Master.Campaign_ID |
| Email_Name | TEXT | Yes | Name or subject identifier for the email |
| Email_Type | TEXT | Yes | Type: Newsletter, Nurture, Announcement, Promotional, Transactional, Re-Engagement |
| Status | TEXT | Yes | Status: Draft, Scheduled, Sent, Completed |
| Subject_Line | TEXT | Yes | Email subject line |
| Preview_Text | TEXT | No | Email preview/preheader text |
| From_Name | TEXT | No | Sender display name |
| From_Email | TEXT | No | Sender email address |
| Send_Date | TIMESTAMP | No | Date and time the email was sent |
| Audience_Segment | TEXT | No | Target audience segment or list name |
| Recipients_Count | INTEGER | No | Total number of recipients |
| Delivered_Count | INTEGER | No | Number of emails successfully delivered |
| Delivery_Rate | DECIMAL | No | Computed: Delivered divided by Recipients as a percentage |
| Opens | INTEGER | No | Total number of opens |
| Unique_Opens | INTEGER | No | Number of unique recipients who opened |
| Open_Rate | DECIMAL | No | Computed: Unique Opens divided by Delivered as a percentage |
| Clicks | INTEGER | No | Total number of clicks |
| Unique_Clicks | INTEGER | No | Number of unique recipients who clicked |
| Click_Rate | DECIMAL | No | Computed: Unique Clicks divided by Delivered as a percentage |
| Click_To_Open_Rate | DECIMAL | No | Computed: Unique Clicks divided by Unique Opens as a percentage |
| Unsubscribes | INTEGER | No | Number of unsubscribes from this email |
| Unsubscribe_Rate | DECIMAL | No | Computed: Unsubscribes divided by Delivered as a percentage |
| Bounces | INTEGER | No | Number of bounced emails |
| Bounce_Rate | DECIMAL | No | Computed: Bounces divided by Recipients as a percentage |
| Spam_Reports | INTEGER | No | Number of spam reports |
| Conversions | INTEGER | No | Number of conversions attributed to this email |
| Revenue_Attributed | DECIMAL | No | Revenue attributed to this email |
| A_B_Variant | TEXT | No | A/B test variant identifier if applicable |
| Data_Source | TEXT | No | Origin: HubSpot, Mailchimp, SendGrid, Marketo |
| Last_Modified | TIMESTAMP | Yes | Timestamp of the last update |

---

### Social_Campaign

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Social_ID | UUID | Yes | Primary key; unique identifier for the social campaign |
| Campaign_ID | UUID | No | Foreign key to Campaign_Master.Campaign_ID |
| Platform | TEXT | Yes | Social platform: LinkedIn, Twitter/X, Facebook, Instagram, YouTube, TikTok |
| Content_Type | TEXT | Yes | Type: Post, Video, Carousel, Story, Reel, Poll, Live, Ad |
| Status | TEXT | Yes | Status: Draft, Scheduled, Published, Boosted, Archived |
| Published_Date | TIMESTAMP | No | Date and time the content was published |
| Post_URL | TEXT | No | URL to the published post |
| Caption | TEXT | No | Post caption or text content |
| Hashtags | TEXT[] | No | Array of hashtags used |
| Media_Type | TEXT | No | Media type: Image, Video, Document, Link, Text-Only |
| Is_Paid | BOOLEAN | No | Whether this is a paid/boosted post |
| Ad_Spend_USD | DECIMAL | No | Spend allocated to this social post or ad |
| Impressions | BIGINT | No | Total impressions |
| Reach | BIGINT | No | Unique accounts reached |
| Engagements | INTEGER | No | Total engagements (likes, comments, shares, saves) |
| Engagement_Rate | DECIMAL | No | Computed: Engagements divided by Impressions as a percentage |
| Likes | INTEGER | No | Number of likes or reactions |
| Comments | INTEGER | No | Number of comments |
| Shares | INTEGER | No | Number of shares or reposts |
| Saves | INTEGER | No | Number of saves or bookmarks |
| Clicks | INTEGER | No | Number of link clicks |
| Video_Views | INTEGER | No | Number of video views (if video content) |
| Followers_Gained | INTEGER | No | Net followers gained from this post |
| Leads_Generated | INTEGER | No | Leads captured from this post |
| Data_Source | TEXT | No | Origin: Native Platform, Hootsuite, Sprout Social, Buffer |
| Last_Modified | TIMESTAMP | Yes | Timestamp of the last update |

---

### Content_Asset

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Asset_ID | UUID | Yes | Primary key; unique identifier for the content asset |
| Asset_Name | TEXT | Yes | Name or title of the content asset |
| Asset_Type | TEXT | Yes | Type: Blog Post, Whitepaper, eBook, Case Study, Infographic, Video, Webinar, Podcast, Template |
| Status | TEXT | Yes | Status: Ideation, In Progress, Review, Published, Archived |
| Topic | TEXT | No | Primary topic or subject area |
| Topic_Cluster | TEXT | No | Topic cluster for SEO pillar-page strategy |
| Target_Persona | TEXT | No | Target buyer persona |
| Funnel_Stage | TEXT | No | Funnel stage: TOFU (Awareness), MOFU (Consideration), BOFU (Decision) |
| Author | TEXT | No | Content author (Person_ID or name) |
| Published_Date | DATE | No | Date the asset was published |
| Last_Updated | DATE | No | Date the asset was last updated |
| URL | TEXT | No | URL where the asset is hosted |
| Word_Count | INTEGER | No | Word count for text-based assets |
| Total_Views | INTEGER | No | Total page views or downloads |
| Unique_Views | INTEGER | No | Unique visitors or downloaders |
| Downloads | INTEGER | No | Number of downloads (for gated content) |
| Avg_Time_On_Page_Sec | INTEGER | No | Average time spent viewing the asset in seconds |
| Leads_Generated | INTEGER | No | Number of leads generated by this asset |
| Conversion_Rate | DECIMAL | No | Computed: Leads divided by Unique Views as a percentage |
| SEO_Keyword | TEXT | No | Primary SEO keyword targeted |
| Organic_Traffic | INTEGER | No | Organic search traffic to this asset |
| Backlinks | INTEGER | No | Number of external backlinks to this asset |
| Social_Shares | INTEGER | No | Total social media shares |
| Attributed_Revenue | DECIMAL | No | Revenue attributed to this content asset |
| Data_Source | TEXT | No | Origin: CMS, Google Analytics, HubSpot, Manual |
| Last_Modified | TIMESTAMP | Yes | Timestamp of the last update |

---

### Landing_Page

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Page_ID | UUID | Yes | Primary key; unique identifier for the landing page |
| Page_Name | TEXT | Yes | Name or title of the landing page |
| Page_URL | TEXT | Yes | Full URL of the landing page |
| Campaign_ID | UUID | No | Foreign key to Campaign_Master.Campaign_ID |
| Status | TEXT | Yes | Status: Draft, Active, Paused, Archived |
| Page_Type | TEXT | No | Type: Lead Capture, Product, Event Registration, Demo Request, Free Trial |
| Created_Date | DATE | Yes | Date the landing page was created |
| Published_Date | DATE | No | Date the landing page was published |
| Total_Visits | INTEGER | No | Total page visits |
| Unique_Visitors | INTEGER | No | Unique visitors to the page |
| Bounce_Rate | DECIMAL | No | Percentage of visitors who left without interaction |
| Avg_Time_On_Page_Sec | INTEGER | No | Average time spent on the page in seconds |
| Form_Submissions | INTEGER | No | Number of form submissions on this page |
| Conversion_Rate | DECIMAL | No | Computed: Form Submissions divided by Unique Visitors as a percentage |
| A_B_Variant | TEXT | No | A/B test variant identifier |
| A_B_Winner | BOOLEAN | No | Whether this variant was the A/B test winner |
| Traffic_Source_Breakdown | JSONB | No | JSON breakdown of traffic by source (organic, paid, referral, direct) |
| Mobile_Conversion_Rate | DECIMAL | No | Conversion rate for mobile visitors |
| Desktop_Conversion_Rate | DECIMAL | No | Conversion rate for desktop visitors |
| Data_Source | TEXT | No | Origin: Unbounce, Instapage, HubSpot, WordPress |
| Last_Modified | TIMESTAMP | Yes | Timestamp of the last update |

---

### Form_Submission

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Submission_ID | UUID | Yes | Primary key; unique identifier for the form submission |
| Form_Name | TEXT | Yes | Name of the form |
| Page_ID | UUID | No | Foreign key to Landing_Page.Page_ID |
| Campaign_ID | UUID | No | Foreign key to Campaign_Master.Campaign_ID |
| Submission_Date | TIMESTAMP | Yes | Timestamp of the form submission |
| First_Name | TEXT | No | Submitted first name |
| Last_Name | TEXT | No | Submitted last name |
| Email | TEXT | Yes | Submitted email address |
| Phone | TEXT | No | Submitted phone number |
| Company | TEXT | No | Submitted company name |
| Title | TEXT | No | Submitted job title |
| Country | TEXT | No | Submitted country |
| Lead_ID | UUID | No | Foreign key to Lead_Master.Lead_ID if a lead was created |
| Form_Fields | JSONB | No | JSON object of all submitted field names and values |
| Source_URL | TEXT | No | Page URL where the form was submitted |
| Referrer_URL | TEXT | No | Referring URL before the form page |
| UTM_Source | TEXT | No | UTM source parameter from the session |
| UTM_Medium | TEXT | No | UTM medium parameter |
| UTM_Campaign | TEXT | No | UTM campaign parameter |
| Device_Type | TEXT | No | Device type: Desktop, Mobile, Tablet |
| Consent_Given | BOOLEAN | No | Whether the user gave marketing consent |
| Data_Source | TEXT | No | Origin: HubSpot, Marketo, Typeform, Custom |
| Last_Modified | TIMESTAMP | Yes | Timestamp of the last update |

---

### Website_Analytics

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Analytics_ID | UUID | Yes | Primary key; unique identifier for the analytics record |
| Date | DATE | Yes | Date of the analytics measurement |
| Page_Path | TEXT | No | URL path of the page (e.g., /pricing, /blog/article-name) |
| Page_Title | TEXT | No | Title of the page |
| Sessions | INTEGER | Yes | Number of sessions for the period |
| Unique_Visitors | INTEGER | No | Number of unique visitors |
| Pageviews | INTEGER | No | Total pageviews |
| Avg_Session_Duration_Sec | INTEGER | No | Average session duration in seconds |
| Bounce_Rate | DECIMAL | No | Percentage of single-page sessions |
| Pages_Per_Session | DECIMAL | No | Average pages viewed per session |
| New_Vs_Returning | TEXT | No | Visitor type: New, Returning |
| Traffic_Source | TEXT | No | Source: Organic, Paid, Social, Referral, Direct, Email |
| Device_Category | TEXT | No | Device type: Desktop, Mobile, Tablet |
| Browser | TEXT | No | Browser name: Chrome, Safari, Firefox, Edge |
| Country | TEXT | No | Visitor country |
| City | TEXT | No | Visitor city |
| Conversion_Events | INTEGER | No | Number of conversion events tracked |
| Goal_Completions | INTEGER | No | Number of goal completions |
| Revenue_Tracked | DECIMAL | No | Revenue tracked via e-commerce or goal values |
| Exit_Rate | DECIMAL | No | Percentage of exits from this page |
| Scroll_Depth_Avg | DECIMAL | No | Average scroll depth as a percentage |
| Data_Source | TEXT | No | Origin: Google Analytics, Plausible, Mixpanel, PostHog |
| Last_Modified | TIMESTAMP | Yes | Timestamp of the last update |

---

### SEO_Tracker

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| SEO_ID | UUID | Yes | Primary key; unique identifier for the SEO tracking record |
| Keyword | TEXT | Yes | Target keyword or phrase |
| Page_URL | TEXT | No | URL of the ranking page |
| Search_Engine | TEXT | No | Search engine: Google, Bing, Yahoo |
| Country | TEXT | No | Country for the ranking measurement |
| Current_Position | INTEGER | No | Current search engine ranking position |
| Previous_Position | INTEGER | No | Previous ranking position for comparison |
| Position_Change | INTEGER | No | Computed: Previous minus Current position (positive = improvement) |
| Search_Volume_Monthly | INTEGER | No | Estimated monthly search volume for the keyword |
| Keyword_Difficulty | INTEGER | No | Keyword difficulty score (0-100) |
| Click_Through_Rate | DECIMAL | No | Estimated or actual CTR from search results |
| Organic_Clicks | INTEGER | No | Clicks from organic search for this keyword |
| Impressions | INTEGER | No | Search impressions for this keyword |
| Content_Asset_ID | UUID | No | Foreign key to Content_Asset.Asset_ID |
| Topic_Cluster | TEXT | No | Topic cluster this keyword belongs to |
| Intent_Type | TEXT | No | Search intent: Informational, Navigational, Transactional, Commercial |
| Featured_Snippet | BOOLEAN | No | Whether we hold the featured snippet for this keyword |
| Competitors_Ranking | JSONB | No | JSON array of competitor domains and their positions |
| Date_Measured | DATE | Yes | Date the ranking was measured |
| Data_Source | TEXT | No | Origin: Ahrefs, SEMrush, Google Search Console, Moz |
| Last_Modified | TIMESTAMP | Yes | Timestamp of the last update |

---

### Ad_Spend

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Ad_ID | UUID | Yes | Primary key; unique identifier for the ad spend record |
| Campaign_ID | UUID | No | Foreign key to Campaign_Master.Campaign_ID |
| Platform | TEXT | Yes | Ad platform: Google Ads, LinkedIn Ads, Facebook Ads, Twitter Ads, Bing Ads, Display |
| Ad_Group | TEXT | No | Ad group or ad set name |
| Ad_Name | TEXT | No | Specific ad name or creative identifier |
| Ad_Type | TEXT | No | Ad type: Search, Display, Video, Carousel, Sponsored Content, InMail |
| Date | DATE | Yes | Date of the spend measurement |
| Spend_USD | DECIMAL | Yes | Amount spent in USD for this date |
| Impressions | BIGINT | No | Number of impressions served |
| Clicks | INTEGER | No | Number of clicks received |
| CTR | DECIMAL | No | Computed: Click-Through Rate as a percentage |
| CPC | DECIMAL | No | Computed: Cost Per Click |
| CPM | DECIMAL | No | Computed: Cost Per Thousand Impressions |
| Conversions | INTEGER | No | Number of conversions attributed |
| Conversion_Rate | DECIMAL | No | Computed: Conversions divided by Clicks as a percentage |
| CPA | DECIMAL | No | Computed: Cost Per Acquisition |
| ROAS | DECIMAL | No | Computed: Return on Ad Spend |
| Revenue_Attributed | DECIMAL | No | Revenue attributed to this ad spend |
| Quality_Score | INTEGER | No | Platform quality or relevance score (if available) |
| Target_Audience | TEXT | No | Target audience or targeting criteria description |
| Bid_Strategy | TEXT | No | Bidding strategy: Manual CPC, Target CPA, Maximize Conversions, Target ROAS |
| Data_Source | TEXT | No | Origin: Google Ads, LinkedIn, Facebook Ads Manager, Manual |
| Last_Modified | TIMESTAMP | Yes | Timestamp of the last update |

---

### Audience_Segment

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Segment_ID | UUID | Yes | Primary key; unique identifier for the audience segment |
| Segment_Name | TEXT | Yes | Name of the audience segment |
| Segment_Type | TEXT | Yes | Type: Demographic, Behavioral, Firmographic, Technographic, Intent, Custom |
| Description | TEXT | No | Description of the segment and its characteristics |
| Criteria | JSONB | Yes | JSON object defining the segment criteria and rules |
| Size | INTEGER | No | Current number of contacts or accounts in the segment |
| Size_Change_30D | INTEGER | No | Change in segment size over the last 30 days |
| Avg_Engagement_Score | DECIMAL | No | Average engagement score of segment members (0-100) |
| Conversion_Rate | DECIMAL | No | Conversion rate for this segment |
| Revenue_Per_Member | DECIMAL | No | Average revenue per segment member |
| Top_Channels | TEXT[] | No | Array of most effective channels for this segment |
| Campaigns_Active | INTEGER | No | Number of active campaigns targeting this segment |
| Overlap_Segments | TEXT[] | No | Array of Segment_IDs that share significant overlap |
| Platform_Synced | TEXT[] | No | Array of platforms this segment is synced to (Google, LinkedIn, Facebook) |
| Created_Date | DATE | Yes | Date the segment was created |
| Last_Refreshed | TIMESTAMP | No | Timestamp of the last segment membership refresh |
| Owner | TEXT | No | Segment owner (Person_ID or name) |
| Data_Source | TEXT | No | Origin: CDP, Marketing Automation, Manual |
| Last_Modified | TIMESTAMP | Yes | Timestamp of the last update |

---

### Funnel_Stage

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Funnel_ID | UUID | Yes | Primary key; unique identifier for the funnel record |
| Period | TEXT | Yes | Reporting period: Q1-2026, Jan-2026, Weekly-2026-W10 |
| Stage_Name | TEXT | Yes | Funnel stage: Visitor, Lead, MQL, SQL, SAL, Opportunity, Closed Won |
| Stage_Order | INTEGER | Yes | Numeric order of the stage in the funnel (1 = top) |
| Count | INTEGER | Yes | Number of entities at this stage in the period |
| Prior_Period_Count | INTEGER | No | Count from the prior comparable period |
| Period_Change_Percent | DECIMAL | No | Computed: percentage change from prior period |
| Conversion_To_Next | DECIMAL | No | Conversion rate to the next stage as a percentage |
| Avg_Time_In_Stage_Days | DECIMAL | No | Average time spent in this stage before progressing |
| Velocity | DECIMAL | No | Rate of flow through this stage (entities per day) |
| Drop_Off_Rate | DECIMAL | No | Percentage of entities that exit the funnel at this stage |
| Channel_Breakdown | JSONB | No | JSON breakdown of stage counts by channel |
| Segment_Breakdown | JSONB | No | JSON breakdown of stage counts by segment |
| Revenue_At_Stage | DECIMAL | No | Total revenue potential at this stage |
| Target_Count | INTEGER | No | Target count for this stage |
| Attainment_Percent | DECIMAL | No | Computed: Count divided by Target as a percentage |
| Data_Source | TEXT | No | Origin: CRM, Marketing Automation, Calculated |
| Last_Modified | TIMESTAMP | Yes | Timestamp of the last update |

---

### Marketing_Metrics

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Metric_ID | UUID | Yes | Primary key; unique identifier for the marketing metric |
| Period | TEXT | Yes | Reporting period: Q1-2026, Jan-2026, FY2026 |
| Metric_Category | TEXT | Yes | Category: Demand Gen, Brand, Content, Digital, Events, ABM |
| Metric_Name | TEXT | Yes | Name of the metric (e.g., "Website Visitors", "MQL Volume", "CAC") |
| Metric_Value | DECIMAL | Yes | Current measured value |
| Prior_Period_Value | DECIMAL | No | Value from the prior comparable period |
| Period_Change_Percent | DECIMAL | No | Computed: percentage change from prior period |
| Target_Value | DECIMAL | No | Target or benchmark value |
| Attainment_Percent | DECIMAL | No | Computed: Metric_Value divided by Target_Value as a percentage |
| Channel | TEXT | No | Channel associated with the metric |
| Segment | TEXT | No | Segment associated with the metric |
| Unit | TEXT | No | Unit of measurement: count, USD, %, ratio, days |
| Trend_Direction | TEXT | No | Trend: Improving, Stable, Declining |
| Benchmark_Industry | DECIMAL | No | Industry benchmark for comparison |
| Notes | TEXT | No | Commentary or context for the metric |
| Data_Source | TEXT | No | Origin: Calculated, Marketing Automation, Analytics, Manual |
| Last_Modified | TIMESTAMP | Yes | Timestamp of the last update |

---

### Task_Manager

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Task_ID | UUID | Yes | Primary key; unique identifier for the task |
| Task_Name | TEXT | Yes | Short description of the task |
| Account | UUID | No | Foreign key to Account_Master.Account_ID (optional) |
| Owner | TEXT | Yes | Person_ID or name of the task owner |
| Due_Date | DATE | No | Date by which the task should be completed |
| Status | TEXT | Yes | Current status: Open, In Progress, Blocked, Completed, Cancelled |
| Priority | TEXT | No | Priority level: Urgent, High, Medium, Low |
| Linked_Campaign | UUID | No | Foreign key to Campaign_Master.Campaign_ID |
| Linked_Content | UUID | No | Foreign key to Content_Asset.Asset_ID |
| Source | TEXT | No | How the task was created: Manual, AI-Generated, Campaign Calendar, Brief |
| External_Task_ID | TEXT | No | ID in an external system (e.g., Asana, Monday, Jira) |

---

### Generated_Insights

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Insight_ID | UUID | Yes | Primary key; unique identifier for the generated insight |
| Account | UUID | No | Foreign key to Account_Master.Account_ID (optional for non-account insights) |
| Owner | TEXT | No | Person_ID or name of the marketer the insight is for |
| Insight_Text | TEXT | Yes | The AI-generated insight in natural language |
| Recommended_Action | TEXT | No | Suggested next action based on the insight |
| Status | TEXT | Yes | Current status: New, Reviewed, Accepted, Dismissed, Acted Upon |
| Date_Generated | TIMESTAMP | Yes | Timestamp when the insight was generated |
| Linked_Campaign | UUID | No | Foreign key to Campaign_Master.Campaign_ID |
| Linked_Content | UUID | No | Foreign key to Content_Asset.Asset_ID |
| Linked_Metric | UUID | No | Foreign key to Marketing_Metrics.Metric_ID |
| Linked_Segment | UUID | No | Foreign key to Audience_Segment.Segment_ID |

---

*End of Part 1 — Domains 1-4. Part 2 will cover Domains 5-8, and Part 3 will cover Domains 9-12.*
