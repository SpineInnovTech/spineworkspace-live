import type {
  CustomerZeroSnapshot,
  Domain,
  WorkbenchAction,
  WorkbenchState,
} from "./types"

export const initialWorkbenchState: WorkbenchState = {
  view: "today",
  domain: "All",
  selectedContentId: "canonical-message-house",
  selectedApprovalId: null,
  twinOpen: true,
}

export function filterWorkByDomain(snapshot: CustomerZeroSnapshot, domain: Domain) {
  if (domain === "All") {
    return [...snapshot.priorityWork]
  }

  return snapshot.priorityWork.filter((item) => item.domain === domain)
}

export function selectContent(snapshot: CustomerZeroSnapshot, contentId: string) {
  return snapshot.content.find((item) => item.id === contentId)
}

export function workbenchReducer(
  state: WorkbenchState,
  action: WorkbenchAction,
): WorkbenchState {
  switch (action.type) {
    case "set-view":
      return { ...state, view: action.view }
    case "set-domain":
      return { ...state, domain: action.domain }
    case "select-content":
      return {
        ...state,
        view: "content",
        selectedContentId: action.contentId,
      }
    case "select-approval":
      return { ...state, selectedApprovalId: action.approvalId }
    case "close-approval":
      return { ...state, selectedApprovalId: null }
    case "toggle-twin":
      return { ...state, twinOpen: !state.twinOpen }
    default:
      return state
  }
}
