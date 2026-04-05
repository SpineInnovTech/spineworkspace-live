/**
 * Student / Teacher — Role-Domain Module Registry
 *
 * Maps module IDs to lazy-loadable component imports.
 * All components originate from the student-teacher domain vertical.
 *
 * Folder: /components/onboarding/role-domain/student-teacher/
 * Domain: STUDENT_TEACHER
 */

// ─── Core Views ─────────────────────────────────────────────────────
export const dashboard = () => import("@/components/l1/domains/student-teacher/dashboard");
export const atRisk = () => import("@/components/l1/domains/student-teacher/at-risk-view");
export const shell = () => import("@/components/l1/domains/student-teacher/shell");

// ─── Academic Views ─────────────────────────────────────────────────
export const courses = () => import("@/components/l1/domains/student-teacher/courses-view");
export const assignments = () => import("@/components/l1/domains/student-teacher/assignments-view");
export const grades = () => import("@/components/l1/domains/student-teacher/grades-view");
export const discussions = () => import("@/components/l1/domains/student-teacher/discussions-view");
export const projects = () => import("@/components/l1/domains/student-teacher/projects-view");

// ─── Happy Path (L2) ───────────────────────────────────────────────────────
export const studentToday = () =>
  import("@/components/l2/cognitive/domain-happy-path/domain-happy-path-views").then((m) => ({
    default: m.StudentTeacherTodayView,
  }));
export const studentQueue = () =>
  import("@/components/l2/cognitive/domain-happy-path/domain-happy-path-views").then((m) => ({
    default: m.StudentTeacherQueueView,
  }));
export const studentDecisions = () =>
  import("@/components/l2/cognitive/domain-happy-path/domain-happy-path-views").then((m) => ({
    default: m.StudentTeacherDecisionsView,
  }));

// ─── Shell & Support ────────────────────────────────────────────────────────
export const fabricAdmin = () => import("@/components/l1/domains/student-teacher/fabric-admin-view");
export const settings = () => import("@/components/l1/domains/student-teacher/settings-view");
