import { chromium } from "@playwright/test";
const target = process.argv[2];
if (!["--preflight", "web", "marketing"].includes(target))
  throw new Error("Invalid frontend smoke target");
const browser = await chromium.launch();
try {
  if (target !== "--preflight") {
    const url =
      target === "web"
        ? "https://app.test.spineworkspace.com/login"
        : "https://marketing-site.test.spineworkspace.com/solutions/account-success?preview=1";
    const page = await browser.newPage();
    const response = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30000 });
    if (response?.status() !== 200 || new URL(page.url()).origin !== new URL(url).origin)
      throw new Error("Unexpected frontend response or environment redirect");
    if (target === "web") {
      if (
        await page
          .getByRole("heading", { name: "Sign-in is temporarily unavailable", exact: true })
          .count()
      )
        throw new Error("Identity is unavailable");
      await page
        .getByRole("heading", { name: "Sign in to your workspace", exact: true })
        .waitFor({ timeout: 15000 });
    } else {
      await page
        .getByRole("heading", { name: /Account Success/i })
        .first()
        .waitFor({ timeout: 15000 });
      const signup = page.getByRole("link", { name: /sign up|get started|start free/i }).first();
      await signup.waitFor({ timeout: 15000 });
      const destination = new URL(await signup.getAttribute("href"), page.url());
      if (
        !["https://app.test.spineworkspace.com", "https://auth.test.spineworkspace.com"].includes(
          destination.origin
        )
      )
        throw new Error("Signup leaves the TEST environment");
    }
    if (new URL(page.url()).origin !== new URL(url).origin)
      throw new Error("Frontend redirected after hydration");
    console.log(
      JSON.stringify({ target, status: "rendered_entry_verified", authenticated_journey: false })
    );
  }
} finally {
  await browser.close();
}
