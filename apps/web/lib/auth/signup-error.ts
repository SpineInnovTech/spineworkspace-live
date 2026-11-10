const messages: Readonly<Record<string, string>> = {
  USER_ALREADY_EXISTS: "An account already exists. Sign in instead, or use the email-code sign-in option.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "An account already exists. Sign in instead, or use the email-code sign-in option.",
  EMAIL_ALREADY_EXISTS: "An account already exists. Sign in instead, or use the email-code sign-in option.",
  PASSWORD_TOO_SHORT: "Choose a longer password, then try again.",
  PASSWORD_TOO_LONG: "Choose a shorter password, then try again.",
  PASSWORD_TOO_WEAK: "Choose a stronger password, then try again.",
  INVALID_PASSWORD: "The password does not meet the account requirements. Choose another password.",
  INVALID_EMAIL: "Check your email address, then try again.",
  VALIDATION_ERROR: "Check your name, email address and password, then try again.",
  INVALID_ORIGIN: "This sign-up page is not approved by the identity service. The test sign-in configuration needs attention.",
  SIGN_UP_DISABLED: "Account creation is disabled in this environment. The test sign-in configuration needs attention.",
  SIGNUP_DISABLED: "Account creation is disabled in this environment. The test sign-in configuration needs attention.",
  EMAIL_PASSWORD_SIGN_UP_DISABLED: "Email and password account creation is disabled in this environment. The test sign-in configuration needs attention.",
  TOO_MANY_REQUESTS: "Too many attempts. Wait a moment before trying again.",
  RATE_LIMIT_EXCEEDED: "Too many attempts. Wait a moment before trying again.",
  WEAK_PASSWORD: "Choose a password that meets the account requirements, then try again.",
  SIGNUP_CONFIGURATION: "Sign-up is unavailable with the current identity configuration. This environment's sign-in settings need attention.",
  EMAIL_NOT_CONFIRMED: "Verify your email address, or use the email-code sign-in option to continue.",
  SIGNUP_SERVICE_ERROR: "The sign-up service could not complete your request. Try again shortly.",
};

// The installed Neon adapter normalizes provider codes before returning or
// throwing them. These aliases are fixed categories, never arbitrary output.
const aliases: Readonly<Record<string, string>> = {
  user_already_exists: "USER_ALREADY_EXISTS",
  email_exists: "EMAIL_ALREADY_EXISTS",
  weak_password: "WEAK_PASSWORD",
  email_address_invalid: "INVALID_EMAIL",
  validation_failed: "VALIDATION_ERROR",
  bad_json: "VALIDATION_ERROR",
  over_request_rate_limit: "TOO_MANY_REQUESTS",
  over_email_send_rate_limit: "TOO_MANY_REQUESTS",
  feature_not_supported: "SIGNUP_CONFIGURATION",
  not_implemented: "SIGNUP_CONFIGURATION",
  email_not_confirmed: "EMAIL_NOT_CONFIRMED",
  unexpected_failure: "SIGNUP_SERVICE_ERROR",
  internal_error: "SIGNUP_SERVICE_ERROR",
};

/** Never interpolate provider messages, submitted identity, or arbitrary codes. */
export function signupErrorMessage(failure: unknown): string {
  const record = failure && typeof failure === "object" ? failure as Record<string, unknown> : {};
  const status = typeof record.status === "number" && Number.isInteger(record.status) && record.status >= 400 && record.status <= 599
    ? record.status : null;
  const knownCode = typeof record.code === "string" && Object.hasOwn(aliases, record.code) ? aliases[record.code] : record.code;
  const code = typeof knownCode === "string" && Object.hasOwn(messages, knownCode) ? knownCode
    : status && status < 500 ? "SIGNUP_REJECTED" : "SIGNUP_UNAVAILABLE";
  const message = messages[code] ?? (code === "SIGNUP_REJECTED"
    ? "Could not create your account. Check the details and try again."
    : "The sign-up service could not complete your request. Try again shortly.");
  return `${message} Reference: ${code}${status ? ` (HTTP ${status})` : ""}.`;
}
