# Spine Domain Schemas -- PART 3 (Domains 8--10)

> **Architecture v3.6 LOCKED** | Last Updated: 2026-03-11
>
> Field-level schema definitions for the Spine SSOT layer.
> Covers Domain 8 (People & Culture / HR), Domain 9 (Engineering / Tech), and Domain 10 (Personal Workspace).
> See PART 1 (Domains 1--3) and PART 2 (Domains 4--7) for earlier domains.

---

## Domain 8: People & Culture (HR)

15 entity tables covering the full employee lifecycle -- hiring, onboarding, performance, compensation, engagement, and workforce planning.

---

### Employee_Master

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Employee_ID | UUID | Yes | Unique identifier for the employee record |
| Full_Name | VARCHAR(200) | Yes | Employee legal full name |
| Email | VARCHAR(255) | Yes | Primary work email address |
| Personal_Email | VARCHAR(255) | No | Personal email address for offboarding continuity |
| Phone | VARCHAR(30) | No | Primary phone number |
| Department | VARCHAR(100) | Yes | Department the employee belongs to |
| Team | VARCHAR(100) | No | Specific team within the department |
| Role | VARCHAR(100) | Yes | Functional role (e.g., Software Engineer, Account Executive) |
| Title | VARCHAR(150) | Yes | Official job title |
| Employment_Type | ENUM | Yes | Type of employment: full_time, part_time, contractor, intern |
| Status | ENUM | Yes | Current employment status: active, on_leave, terminated, resigned |
| Manager_ID | UUID | No | FK to Employee_Master for the direct manager |
| Manager_Name | VARCHAR(200) | No | Denormalized manager full name for display |
| Start_Date | DATE | Yes | Date the employee started employment |
| End_Date | DATE | No | Date employment ended; null if currently active |
| Tenure_Months | INTEGER | No | Calculated months of tenure from Start_Date |
| Location | VARCHAR(150) | No | Office location or city of residence |
| Country | VARCHAR(80) | Yes | Country of employment for compliance |
| Office | VARCHAR(100) | No | Specific office name or code |
| Remote_Status | ENUM | Yes | Work arrangement: office, hybrid, remote |
| Compensation_Band | VARCHAR(20) | No | Internal compensation band or level code |
| Annual_Salary | DECIMAL(12,2) | No | Current annual base salary |
| Currency | VARCHAR(3) | No | ISO 4217 currency code for salary |
| Stock_Options | INTEGER | No | Number of stock options or equity units granted |
| Last_Promotion_Date | DATE | No | Date of the most recent promotion |
| Performance_Rating | DECIMAL(3,1) | No | Most recent performance rating (1.0--5.0) |
| Skills | JSONB | No | Array of skill tags and proficiency levels |
| Certifications | JSONB | No | Array of professional certifications with dates |
| Emergency_Contact | JSONB | No | Emergency contact details (name, phone, relationship) |
| Source_System | VARCHAR(50) | No | Originating HR system (e.g., BambooHR, Workday) |
| Created_Date | TIMESTAMPTZ | Yes | Timestamp when the record was created |
| Last_Modified | TIMESTAMPTZ | Yes | Timestamp of the most recent update |

---

### Candidate_Pipeline

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Candidate_ID | UUID | Yes | Unique identifier for the candidate |
| Full_Name | VARCHAR(200) | Yes | Candidate full name |
| Email | VARCHAR(255) | Yes | Candidate email address |
| Phone | VARCHAR(30) | No | Candidate phone number |
| LinkedIn_URL | VARCHAR(500) | No | Link to the candidate LinkedIn profile |
| Resume_URL | VARCHAR(500) | No | Link to the uploaded resume file |
| Source | ENUM | Yes | How the candidate entered the pipeline: referral, linkedin, job_board, careers_page, agency, internal |
| Job_Posting_ID | UUID | Yes | FK to Job_Posting this candidate applied to |
| Stage | ENUM | Yes | Current pipeline stage: applied, screening, phone_screen, interview, technical, onsite, offer, hired, rejected, withdrawn |
| Applied_Date | DATE | Yes | Date the candidate applied or was sourced |
| Stage_Updated_Date | TIMESTAMPTZ | Yes | Timestamp when the stage last changed |
| Days_In_Stage | INTEGER | No | Calculated days spent in the current stage |
| Recruiter | VARCHAR(200) | No | Name of the assigned recruiter |
| Hiring_Manager | VARCHAR(200) | No | Name of the hiring manager for this role |
| Overall_Score | DECIMAL(3,1) | No | Weighted overall assessment score (1.0--5.0) |
| Culture_Fit_Score | DECIMAL(3,1) | No | Culture fit assessment score (1.0--5.0) |
| Technical_Score | DECIMAL(3,1) | No | Technical assessment score (1.0--5.0) |
| Experience_Years | DECIMAL(4,1) | No | Total years of relevant experience |
| Current_Company | VARCHAR(200) | No | Candidate current or most recent employer |
| Current_Title | VARCHAR(150) | No | Candidate current job title |
| Expected_Salary | DECIMAL(12,2) | No | Candidate stated salary expectation |
| Rejection_Reason | VARCHAR(500) | No | Reason for rejection if stage is rejected |
| Notes | TEXT | No | Free-text recruiter or hiring manager notes |

---

### Job_Posting

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Posting_ID | UUID | Yes | Unique identifier for the job posting |
| Title | VARCHAR(200) | Yes | Job title as displayed on the posting |
| Department | VARCHAR(100) | Yes | Department the role belongs to |
| Team | VARCHAR(100) | No | Specific team within the department |
| Location | VARCHAR(150) | No | Office location or geographic requirement |
| Remote_Eligible | BOOLEAN | Yes | Whether the role allows remote work |
| Employment_Type | ENUM | Yes | Type of employment: full_time, part_time, contractor, intern |
| Seniority_Level | ENUM | Yes | Seniority tier: entry, mid, senior, lead, director, vp, c_level |
| Description | TEXT | Yes | Full job description and responsibilities |
| Requirements | TEXT | Yes | Required qualifications and experience |
| Nice_To_Haves | TEXT | No | Preferred but not required qualifications |
| Salary_Range_Min | DECIMAL(12,2) | No | Minimum of the posted salary range |
| Salary_Range_Max | DECIMAL(12,2) | No | Maximum of the posted salary range |
| Currency | VARCHAR(3) | No | ISO 4217 currency code for salary range |
| Status | ENUM | Yes | Posting lifecycle state: draft, open, on_hold, filled, cancelled |
| Posted_Date | DATE | No | Date the posting went live |
| Close_Date | DATE | No | Date the posting was closed |
| Hiring_Manager | VARCHAR(200) | Yes | Name of the hiring manager |
| Recruiter | VARCHAR(200) | No | Assigned recruiter name |
| Applicant_Count | INTEGER | No | Total number of applicants received |
| Source_System | VARCHAR(50) | No | Originating ATS (e.g., Greenhouse, Lever) |

---

### Interview_Log

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Interview_ID | UUID | Yes | Unique identifier for the interview |
| Candidate_ID | UUID | Yes | FK to Candidate_Pipeline |
| Job_Posting_ID | UUID | Yes | FK to Job_Posting |
| Interview_Type | ENUM | Yes | Format of the interview: phone_screen, technical, behavioral, culture, panel, executive |
| Interviewer_Name | VARCHAR(200) | Yes | Full name of the interviewer |
| Interviewer_Email | VARCHAR(255) | No | Email of the interviewer |
| Scheduled_Date | TIMESTAMPTZ | Yes | Scheduled date and time of the interview |
| Duration_Minutes | INTEGER | No | Planned or actual duration in minutes |
| Status | ENUM | Yes | Interview status: scheduled, completed, cancelled, no_show |
| Overall_Rating | INTEGER | No | Interviewer rating of the candidate (1--5) |
| Strengths | TEXT | No | Key strengths observed during the interview |
| Concerns | TEXT | No | Concerns or red flags noted |
| Recommendation | ENUM | No | Interviewer recommendation: strong_yes, yes, neutral, no, strong_no |
| Feedback_Notes | TEXT | No | Detailed written feedback from the interviewer |
| Scorecard_URL | VARCHAR(500) | No | Link to the completed interview scorecard |
| Decision | VARCHAR(200) | No | Final decision tied to this interview round |
| Follow_Up_Required | BOOLEAN | No | Whether a follow-up action is needed |
| Submitted_Date | TIMESTAMPTZ | No | Timestamp when the feedback was submitted |

