/**
 * Navigation configuration barrel.
 *
 * All concrete data is generated from the canonical workbench spreadsheets by
 * `tools/scripts/spreadsheet-importer`. Do not add hand-maintained navigation
 * constants here; update the spreadsheet and regenerate instead.
 */
export {
  COMMON_NAVIGATION,
  ECOSYSTEM_NAVIGATION,
  PLATFORM_NAVIGATION,
  resolveCommonNavigation,
  resolveEcosystemNavigation,
  resolvePlatformNavigation,
} from "./generated/navigation";
