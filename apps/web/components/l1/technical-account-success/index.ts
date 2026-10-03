/**
 * Technical Account Success Domain — Component Exports
 * L1 account-health work surface for technical-account-success.spineworkspace.com.
 */
export { TechnicalAccountWorkbench } from "./tac-workbench";
export {
  TacAccountsView,
  TacIntegrationHealthView,
  TacEscalationsView,
} from "./tac-views";
export { useTechnicalAccounts, HEALTH_BAND_LABELS, healthBadgeClass } from "./tac-data";
export type { TechnicalAccountRecord, HealthBand, TechnicalNote } from "./tac-data";
