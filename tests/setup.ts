// Playwright test setup for Windows compatibility
import { defineConfig } from '@playwright/test';

export default defineConfig({
  // Ensure consistent browser behavior across platforms
  use: {
    baseURL: 'http://localhost:3000',
    viewport: { width: 1280, height: 720 },
    // Windows-specific settings for Playwright
    ignoreHTTPSErrors: false,
  },

  // Test configuration
  timeout: 60 * 1000,
});
