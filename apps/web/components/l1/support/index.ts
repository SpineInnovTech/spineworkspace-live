/**
 * Support Domain — Component Exports
 * L1 ticket-queue work surface for support.spineworkspace.com.
 */
export { SupportWorkbench } from "./support-workbench";
export { useSupportTickets, flushTicketOutbox, TICKET_STATUS_LABELS, ticketBadgeClass, priorityBadgeClass } from "./support-data";
export type { SupportTicketRecord, TicketStatus, TicketPriority, TicketNote, UseSupportResult } from "./support-data";
