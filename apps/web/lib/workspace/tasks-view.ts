/**
 * Tasks Cards is a view/template of Tasks (the board), not separate
 * navigation. `?view=board` — or the legacy `cards` — opens the board.
 */
export function tasksInitialView(view: string | null | undefined): "table" | "board" {
  return view === "board" || view === "cards" ? "board" : "table";
}