---

### Onboarding_Checklist

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Checklist_ID | UUID | Yes | Unique identifier for the checklist item |
| Employee_ID | UUID | Yes | FK to Employee_Master for the new hire |
| Task_Name | VARCHAR(300) | Yes | Name of the onboarding task |
| Category | ENUM | Yes | Task category: it_setup, hr_paperwork, team_intro, training, access_provisioning, compliance |
| Status | ENUM | Yes | Task status: pending, in_progress, completed, blocked |
| Assigned_To | VARCHAR(200) | Yes | Person responsible for completing the task |
| Due_Date | DATE | Yes | Date by which the task should be completed |
| Completed_Date | DATE | No | Actual date the task was completed |
| Priority | VARCHAR(20) | No | Priority level (high, medium, low) |
| Dependencies | JSONB | No | Array of Checklist_IDs that must be completed first |
| Notes | TEXT | No | Additional context or instructions |
| Template_ID | UUID | No | FK to the onboarding template this task was generated from |
| Day_Number | INTEGER | No | Target day number in the onboarding schedule (e.g., Day 1, Day 30) |
| Buddy_Assigned | VARCHAR(200) | No | Name of the assigned onboarding buddy |
| Manager_Verified | BOOLEAN | No | Whether the manager has verified task completion |
| Last_Updated | TIMESTAMPTZ | Yes | Timestamp of the most recent update |

---

### Performance_Review

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Review_ID | UUID | Yes | Unique identifier for the review |
| Employee_ID | UUID | Yes | FK to Employee_Master |
| Review_Period | VARCHAR(30) | Yes | Review period label (e.g., 2025-H2, Q4-2025) |
| Review_Type | ENUM | Yes | Type of review: annual, mid_year, quarterly, probation, pip |
| Self_Rating | DECIMAL(3,1) | No | Employee self-assessment rating (1.0--5.0) |
| Manager_Rating | DECIMAL(3,1) | No | Manager assessment rating (1.0--5.0) |
| Final_Rating | DECIMAL(3,1) | No | Calibrated final rating (1.0--5.0) |
| Rating_Label | ENUM | No | Human-readable rating: exceptional, exceeds, meets, below, unsatisfactory |
| Goals_Met_Percent | DECIMAL(5,2) | No | Percentage of goals met during the review period |
| Strengths | TEXT | No | Key strengths identified during the review |
| Development_Areas | TEXT | No | Areas for growth and development |
| Key_Accomplishments | TEXT | No | Notable achievements during the period |
| Goals_Next_Period | TEXT | No | Goals set for the upcoming review period |
| Promotion_Recommended | BOOLEAN | No | Whether the manager recommends promotion |
| Compensation_Change_Recommended | BOOLEAN | No | Whether a compensation adjustment is recommended |
| Manager_ID | UUID | Yes | FK to Employee_Master for the reviewing manager |
| Calibration_Group | VARCHAR(100) | No | Calibration group or committee name |
| Status | ENUM | Yes | Review workflow state: self_review, manager_review, calibration, finalized |
| Due_Date | DATE | Yes | Deadline for completing the review |
| Completed_Date | DATE | No | Date the review was finalized |

---

### Compensation_Record

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Comp_ID | UUID | Yes | Unique identifier for the compensation record |
| Employee_ID | UUID | Yes | FK to Employee_Master |
| Effective_Date | DATE | Yes | Date the compensation change takes effect |
| Comp_Type | ENUM | Yes | Type of compensation event: base_salary, bonus, stock_grant, commission, adjustment |
| Amount | DECIMAL(12,2) | Yes | Monetary amount of the compensation event |
| Currency | VARCHAR(3) | Yes | ISO 4217 currency code |
| Frequency | ENUM | Yes | Payment frequency: annual, monthly, one_time, quarterly |
| Reason | ENUM | Yes | Reason for the change: hire, promotion, merit, equity_adjustment, market_adjustment, retention |
| Previous_Amount | DECIMAL(12,2) | No | Amount before this change (null for new hires) |
| Change_Percent | DECIMAL(5,2) | No | Percentage change from previous amount |
| Approved_By | VARCHAR(200) | Yes | Name of the person who approved the change |
| Approval_Date | DATE | Yes | Date approval was granted |
| Comp_Band | VARCHAR(20) | No | Compensation band or level code after this change |
| Compa_Ratio | DECIMAL(4,2) | No | Ratio of salary to band midpoint (1.00 = at midpoint) |
| Stock_Vesting_Schedule | VARCHAR(100) | No | Vesting schedule description (e.g., 4-year with 1-year cliff) |
| Equity_Shares | INTEGER | No | Number of equity shares or units in this grant |
| Cliff_Date | DATE | No | Date when the first vesting cliff is reached |
| Notes | TEXT | No | Additional context or justification |

---

### Leave_Record

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Leave_ID | UUID | Yes | Unique identifier for the leave request |
| Employee_ID | UUID | Yes | FK to Employee_Master |
| Leave_Type | ENUM | Yes | Category of leave: vacation, sick, personal, parental, bereavement, sabbatical, unpaid |
| Start_Date | DATE | Yes | First day of the leave period |
| End_Date | DATE | Yes | Last day of the leave period |
| Days_Requested | DECIMAL(4,1) | Yes | Number of days requested (supports half-days) |
| Days_Approved | DECIMAL(4,1) | No | Number of days actually approved |
| Status | ENUM | Yes | Request status: pending, approved, rejected, cancelled |
| Approved_By | VARCHAR(200) | No | Name of the person who approved the leave |
| Reason | TEXT | No | Employee-provided reason for the leave |
| Balance_Before | DECIMAL(5,1) | No | Leave balance before this request |
| Balance_After | DECIMAL(5,1) | No | Leave balance after this request is applied |
| Accrual_Year | INTEGER | No | Fiscal or calendar year for accrual tracking |
| Carryover_Days | DECIMAL(4,1) | No | Days carried over from the previous accrual year |
| Policy_Name | VARCHAR(100) | No | Name of the leave policy applied |
| Notes | TEXT | No | Additional notes or context |

---

### Training_Program

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Training_ID | UUID | Yes | Unique identifier for the training program |
| Program_Name | VARCHAR(300) | Yes | Name of the training program |
| Category | ENUM | Yes | Training category: technical, leadership, compliance, onboarding, certification, soft_skills |
| Description | TEXT | No | Detailed description of the program content |
| Format | ENUM | Yes | Delivery format: online, classroom, workshop, self_paced, mentor |
| Duration_Hours | DECIMAL(6,1) | No | Total duration of the program in hours |
| Provider | VARCHAR(200) | No | External training provider or internal team |
| Cost_Per_Person_USD | DECIMAL(10,2) | No | Cost per participant in USD |
| Status | ENUM | Yes | Program status: planned, in_progress, completed, cancelled |
| Start_Date | DATE | No | Program start date |
| End_Date | DATE | No | Program end date |
| Enrolled_Count | INTEGER | No | Number of employees enrolled |
| Completed_Count | INTEGER | No | Number of employees who completed the program |
| Completion_Rate_Percent | DECIMAL(5,2) | No | Percentage of enrolled employees who completed |
| Avg_Score | DECIMAL(5,2) | No | Average assessment or satisfaction score |
| Certification_Earned | VARCHAR(200) | No | Name of the certification earned upon completion |
| Mandatory | BOOLEAN | Yes | Whether this training is mandatory for target employees |
| Department | VARCHAR(100) | No | Target department; null if company-wide |

---

