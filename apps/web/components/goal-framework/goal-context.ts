/** Goal framework context — minimal inert stub (original module never committed). */
export interface GoalsContextValue {
  goals: unknown[];
  [key: string]: unknown;
}
export function useGoalsSafe(): GoalsContextValue | null {
  return null;
}
