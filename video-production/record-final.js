const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

(async () => {
  // Ensure videos directory exists
  const videoDir = path.join(__dirname, 'videos');
  if (!fs.existsSync(videoDir)) fs.mkdirSync(videoDir, { recursive: true });

  const browser = await chromium.launch({ 
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu']
  });
  
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 1,
    recordVideo: {
      dir: videoDir,
      size: { width: 1920, height: 1080 }
    }
  });
  
  const page = await context.newPage();
  const htmlPath = path.join(__dirname, 'integratewise-explainer.html');
  
  console.log('Loading animation...');
  await page.goto('file://' + htmlPath, { waitUntil: 'load' });
  console.log('Animation started. Recording for 95 seconds...');
  
  // Wait for full animation + buffer
  await page.waitForTimeout(95000);
  
  console.log('Animation complete. Finalizing video...');
  
  // Get video path before closing
  const videoPath = await page.video().path();
  console.log('Video recorded at:', videoPath);
  
  await context.close();
  await browser.close();
  
  // Convert WebM to MP4 using ffmpeg
  console.log('Converting to MP4...');
  const { execSync } = require('child_process');
  const outputFile = path.join(__dirname, 'IntegrateWise-Product-Explainer.mp4');
  
  try {
    execSync(
      `ffmpeg -y -i "${videoPath}" -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -movflags +faststart "${outputFile}"`,
      { stdio: 'inherit' }
    );
    console.log('MP4 created at:', outputFile);
  } catch (e) {
    console.error('FFmpeg conversion failed, using original WebM:', e.message);
    // Copy the WebM as fallback
    fs.copyFileSync(videoPath, path.join(__dirname, 'IntegrateWise-Product-Explainer.webm'));
    console.log('WebM saved as fallback');
  }
  
  console.log('DONE');
})();
