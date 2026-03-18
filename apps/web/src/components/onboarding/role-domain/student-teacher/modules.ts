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
export const dashboard = () => import("../../../domains/student-teacher/dashboard");
export const atRisk = () => import("../../../domains/student-teacher/at-risk-view");
export const shell = () => import("../../../domains/student-teacher/shell");

// ─── Academic Views ─────────────────────────────────────────────────
export const courses = () => import("../../../domains/student-teacher/courses-view");
export const assignments = () => import("../../../domains/student-teacher/assignments-view");
export const grades = () => import("../../../domains/student-teacher/grades-view");
export const discussions = () => import("../../../domains/student-teacher/discussions-view");
export const projects = () => import("../../../domains/student-teacher/projects-view");

// ─── Happy Path (L2) ───────────────────────────────────────────────────────
export const studentToday = () =>
  import("../../../cognitive/domain-happy-path/domain-happy-path-views").then((m) => ({
    default: m.StudentTeacherTodayView,
  }));
export const studentDecisions = () =>
  import("../../../cognitive/domain-happy-path/domain-happy-path-views").then((m) => ({
    default: m.StudentTeacherDecisionsView,
  }));

// ─── Shell & Support ────────────────────────────────────────────────────────
export const fabricAdmin = () => import("../../../domains/student-teacher/fabric-admin-view");
export const settings = () => import("../../../domains/student-teacher/settings-view");
