/** Browser-level styling proof: text presence alone misses a broken CSS cascade. */
export async function verifyAuthLayout(page) {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.locator('[data-auth-card] input[type="email"]').waitFor();
    const metrics = await page.evaluate(() => {
      const card = document.querySelector("[data-auth-card]");
      const heading = card.querySelector("h1");
      const layout = document.querySelector("[data-auth-layout]");
      const bounds = card.getBoundingClientRect();
      return { direction: getComputedStyle(layout).flexDirection, padding: parseFloat(getComputedStyle(card).paddingLeft),
        headingSize: parseFloat(getComputedStyle(heading).fontSize), left: bounds.left, right: bounds.right,
        width: innerWidth, overflow: document.documentElement.scrollWidth > innerWidth,
        fields: [...card.querySelectorAll('input[type="email"], input[type="password"]')].map(input => ({
          height: input.getBoundingClientRect().height, font: parseFloat(getComputedStyle(input).fontSize),
        })) };
    });
    if (metrics.direction !== (width >= 1024 ? "row" : "column") || metrics.padding < 20 || metrics.headingSize < 20
      || metrics.left < 0 || metrics.right > metrics.width || metrics.overflow
      || metrics.fields.some(field => field.height < 44 || field.font < 16))
      throw new Error(`Auth layout is broken at ${width}px: ${JSON.stringify(metrics)}`);
  }
}
