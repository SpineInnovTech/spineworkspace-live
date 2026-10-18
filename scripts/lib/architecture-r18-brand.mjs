export function collectSpacedBrandViolationsForFile(relativePath, content) {
  // Founder direction for this public site (2026-10-18): "Spine Workspace".
  // Package names, domains, and other application surfaces retain their spelling.
  if (relativePath.startsWith("apps/marketing/")) return [];

  return content.split("\n").flatMap((line) => {
    if (!line.includes("Spine Workspace")) return [];
    if (/is forbidden|informal prose only|retired terminology|predates the .*canon/i.test(line)) return [];
    return [`${relativePath}: uses "Spine Workspace" — brand is SpineWorkspace (one word)`];
  });
}