### Team_Structure

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Team_ID | UUID | Yes | Unique identifier for the team |
| Team_Name | VARCHAR(200) | Yes | Display name of the team |
| Department | VARCHAR(100) | Yes | Department the team belongs to |
| Parent_Team_ID | UUID | No | FK to Team_Structure for hierarchical nesting |
| Team_Lead_ID | UUID | No | FK to Employee_Master for the team lead |
| Team_Lead_Name | VARCHAR(200) | No | Denormalized team lead full name |
| Headcount | INTEGER | No | Current number of team members |
| Open_Positions | INTEGER | No | Number of unfilled positions on the team |
| Avg_Tenure_Months | DECIMAL(5,1) | No | Average tenure of team members in months |
| Avg_Performance_Rating | DECIMAL(3,1) | No | Average performance rating across team members |
| Attrition_Rate_Percent | DECIMAL(5,2) | No | Annualized attrition rate for the team |
| Diversity_Score | DECIMAL(4,2) | No | Composite diversity index (0.00--1.00) |
| Budget_USD | DECIMAL(14,2) | No | Annual team budget in USD |
| Cost_Center | VARCHAR(50) | No | Cost center code for financial tracking |
| Created_Date | TIMESTAMPTZ | Yes | Timestamp when the team record was created |
| Last_Updated | TIMESTAMPTZ | Yes | Timestamp of the most recent update |

---

### Engagement_Survey

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Survey_ID | UUID | Yes | Unique identifier for the survey |
| Survey_Name | VARCHAR(300) | Yes | Display name of the survey |
| Survey_Type | ENUM | Yes | Type of survey: pulse, annual, onboarding, exit, ad_hoc |
| Period | VARCHAR(30) | Yes | Period the survey covers (e.g., Q1-2026, 2025-Annual) |
| Status | ENUM | Yes | Survey lifecycle state: draft, active, closed, analyzed |
| Sent_Date | DATE | No | Date the survey was distributed |
| Close_Date | DATE | No | Date the survey stopped accepting responses |
| Total_Recipients | INTEGER | No | Number of employees the survey was sent to |
| Responses_Received | INTEGER | No | Number of completed responses |
| Response_Rate_Percent | DECIMAL(5,2) | No | Percentage of recipients who responded |
| Overall_Score | DECIMAL(4,2) | No | Aggregate engagement score (e.g., 1.00--5.00) |
| eNPS | INTEGER | No | Employee Net Promoter Score (-100 to 100) |
| Top_Strength_Category | VARCHAR(100) | No | Highest-scoring survey category |
| Top_Concern_Category | VARCHAR(100) | No | Lowest-scoring survey category |
| Department_Breakdown | JSONB | No | Per-department scores and response rates |
| Action_Items | JSONB | No | Array of follow-up actions derived from results |
| Owner | VARCHAR(200) | Yes | Person responsible for the survey and follow-up |
| Last_Updated | TIMESTAMPTZ | Yes | Timestamp of the most recent update |

---

### Headcount_Plan

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Plan_ID | UUID | Yes | Unique identifier for the headcount plan entry |
| Department | VARCHAR(100) | Yes | Department covered by this plan |
| Team | VARCHAR(100) | No | Specific team within the department |
| Fiscal_Year | INTEGER | Yes | Fiscal year for the plan |
| Fiscal_Quarter | VARCHAR(5) | No | Fiscal quarter (Q1, Q2, Q3, Q4) if quarterly plan |
| Planned_Headcount | INTEGER | Yes | Target headcount for the period |
| Current_Headcount | INTEGER | No | Actual headcount at time of last update |
| Open_Positions | INTEGER | No | Number of approved but unfilled positions |
| Filled_This_Quarter | INTEGER | No | Number of positions filled in the current quarter |
| Avg_Time_To_Fill_Days | DECIMAL(5,1) | No | Average days to fill a position in this department |
| Budget_Allocated_USD | DECIMAL(14,2) | No | Total compensation budget allocated |
| Budget_Spent_USD | DECIMAL(14,2) | No | Compensation budget spent to date |
| Attrition_Forecast | DECIMAL(5,2) | No | Forecasted attrition rate as a percentage |
| Net_Growth | INTEGER | No | Net headcount change (hires minus departures) |
| Approval_Status | ENUM | Yes | Plan approval state: draft, submitted, approved, frozen |
| Owner | VARCHAR(200) | Yes | Person responsible for this headcount plan |

---

### HR_Metrics

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Metric_ID | UUID | Yes | Unique identifier for the metrics snapshot |
| Period | VARCHAR(30) | Yes | Period label (e.g., 2026-Q1, 2026-02) |
| Period_Type | ENUM | Yes | Granularity of the period: weekly, monthly, quarterly, annual |
| Total_Headcount | INTEGER | Yes | Total active employee count at period end |
| New_Hires | INTEGER | No | Number of new hires during the period |
| Terminations | INTEGER | No | Total terminations during the period |
| Voluntary_Attrition_Rate | DECIMAL(5,2) | No | Voluntary attrition rate as a percentage |
| Involuntary_Attrition_Rate | DECIMAL(5,2) | No | Involuntary attrition rate as a percentage |
| Avg_Time_To_Fill_Days | DECIMAL(5,1) | No | Average days to fill open positions |
| Offer_Acceptance_Rate | DECIMAL(5,2) | No | Percentage of offers accepted by candidates |
| Avg_Tenure_Months | DECIMAL(5,1) | No | Average employee tenure in months |
| Training_Hours_Per_Employee | DECIMAL(5,1) | No | Average training hours per employee in the period |
| Engagement_Score | DECIMAL(4,2) | No | Latest aggregate engagement survey score |
| eNPS | INTEGER | No | Employee Net Promoter Score (-100 to 100) |
| Diversity_Index | DECIMAL(4,2) | No | Composite diversity index (0.00--1.00) |
| Compensation_Competitiveness | DECIMAL(4,2) | No | Ratio of avg comp to market median (1.00 = at market) |
| Open_Positions | INTEGER | No | Number of open positions at period end |
| Health_Status | ENUM | Yes | Overall HR health: green, yellow, red |

---

### Task_Manager

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Task_ID | UUID | Yes | Unique identifier for the task |
| Task_Name | VARCHAR(500) | Yes | Short description of the task |
| Account | VARCHAR(200) | No | Related account or department name |
| Owner | VARCHAR(200) | Yes | Person responsible for completing the task |
| Due_Date | DATE | No | Target completion date |
| Status | ENUM | Yes | Task status: open, in_progress, completed, cancelled |
| Priority | ENUM | No | Priority level: critical, high, medium, low |
| Linked_Risk | UUID | No | FK to a related risk record |
| Linked_Initiative | UUID | No | FK to a related initiative or project |
| Source | VARCHAR(100) | No | Origin of the task (e.g., review_cycle, survey_action, manual) |
| External_Task_ID | VARCHAR(200) | No | ID in the external task management system |

---

### Generated_Insights

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Insight_ID | UUID | Yes | Unique identifier for the insight |
| Account | VARCHAR(200) | No | Related account or department name |
| Owner | VARCHAR(200) | No | Person the insight is relevant to |
| Insight_Text | TEXT | Yes | AI-generated insight description |
| Recommended_Action | TEXT | No | Suggested next step based on the insight |
| Status | ENUM | Yes | Insight state: new, viewed, acted_on, dismissed |
| Date_Generated | TIMESTAMPTZ | Yes | Timestamp when the insight was generated |
| Linked_Metric | UUID | No | FK to a related HR_Metrics record |
| Linked_Risk | UUID | No | FK to a related risk record |
| Linked_Initiative | UUID | No | FK to a related initiative or project |
| Linked_Objective | UUID | No | FK to a related objective or goal |

---
---

## Domain 9: Engineering / Tech

15 entity tables covering the software development lifecycle -- projects, sprints, issues, code reviews, deployments, incidents, infrastructure, and DORA metrics.

---

