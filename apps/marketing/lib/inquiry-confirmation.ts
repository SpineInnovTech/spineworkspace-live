/**
 * Short-lived browser marker set only after the public inquiry endpoint returns
 * an accepted result. It prevents the confirmation URL itself from being used
 * as evidence that a submission succeeded.
 */
export const INQUIRY_CONFIRMATION_COOKIE = "spine_inquiry_accepted";
export const INQUIRY_CONFIRMATION_MAX_AGE_SECONDS = 10 * 60;
