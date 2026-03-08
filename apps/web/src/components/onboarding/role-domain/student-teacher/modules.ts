/**
 * Student / Teacher — Role-Domain Module Registry
 *
 * First domain-specific module: At-risk students. Other STUDENT_TEACHER nav items use business-ops fallback in content-router.
 *
 * Folder: /components/onboarding/role-domain/student-teacher/
 * Domain: STUDENT_TEACHER
 */

export const atRisk = () => import("../../../domains/student-teacher/at-risk-view");

// ─── Happy Path (L2) ───────────────────────────────────────────────────────
export const studentToday = () => import("../../../cognitive/domain-happy-path/domain-happy-path-views").then((m) => ({ default: m.StudentTeacherTodayView }));
export const studentDecisions = () => import("../../../cognitive/domain-happy-path/domain-happy-path-views").then((m) => ({ default: m.StudentTeacherDecisionsView }));