### Project_Master

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Project_ID | UUID | Yes | Unique identifier for the engineering project |
| Project_Name | VARCHAR(300) | Yes | Display name of the project |
| Project_Key | VARCHAR(20) | Yes | Short key used in issue prefixes (e.g., IW, CORE) |
| Description | TEXT | No | Detailed project description and objectives |
| Status | ENUM | Yes | Project lifecycle state: planning, active, on_hold, completed, archived |
| Methodology | ENUM | Yes | Development methodology: scrum, kanban, waterfall, hybrid |
| Start_Date | DATE | Yes | Project start date |
| Target_End_Date | DATE | No | Planned completion date |
| Actual_End_Date | DATE | No | Actual completion date; null if still in progress |
| Project_Lead | VARCHAR(200) | Yes | Name of the engineering lead |
| Product_Owner | VARCHAR(200) | No | Name of the product owner |
| Team_Size | INTEGER | No | Number of engineers assigned to the project |
| Department | VARCHAR(100) | No | Department owning the project |
| Repository_URL | VARCHAR(500) | No | Primary source code repository URL |
| Board_URL | VARCHAR(500) | No | URL to the project board (Jira, Linear, etc.) |
| Epic_Count | INTEGER | No | Total number of epics in the project |
| Sprint_Count | INTEGER | No | Total number of sprints completed or planned |
| Completion_Percent | DECIMAL(5,2) | No | Overall project completion percentage |
| Budget_USD | DECIMAL(12,2) | No | Allocated budget in USD |
| Spent_USD | DECIMAL(12,2) | No | Budget spent to date |
| Priority | ENUM | Yes | Project priority: P0, P1, P2, P3 |
| Source_System | VARCHAR(50) | No | Originating project management tool |

---

### Sprint_Tracker

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Sprint_ID | UUID | Yes | Unique identifier for the sprint |
| Project_ID | UUID | Yes | FK to Project_Master |
| Sprint_Name | VARCHAR(200) | Yes | Display name of the sprint |
| Sprint_Number | INTEGER | No | Sequential sprint number within the project |
| Goal | TEXT | No | Sprint goal statement |
| Status | ENUM | Yes | Sprint state: planned, active, completed, cancelled |
| Start_Date | DATE | Yes | Sprint start date |
| End_Date | DATE | Yes | Sprint end date |
| Duration_Days | INTEGER | No | Length of the sprint in calendar days |
| Story_Points_Committed | INTEGER | No | Total story points committed at sprint start |
| Story_Points_Completed | INTEGER | No | Story points completed by sprint end |
| Velocity | DECIMAL(6,1) | No | Calculated velocity for this sprint |
| Completion_Rate_Percent | DECIMAL(5,2) | No | Percentage of committed points completed |
| Issues_Total | INTEGER | No | Total number of issues in the sprint |
| Issues_Completed | INTEGER | No | Number of issues marked done |
| Issues_Carried_Over | INTEGER | No | Number of issues carried to the next sprint |
| Bugs_Found | INTEGER | No | Number of bugs discovered during the sprint |
| Bugs_Fixed | INTEGER | No | Number of bugs resolved during the sprint |
| Retrospective_Notes | TEXT | No | Key takeaways from the sprint retrospective |
| Source_System | VARCHAR(50) | No | Originating sprint tracking tool |

---

### Issue_Tracker

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Issue_ID | UUID | Yes | Unique identifier for the issue |
| Project_ID | UUID | Yes | FK to Project_Master |
| Issue_Key | VARCHAR(30) | Yes | Human-readable issue key (e.g., IW-1234) |
| Title | VARCHAR(500) | Yes | Short summary of the issue |
| Description | TEXT | No | Detailed description including context and requirements |
| Type | ENUM | Yes | Issue type: story, bug, task, epic, spike, subtask |
| Status | ENUM | Yes | Workflow state: backlog, todo, in_progress, in_review, testing, done, closed |
| Priority | ENUM | Yes | Priority level: critical, high, medium, low |
| Severity | ENUM | No | Bug severity: blocker, critical, major, minor, trivial |
| Assignee | VARCHAR(200) | No | Person assigned to work on the issue |
| Reporter | VARCHAR(200) | Yes | Person who created the issue |
| Sprint_ID | UUID | No | FK to Sprint_Tracker if assigned to a sprint |
| Epic_ID | UUID | No | FK to the parent epic issue |
| Story_Points | INTEGER | No | Estimated effort in story points |
| Labels | JSONB | No | Array of label strings for categorization |
| Components | JSONB | No | Array of affected system components |
| Affected_Version | VARCHAR(50) | No | Version where the issue was found |
| Fix_Version | VARCHAR(50) | No | Version where the fix will ship |
| Environment | VARCHAR(100) | No | Environment where the issue occurs (dev, staging, prod) |
| Steps_To_Reproduce | TEXT | No | Step-by-step reproduction instructions for bugs |
| Acceptance_Criteria | TEXT | No | Criteria that must be met for story completion |
| Created_Date | TIMESTAMPTZ | Yes | Timestamp when the issue was created |
| Updated_Date | TIMESTAMPTZ | Yes | Timestamp of the most recent update |
| Due_Date | DATE | No | Target completion date |
| Resolved_Date | TIMESTAMPTZ | No | Timestamp when the issue was resolved |
| Resolution | ENUM | No | Resolution type: done, wont_do, duplicate, cannot_reproduce |
| External_Issue_ID | VARCHAR(100) | No | ID in the external issue tracking system |
| Source_System | VARCHAR(50) | No | Originating issue tracker (e.g., Jira, Linear, GitHub) |

---

### Pull_Request_Log

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| PR_ID | UUID | Yes | Unique identifier for the pull request record |
| Repository | VARCHAR(300) | Yes | Repository name or full path |
| PR_Number | INTEGER | Yes | Pull request number within the repository |
| Title | VARCHAR(500) | Yes | Pull request title |
| Description | TEXT | No | Pull request description and context |
| Author | VARCHAR(200) | Yes | Person who created the pull request |
| Status | ENUM | Yes | PR state: open, merged, closed, draft |
| Branch_Source | VARCHAR(200) | Yes | Source branch name |
| Branch_Target | VARCHAR(200) | Yes | Target branch name (e.g., main, develop) |
| Files_Changed | INTEGER | No | Number of files modified |
| Lines_Added | INTEGER | No | Total lines of code added |
| Lines_Removed | INTEGER | No | Total lines of code removed |
| Commits_Count | INTEGER | No | Number of commits in the pull request |
| Reviewers | JSONB | No | Array of assigned reviewer names |
| Approvals_Count | INTEGER | No | Number of approvals received |
| Approvals_Required | INTEGER | No | Number of approvals required to merge |
| Review_Comments_Count | INTEGER | No | Total number of review comments |
| CI_Status | ENUM | No | Continuous integration result: passing, failing, pending |
| Created_Date | TIMESTAMPTZ | Yes | Timestamp when the PR was opened |
| Updated_Date | TIMESTAMPTZ | No | Timestamp of the most recent update |
| Merged_Date | TIMESTAMPTZ | No | Timestamp when the PR was merged |
| Cycle_Time_Hours | DECIMAL(8,1) | No | Hours from PR creation to merge |
| Linked_Issues | JSONB | No | Array of linked issue keys or IDs |
| Source_System | VARCHAR(50) | No | Originating platform (e.g., GitHub, GitLab, Bitbucket) |

---

### Deployment_Log

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Deployment_ID | UUID | Yes | Unique identifier for the deployment |
| Service_Name | VARCHAR(200) | Yes | Name of the service or application deployed |
| Version | VARCHAR(50) | Yes | Version string or tag deployed |
| Environment | ENUM | Yes | Target environment: development, staging, production, canary |
| Status | ENUM | Yes | Deployment state: pending, in_progress, succeeded, failed, rolled_back |
| Trigger | ENUM | Yes | What triggered the deployment: manual, ci_cd, hotfix, scheduled |
| Deployed_By | VARCHAR(200) | Yes | Person or system that initiated the deployment |
| Start_Time | TIMESTAMPTZ | Yes | Timestamp when the deployment started |
| End_Time | TIMESTAMPTZ | No | Timestamp when the deployment finished |
| Duration_Seconds | INTEGER | No | Total deployment duration in seconds |
| Commit_SHA | VARCHAR(40) | No | Git commit SHA that was deployed |
| PR_ID | UUID | No | FK to Pull_Request_Log if deployed from a PR |
| Change_Summary | TEXT | No | Brief summary of changes included |
| Rollback_Of | UUID | No | FK to a previous Deployment_ID if this is a rollback |
| Health_Check_Status | VARCHAR(50) | No | Post-deployment health check result (pass, fail, degraded) |
| Incidents_Post_Deploy | INTEGER | No | Number of incidents detected after deployment |
| Artifacts_URL | VARCHAR(500) | No | URL to the build artifacts |
| Pipeline_ID | UUID | No | FK to CI_CD_Pipeline that executed the deployment |
| Approval_Required | BOOLEAN | No | Whether the deployment required manual approval |
| Approved_By | VARCHAR(200) | No | Person who approved the deployment |

