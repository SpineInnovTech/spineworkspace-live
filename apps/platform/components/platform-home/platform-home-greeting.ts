export function greetingForHour(hour: number): string {
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

/** Derive a readable display name from a console user id without exposing secrets. */
export function displayNameFromUserId(userId: string): string {
  const local = userId.split("@")[0]?.replace(/[._-]+/g, " ").trim();
  if (!local) return "there";
  return local
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(" ");
}

export function roleLabelFromViewer(input: {
  platformOwner: boolean;
  profile: string;
}): string {
  if (input.platformOwner) return "Platform owner";
  if (input.profile === "admin") return "Workspace admin";
  if (input.profile === "developer") return "Developer";
  return "Workspace member";
}