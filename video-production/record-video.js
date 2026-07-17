const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ 
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 1,
    recordVideo: {
      dir: path.join(__dirname, 'videos'),
      size: { width: 1920, height: 1080 }
    }
  });
  
  const page = await context.newPage();
  
  const htmlPath = path.join(__dirname, 'integratewise-explainer.html');
  console.log('Loading:', htmlPath);
  
  await page.goto(`file://${htmlPath}`, { waitUntil: 'load' });
  console.log('Page loaded. Starting animation...');
  
  // Wait for the full 92 seconds of animation + buffer
  await page.waitForTimeout(95000);
  
  console.log('Animation complete. Closing context...');
  
  // Close context to finalize video
  const videoPath = await page.video().path();
  console.log('Video recorded at:', videoPath);
  
  await context.close();
  await browser.close();
  
  console.log('Recording complete!');
})();