---

### Incident_Log

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Incident_ID | UUID | Yes | Unique identifier for the incident |
| Title | VARCHAR(500) | Yes | Short summary of the incident |
| Description | TEXT | No | Detailed description of the incident and its impact |
| Severity | ENUM | Yes | Incident severity: SEV1, SEV2, SEV3, SEV4 |
| Status | ENUM | Yes | Incident lifecycle: detected, investigating, identified, mitigating, resolved, postmortem |
| Affected_Services | JSONB | Yes | Array of service names impacted by the incident |
| Impact_Description | TEXT | No | Description of business and user impact |
| Customers_Affected | INTEGER | No | Estimated number of customers impacted |
| Detection_Method | ENUM | Yes | How the incident was detected: monitoring, customer_report, internal, automated |
| Detected_At | TIMESTAMPTZ | Yes | Timestamp when the incident was first detected |
| Acknowledged_At | TIMESTAMPTZ | No | Timestamp when on-call acknowledged the incident |
| Mitigated_At | TIMESTAMPTZ | No | Timestamp when the impact was mitigated |
| Resolved_At | TIMESTAMPTZ | No | Timestamp when the incident was fully resolved |
| Duration_Minutes | INTEGER | No | Total incident duration from detection to resolution |
| Incident_Commander | VARCHAR(200) | No | Person leading the incident response |
| On_Call_Engineer | VARCHAR(200) | No | Engineer who was on-call when the incident occurred |
| Root_Cause | TEXT | No | Identified root cause of the incident |
| Contributing_Factors | TEXT | No | Additional factors that contributed to the incident |
| Timeline | JSONB | No | Array of timestamped events during the incident |
| Action_Items | JSONB | No | Array of follow-up actions from the postmortem |
| Postmortem_URL | VARCHAR(500) | No | Link to the postmortem document |
| External_Status_Page_Updated | BOOLEAN | No | Whether the public status page was updated |
| Communication_Sent | BOOLEAN | No | Whether stakeholder communications were sent |
| Linked_Deployment_ID | UUID | No | FK to Deployment_Log if the incident was caused by a deploy |

---

### Service_Health

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Service_ID | UUID | Yes | Unique identifier for the service health record |
| Service_Name | VARCHAR(200) | Yes | Name of the monitored service |
| Environment | VARCHAR(50) | Yes | Environment being monitored (production, staging) |
| Status | ENUM | Yes | Current health state: healthy, degraded, down, maintenance |
| Uptime_Percent_30d | DECIMAL(6,3) | No | Rolling 30-day uptime percentage |
| Avg_Response_Time_ms | DECIMAL(8,2) | No | Average response time in milliseconds |
| P95_Response_Time_ms | DECIMAL(8,2) | No | 95th percentile response time in milliseconds |
| P99_Response_Time_ms | DECIMAL(8,2) | No | 99th percentile response time in milliseconds |
| Error_Rate_Percent | DECIMAL(6,3) | No | Percentage of requests resulting in errors |
| Request_Rate_Per_Second | DECIMAL(10,2) | No | Average requests per second |
| CPU_Usage_Percent | DECIMAL(5,2) | No | Current CPU utilization percentage |
| Memory_Usage_Percent | DECIMAL(5,2) | No | Current memory utilization percentage |
| Disk_Usage_Percent | DECIMAL(5,2) | No | Current disk utilization percentage |
| Active_Connections | INTEGER | No | Number of active client connections |
| Health_Check_URL | VARCHAR(500) | No | URL of the health check endpoint |
| Last_Health_Check | TIMESTAMPTZ | No | Timestamp of the most recent health check |
| Alert_Count_24h | INTEGER | No | Number of alerts triggered in the past 24 hours |
| Dependencies | JSONB | No | Array of upstream service dependencies |
| SLA_Target_Uptime | DECIMAL(6,3) | No | Contracted SLA uptime target (e.g., 99.950) |
| Owner_Team | VARCHAR(100) | Yes | Team responsible for the service |

---

### Architecture_Decision

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| ADR_ID | UUID | Yes | Unique identifier for the architecture decision record |
| Title | VARCHAR(300) | Yes | Short title of the decision |
| Status | ENUM | Yes | Decision status: proposed, accepted, deprecated, superseded |
| Context | TEXT | Yes | Problem context and forces that led to the decision |
| Decision | TEXT | Yes | The decision that was made |
| Consequences | TEXT | No | Known consequences and tradeoffs of the decision |
| Alternatives_Considered | TEXT | No | Other options that were evaluated |
| Date_Decided | DATE | No | Date the decision was finalized |
| Decided_By | VARCHAR(200) | No | Person or group who made the decision |
| Superseded_By | UUID | No | FK to ADR_ID if this record has been superseded |
| Tags | JSONB | No | Array of tags for categorization (e.g., database, API, security) |
| Linked_Services | JSONB | No | Array of service names affected by this decision |
| Linked_Projects | JSONB | No | Array of project IDs related to this decision |
| Document_URL | VARCHAR(500) | No | Link to the full ADR document |
| Review_Date | DATE | No | Date the decision is scheduled for review |
| Notes | TEXT | No | Additional context or follow-up notes |

---

### Tech_Debt_Register

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Debt_ID | UUID | Yes | Unique identifier for the tech debt item |
| Title | VARCHAR(300) | Yes | Short title describing the tech debt |
| Description | TEXT | Yes | Detailed description of the debt and its origin |
| Category | ENUM | Yes | Debt category: code_quality, architecture, infrastructure, testing, documentation, security |
| Severity | ENUM | Yes | Severity level: critical, high, medium, low |
| Affected_Service | VARCHAR(200) | No | Service or component affected by this debt |
| Estimated_Effort_Days | DECIMAL(5,1) | No | Estimated engineering days to resolve |
| Business_Impact | TEXT | No | Description of business impact if left unresolved |
| Risk_If_Unresolved | TEXT | No | Technical and operational risk if not addressed |
| Status | ENUM | Yes | Resolution state: identified, planned, in_progress, resolved, accepted |
| Priority | ENUM | No | Prioritization: P0, P1, P2, P3 |
| Owner | VARCHAR(200) | No | Engineer or team responsible for resolution |
| Created_Date | TIMESTAMPTZ | Yes | Timestamp when the debt was identified |
| Target_Resolution_Date | DATE | No | Target date for resolving the debt |
| Resolved_Date | DATE | No | Date the debt was resolved |
| Linked_Issue_ID | UUID | No | FK to Issue_Tracker for the resolution work item |
| Linked_Incident_ID | UUID | No | FK to Incident_Log if the debt caused an incident |
| Notes | TEXT | No | Additional context or discussion notes |

---

### Code_Review

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Review_ID | UUID | Yes | Unique identifier for the code review |
| PR_ID | UUID | Yes | FK to Pull_Request_Log |
| Reviewer | VARCHAR(200) | Yes | Person conducting the review |
| Author | VARCHAR(200) | Yes | Person who authored the code being reviewed |
| Status | ENUM | Yes | Review status: pending, approved, changes_requested, commented |
| Review_Type | ENUM | Yes | Type of review: peer, senior, security, architecture |
| Comments_Count | INTEGER | No | Total number of comments left by the reviewer |
| Issues_Found | INTEGER | No | Number of issues identified during review |
| Blocking_Issues | INTEGER | No | Number of issues that block merging |
| Start_Date | TIMESTAMPTZ | No | Timestamp when the review was started |
| Completed_Date | TIMESTAMPTZ | No | Timestamp when the review was completed |
| Time_To_Review_Hours | DECIMAL(6,1) | No | Hours from review request to review completion |
| Files_Reviewed | INTEGER | No | Number of files the reviewer examined |
| Approval_Given | BOOLEAN | No | Whether the reviewer approved the PR |
| Quality_Score | DECIMAL(3,1) | No | Reviewer assessment of code quality (1.0--5.0) |
| Notes | TEXT | No | General review notes or summary |

---

### Release_Tracker

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Release_ID | UUID | Yes | Unique identifier for the release |
| Release_Name | VARCHAR(200) | Yes | Human-readable release name |
| Version | VARCHAR(50) | Yes | Semantic version string (e.g., 2.4.1) |
| Status | ENUM | Yes | Release state: planning, development, testing, staging, released, hotfix |
| Release_Type | ENUM | Yes | Type of release: major, minor, patch, hotfix |
| Target_Date | DATE | No | Planned release date |
| Actual_Date | DATE | No | Actual release date |
| Release_Manager | VARCHAR(200) | No | Person managing the release process |
| Features_Count | INTEGER | No | Number of features included in the release |
| Bugs_Fixed_Count | INTEGER | No | Number of bugs fixed in the release |
| Breaking_Changes | BOOLEAN | No | Whether the release includes breaking changes |
| Release_Notes_URL | VARCHAR(500) | No | Link to the release notes document |
| Rollback_Plan | TEXT | No | Description of the rollback procedure |
| Sign_Off_Required | BOOLEAN | No | Whether sign-off is required before release |
| Sign_Off_By | VARCHAR(200) | No | Person who signed off on the release |
| Deployment_IDs | JSONB | No | Array of associated Deployment_Log IDs |
| Linked_Sprint_IDs | JSONB | No | Array of associated Sprint_Tracker IDs |
| Notes | TEXT | No | Additional release context or post-release observations |

---

### CI_CD_Pipeline

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Pipeline_ID | UUID | Yes | Unique identifier for the pipeline configuration |
| Pipeline_Name | VARCHAR(200) | Yes | Display name of the pipeline |
| Repository | VARCHAR(300) | Yes | Repository the pipeline is attached to |
| Branch_Pattern | VARCHAR(100) | No | Branch glob pattern that triggers the pipeline (e.g., main, release/*) |
| Trigger_Type | ENUM | Yes | What triggers a run: push, pr, schedule, manual |
| Status | ENUM | Yes | Pipeline configuration state: active, disabled, failing |
| Last_Run_Status | ENUM | No | Result of the most recent run: passed, failed, cancelled |
| Last_Run_Date | TIMESTAMPTZ | No | Timestamp of the most recent pipeline run |
| Last_Run_Duration_Seconds | INTEGER | No | Duration of the most recent run in seconds |
| Avg_Duration_Seconds | INTEGER | No | Average duration across recent runs |
| Success_Rate_Percent | DECIMAL(5,2) | No | Percentage of runs that passed over the last 30 days |
| Stages | JSONB | No | Ordered array of pipeline stage names and configs |
| Artifacts_Produced | JSONB | No | Array of artifact types produced (e.g., docker image, binary) |
| Test_Coverage_Percent | DECIMAL(5,2) | No | Code coverage percentage from the latest run |
| Security_Scan_Enabled | BOOLEAN | No | Whether the pipeline includes a security scan stage |
| Deploy_Target | VARCHAR(100) | No | Target environment for auto-deploy (e.g., staging, production) |
| Owner_Team | VARCHAR(100) | Yes | Team responsible for maintaining the pipeline |
| Last_Modified | TIMESTAMPTZ | Yes | Timestamp of the most recent pipeline configuration change |

---

### Infrastructure_Asset

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Asset_ID | UUID | Yes | Unique identifier for the infrastructure asset |
| Asset_Name | VARCHAR(200) | Yes | Human-readable name of the asset |
| Asset_Type | ENUM | Yes | Type of asset: server, database, cache, queue, cdn, load_balancer, storage |
| Provider | ENUM | Yes | Cloud or hosting provider: aws, gcp, azure, cloudflare, on_prem |
| Region | VARCHAR(50) | No | Cloud region or data center location |
| Environment | VARCHAR(50) | Yes | Environment: production, staging, development |
| Status | ENUM | Yes | Asset state: active, provisioning, decommissioned, maintenance |
| Instance_Type | VARCHAR(50) | No | Provider-specific instance or tier type |
| CPU_Cores | INTEGER | No | Number of CPU cores allocated |
| Memory_GB | DECIMAL(6,1) | No | Memory allocated in gigabytes |
| Storage_GB | DECIMAL(8,1) | No | Storage allocated in gigabytes |
| Monthly_Cost_USD | DECIMAL(10,2) | No | Estimated monthly cost in USD |
| Tags | JSONB | No | Key-value tags for organization and cost allocation |
| Owner_Team | VARCHAR(100) | Yes | Team responsible for the asset |
| Provisioned_Date | DATE | No | Date the asset was provisioned |
| Last_Patched | DATE | No | Date of the most recent security patch |
| Monitoring_Enabled | BOOLEAN | No | Whether monitoring and alerting is configured |
| Notes | TEXT | No | Additional context about the asset |

---

### Engineering_Metrics

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Metric_ID | UUID | Yes | Unique identifier for the metrics snapshot |
| Period | VARCHAR(30) | Yes | Period label (e.g., 2026-Q1, 2026-02) |
| Period_Type | ENUM | Yes | Granularity: weekly, monthly, quarterly, annual |
| Deployment_Frequency | DECIMAL(6,1) | No | Average deployments per day in the period |
| Lead_Time_Hours | DECIMAL(8,1) | No | Average lead time from commit to production in hours |
| Change_Failure_Rate_Percent | DECIMAL(5,2) | No | Percentage of deployments causing a failure |
| MTTR_Hours | DECIMAL(8,1) | No | Mean time to recovery in hours |
| Velocity_Avg | DECIMAL(6,1) | No | Average sprint velocity in story points |
| Sprint_Completion_Rate | DECIMAL(5,2) | No | Average percentage of sprint commitments completed |
| Code_Coverage_Percent | DECIMAL(5,2) | No | Average code test coverage percentage |
| Open_Bugs | INTEGER | No | Total open bugs at period end |
| Critical_Bugs | INTEGER | No | Open bugs with critical or blocker severity |
| Tech_Debt_Items | INTEGER | No | Total active tech debt items |
| Incident_Count | INTEGER | No | Number of incidents during the period |
| P1_Incidents | INTEGER | No | Number of SEV1 or SEV2 incidents |
| Avg_PR_Review_Hours | DECIMAL(6,1) | No | Average hours from PR open to first review |
| Avg_PR_Cycle_Hours | DECIMAL(6,1) | No | Average hours from PR open to merge |
| Uptime_Percent | DECIMAL(6,3) | No | Overall platform uptime percentage |
| On_Call_Pages | INTEGER | No | Total on-call pages during the period |
| Health_Status | ENUM | Yes | Overall engineering health: green, yellow, red |

---

### Task_Manager

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Task_ID | UUID | Yes | Unique identifier for the task |
| Task_Name | VARCHAR(500) | Yes | Short description of the task |
| Account | VARCHAR(200) | No | Related account, project, or service name |
| Owner | VARCHAR(200) | Yes | Person responsible for completing the task |
| Due_Date | DATE | No | Target completion date |
| Status | ENUM | Yes | Task status: open, in_progress, completed, cancelled |
| Priority | ENUM | No | Priority level: critical, high, medium, low |
| Linked_Risk | UUID | No | FK to a related risk or tech debt record |
| Linked_Initiative | UUID | No | FK to a related project or initiative |
| Source | VARCHAR(100) | No | Origin of the task (e.g., incident_action, sprint_retro, manual) |
| External_Task_ID | VARCHAR(200) | No | ID in the external task management system |

---

### Generated_Insights

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Insight_ID | UUID | Yes | Unique identifier for the insight |
| Account | VARCHAR(200) | No | Related service, project, or team name |
| Owner | VARCHAR(200) | No | Person the insight is relevant to |
| Insight_Text | TEXT | Yes | AI-generated insight description |
| Recommended_Action | TEXT | No | Suggested next step based on the insight |
| Status | ENUM | Yes | Insight state: new, viewed, acted_on, dismissed |
| Date_Generated | TIMESTAMPTZ | Yes | Timestamp when the insight was generated |
| Linked_Metric | UUID | No | FK to a related Engineering_Metrics record |
| Linked_Risk | UUID | No | FK to a related tech debt or risk record |
| Linked_Initiative | UUID | No | FK to a related project or initiative |
| Linked_Objective | UUID | No | FK to a related objective or OKR |

---
---

## Domain 10: Personal Workspace

13 entity tables supporting individual productivity -- tasks, calendar, notes, goals, habits, journals, time tracking, and personal metrics.

---

### Personal_Dashboard

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Dashboard_ID | UUID | Yes | Unique identifier for the personal dashboard |
| User_ID | UUID | Yes | FK to the authenticated user |
| Layout_Config | JSONB | No | Widget layout and grid configuration |
| Active_Widgets | JSONB | No | Array of enabled widget identifiers |
| Focus_Mode_Enabled | BOOLEAN | No | Whether focus mode is currently active |
| Today_Priority | VARCHAR(500) | No | User-defined top priority for today |
| Week_Theme | VARCHAR(300) | No | Thematic focus for the current week |
| Pinned_Goals | JSONB | No | Array of Personal_Goal IDs pinned to the dashboard |
| Pinned_Projects | JSONB | No | Array of Personal_Project IDs pinned to the dashboard |
| Quick_Links | JSONB | No | Array of user-defined shortcut URLs and labels |
| Notification_Preferences | JSONB | No | Notification settings (channels, frequency, quiet hours) |
| Timezone | VARCHAR(50) | No | User timezone (e.g., Asia/Kolkata, America/New_York) |
| Last_Accessed | TIMESTAMPTZ | No | Timestamp of the most recent dashboard access |
| Last_Modified | TIMESTAMPTZ | Yes | Timestamp of the most recent configuration change |

---

### Personal_Task

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Task_ID | UUID | Yes | Unique identifier for the personal task |
| User_ID | UUID | Yes | FK to the authenticated user |
| Title | VARCHAR(500) | Yes | Short description of the task |
| Description | TEXT | No | Detailed task description or notes |
| Status | ENUM | Yes | Task state: inbox, todo, in_progress, waiting, done, archived |
| Priority | ENUM | No | Priority level: urgent, high, medium, low, none |
| Due_Date | DATE | No | Target completion date |
| Due_Time | TIME | No | Specific time of day the task is due |
| Reminder_Date | TIMESTAMPTZ | No | When to send a reminder notification |
| Recurrence | ENUM | No | Recurrence pattern: none, daily, weekly, biweekly, monthly |
| Project_ID | UUID | No | FK to Personal_Project this task belongs to |
| Goal_ID | UUID | No | FK to Personal_Goal this task contributes to |
| Context_Tag | VARCHAR(100) | No | Context label (e.g., @home, @office, @errands) |
| Energy_Level | ENUM | No | Energy required: high, medium, low |
| Estimated_Minutes | INTEGER | No | Estimated time to complete in minutes |
| Actual_Minutes | INTEGER | No | Actual time spent on the task in minutes |
| Completed_Date | TIMESTAMPTZ | No | Timestamp when the task was completed |
| Source | ENUM | No | Where the task originated: manual, email, slack, meeting |
| External_ID | VARCHAR(200) | No | ID in an external task system if synced |
| Notes | TEXT | No | Additional context or follow-up notes |

---

### Calendar_Event

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Event_ID | UUID | Yes | Unique identifier for the calendar event |
| User_ID | UUID | Yes | FK to the authenticated user |
| Title | VARCHAR(500) | Yes | Event title or subject line |
| Description | TEXT | No | Event description or agenda |
| Start_Time | TIMESTAMPTZ | Yes | Event start date and time |
| End_Time | TIMESTAMPTZ | Yes | Event end date and time |
| All_Day | BOOLEAN | No | Whether this is an all-day event |
| Location | VARCHAR(300) | No | Physical location or address |
| Meeting_URL | VARCHAR(500) | No | Video conference link (Zoom, Meet, Teams) |
| Attendees | JSONB | No | Array of attendee names and email addresses |
| Organizer | VARCHAR(200) | No | Name of the event organizer |
| Status | ENUM | No | Event status: confirmed, tentative, cancelled |
| Recurrence_Rule | VARCHAR(200) | No | iCal RRULE string for recurring events |
| Calendar_Source | ENUM | No | Source calendar provider: google, outlook, apple |
| Color_Tag | VARCHAR(20) | No | Color label for visual categorization |
| Reminder_Minutes | INTEGER | No | Minutes before the event to send a reminder |
| Travel_Time_Minutes | INTEGER | No | Estimated travel time to the event location |
| Prep_Notes | TEXT | No | Pre-meeting preparation notes |
| Action_Items_Post | JSONB | No | Array of action items captured after the event |
| External_Event_ID | VARCHAR(200) | No | ID in the source calendar system |

---

### Note

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Note_ID | UUID | Yes | Unique identifier for the note |
| User_ID | UUID | Yes | FK to the authenticated user |
| Title | VARCHAR(500) | No | Note title or heading |
| Content | TEXT | Yes | Body content of the note |
| Format | ENUM | No | Content format: markdown, rich_text, plain |
| Tags | JSONB | No | Array of tag strings for categorization |
| Folder | VARCHAR(200) | No | Folder or notebook the note belongs to |
| Pinned | BOOLEAN | No | Whether the note is pinned for quick access |
| Archived | BOOLEAN | No | Whether the note is archived |
| Color_Label | VARCHAR(20) | No | Color label for visual organization |
| Word_Count | INTEGER | No | Calculated word count of the content |
| Linked_Project_ID | UUID | No | FK to Personal_Project if related |
| Linked_Meeting_ID | UUID | No | FK to Calendar_Event if this is a meeting note |
| Source | ENUM | No | Origin of the note: manual, meeting_notes, voice |
| Created_Date | TIMESTAMPTZ | Yes | Timestamp when the note was created |
| Last_Modified | TIMESTAMPTZ | Yes | Timestamp of the most recent edit |

---

### Personal_Goal

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Goal_ID | UUID | Yes | Unique identifier for the personal goal |
| User_ID | UUID | Yes | FK to the authenticated user |
| Title | VARCHAR(500) | Yes | Short title of the goal |
| Description | TEXT | No | Detailed description of the goal and why it matters |
| Category | ENUM | No | Goal category: career, health, financial, learning, relationship, creative, personal |
| Goal_Type | ENUM | No | Goal structure: outcome, habit, milestone |
| Target_Value | DECIMAL(12,2) | No | Numeric target to achieve (e.g., 10000 steps, 50 books) |
| Current_Value | DECIMAL(12,2) | No | Current progress toward the target value |
| Unit | VARCHAR(50) | No | Unit of measurement (e.g., steps, books, dollars, hours) |
| Target_Date | DATE | No | Deadline for achieving the goal |
| Status | ENUM | Yes | Goal state: not_started, in_progress, at_risk, completed, abandoned |
| Progress_Percent | DECIMAL(5,2) | No | Calculated percentage of goal completion |
| Key_Results | JSONB | No | Array of measurable key results supporting this goal |
| Review_Frequency | ENUM | No | How often to review progress: daily, weekly, monthly |
| Last_Review_Date | DATE | No | Date of the most recent review |
| Motivation | TEXT | No | Personal motivation statement for this goal |
| Created_Date | TIMESTAMPTZ | Yes | Timestamp when the goal was created |

---

### Habit_Tracker

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Habit_ID | UUID | Yes | Unique identifier for the habit |
| User_ID | UUID | Yes | FK to the authenticated user |
| Habit_Name | VARCHAR(300) | Yes | Name of the habit to track |
| Description | TEXT | No | Description of the habit and its purpose |
| Category | VARCHAR(100) | No | Habit category (e.g., health, productivity, mindfulness) |
| Frequency | ENUM | Yes | Tracking frequency: daily, weekdays, weekly, custom |
| Target_Per_Period | INTEGER | No | Target completions per tracking period |
| Current_Streak | INTEGER | No | Current consecutive streak count |
| Longest_Streak | INTEGER | No | All-time longest streak |
| Total_Completions | INTEGER | No | Total number of times the habit was completed |
| Completion_Rate_Percent | DECIMAL(5,2) | No | Overall completion rate as a percentage |
| Start_Date | DATE | Yes | Date habit tracking began |
| Status | ENUM | Yes | Habit state: active, paused, archived |
| Reminder_Time | TIME | No | Daily reminder time |
| Linked_Goal_ID | UUID | No | FK to Personal_Goal if this habit supports a goal |
| Last_Completed | TIMESTAMPTZ | No | Timestamp of the most recent completion |

---

### Bookmark

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Bookmark_ID | UUID | Yes | Unique identifier for the bookmark |
| User_ID | UUID | Yes | FK to the authenticated user |
| Title | VARCHAR(500) | Yes | Title of the bookmarked resource |
| URL | VARCHAR(1000) | Yes | Full URL of the bookmarked resource |
| Description | TEXT | No | User-added description or summary |
| Tags | JSONB | No | Array of tag strings for categorization |
| Folder | VARCHAR(200) | No | Folder for organizing bookmarks |
| Favicon_URL | VARCHAR(500) | No | URL to the favicon of the bookmarked site |
| Highlight_Text | TEXT | No | Selected text snippet from the page |
| Source_Type | ENUM | No | Type of resource: article, video, tool, reference, inspiration |
| Read_Status | ENUM | No | Reading state: unread, read, archived |
| Added_Date | TIMESTAMPTZ | Yes | Timestamp when the bookmark was saved |
| Last_Accessed | TIMESTAMPTZ | No | Timestamp of the most recent access |
| Notes | TEXT | No | Personal notes about the bookmarked resource |

---

### Journal_Entry

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Entry_ID | UUID | Yes | Unique identifier for the journal entry |
| User_ID | UUID | Yes | FK to the authenticated user |
| Date | DATE | Yes | Date the journal entry covers |
| Title | VARCHAR(300) | No | Optional title or theme for the entry |
| Content | TEXT | Yes | Main journal content |
| Mood | ENUM | No | Self-reported mood: great, good, neutral, low, bad |
| Energy_Level | VARCHAR(20) | No | Self-reported energy level |
| Gratitude_Items | JSONB | No | Array of things the user is grateful for |
| Wins | JSONB | No | Array of wins or accomplishments for the day |
| Challenges | JSONB | No | Array of challenges or difficulties faced |
| Tomorrow_Intentions | JSONB | No | Array of intentions or plans for the next day |
| Tags | JSONB | No | Array of tag strings for categorization |
| Word_Count | INTEGER | No | Calculated word count of the content |
| Created_Date | TIMESTAMPTZ | Yes | Timestamp when the entry was created |

---

### Personal_Contact

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Contact_ID | UUID | Yes | Unique identifier for the personal contact |
| User_ID | UUID | Yes | FK to the authenticated user |
| Full_Name | VARCHAR(200) | Yes | Contact full name |
| Email | VARCHAR(255) | No | Contact email address |
| Phone | VARCHAR(30) | No | Contact phone number |
| Company | VARCHAR(200) | No | Contact company or organization |
| Title | VARCHAR(150) | No | Contact job title |
| Relationship | ENUM | No | Relationship type: colleague, mentor, friend, client, vendor, family |
| Tags | JSONB | No | Array of tag strings for categorization |
| Last_Interaction_Date | DATE | No | Date of the most recent interaction |
| Interaction_Frequency | VARCHAR(50) | No | Desired interaction cadence (e.g., weekly, monthly, quarterly) |
| Birthday | DATE | No | Contact birthday |
| LinkedIn_URL | VARCHAR(500) | No | Link to the contact LinkedIn profile |
| Notes | TEXT | No | Free-text notes about the contact |
| Introduced_By | VARCHAR(200) | No | Person who introduced this contact |
| Follow_Up_Date | DATE | No | Next planned follow-up date |
| Status | ENUM | No | Contact state: active, dormant, archived |
| Created_Date | TIMESTAMPTZ | Yes | Timestamp when the contact was added |

---

### Personal_Project

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Project_ID | UUID | Yes | Unique identifier for the personal project |
| User_ID | UUID | Yes | FK to the authenticated user |
| Project_Name | VARCHAR(300) | Yes | Name of the project |
| Description | TEXT | No | Detailed project description |
| Status | ENUM | Yes | Project state: idea, planning, active, on_hold, completed, archived |
| Category | ENUM | No | Project category: work, personal, side_project, learning |
| Priority | VARCHAR(20) | No | Priority level (high, medium, low) |
| Start_Date | DATE | No | Project start date |
| Target_End_Date | DATE | No | Planned completion date |
| Actual_End_Date | DATE | No | Actual completion date |
| Completion_Percent | DECIMAL(5,2) | No | Overall project completion percentage |
| Tasks_Total | INTEGER | No | Total number of tasks in the project |
| Tasks_Completed | INTEGER | No | Number of tasks marked done |
| Collaborators | JSONB | No | Array of collaborator names or IDs |
| Repository_URL | VARCHAR(500) | No | Link to the code repository if applicable |
| Notes_URL | VARCHAR(500) | No | Link to project notes or documentation |
| Linked_Goal_ID | UUID | No | FK to Personal_Goal this project contributes to |
| Last_Updated | TIMESTAMPTZ | Yes | Timestamp of the most recent update |

---

### Time_Log

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Log_ID | UUID | Yes | Unique identifier for the time log entry |
| User_ID | UUID | Yes | FK to the authenticated user |
| Date | DATE | Yes | Date of the logged time block |
| Start_Time | TIMESTAMPTZ | Yes | Start time of the time block |
| End_Time | TIMESTAMPTZ | Yes | End time of the time block |
| Duration_Minutes | INTEGER | Yes | Duration of the time block in minutes |
| Activity | VARCHAR(300) | Yes | Description of the activity performed |
| Category | ENUM | No | Activity category: deep_work, meetings, admin, learning, break, personal |
| Project_ID | UUID | No | FK to Personal_Project if the time is project-related |
| Task_ID | UUID | No | FK to Personal_Task if the time is task-related |
| Energy_Level | VARCHAR(20) | No | Self-reported energy level during the block |
| Productivity_Rating | INTEGER | No | Self-assessed productivity (1--5) |
| Interruptions_Count | INTEGER | No | Number of interruptions during the block |
| Notes | TEXT | No | Additional context about the time block |

---

### Personal_Metrics

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Metric_ID | UUID | Yes | Unique identifier for the metrics snapshot |
| User_ID | UUID | Yes | FK to the authenticated user |
| Period | VARCHAR(30) | Yes | Period label (e.g., 2026-W10, 2026-02) |
| Period_Type | ENUM | Yes | Granularity: daily, weekly, monthly |
| Tasks_Completed | INTEGER | No | Number of tasks completed in the period |
| Goals_Progress_Avg | DECIMAL(5,2) | No | Average progress percentage across active goals |
| Habits_Completion_Rate | DECIMAL(5,2) | No | Average habit completion rate in the period |
| Deep_Work_Hours | DECIMAL(5,1) | No | Total deep work hours logged |
| Meeting_Hours | DECIMAL(5,1) | No | Total meeting hours in the period |
| Total_Tracked_Hours | DECIMAL(5,1) | No | Total hours tracked via Time_Log |
| Journal_Entries | INTEGER | No | Number of journal entries written |
| Notes_Created | INTEGER | No | Number of notes created |
| Focus_Score | DECIMAL(4,2) | No | Composite focus score (0.00--1.00) |
| Energy_Score_Avg | DECIMAL(3,1) | No | Average self-reported energy level |
| Streak_Active_Count | INTEGER | No | Number of active habit streaks |
| Health_Status | ENUM | Yes | Overall personal productivity health: green, yellow, red |

---

### Generated_Insights

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Insight_ID | UUID | Yes | Unique identifier for the insight |
| User_ID | UUID | Yes | FK to the authenticated user |
| Owner | VARCHAR(200) | No | Person the insight is relevant to (typically the user) |
| Insight_Text | TEXT | Yes | AI-generated insight description |
| Recommended_Action | TEXT | No | Suggested next step based on the insight |
| Status | ENUM | Yes | Insight state: new, viewed, acted_on, dismissed |
| Date_Generated | TIMESTAMPTZ | Yes | Timestamp when the insight was generated |
| Linked_Metric | UUID | No | FK to a related Personal_Metrics record |
| Linked_Goal | UUID | No | FK to a related Personal_Goal record |
| Linked_Habit | UUID | No | FK to a related Habit_Tracker record |
| Linked_Task | UUID | No | FK to a related Personal_Task record |

---

*End of PART 3. Domains 8--10 complete. See PART 1 for Domains 1--3 and PART 2 for Domains 4--7.*
