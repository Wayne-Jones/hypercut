import { test, expect } from '@playwright/test';
import { healthSchema } from '@hypercut/shared';

test.describe('App Integration', () => {
  let serverUrl: string;
  let webUrl: string;

  test.beforeEach(async ({ page }) => {
    // Wait for both servers to be ready
    await Promise.all([
      new Promise((resolve) => {
        const checkServer = async (): Promise<void> => {
          try {
            const response = await fetch(serverUrl + '/health');
            if (response.ok) resolve();
            else setTimeout(checkServer, 500);
          } catch {
            setTimeout(checkServer, 500);
          }
        };
        checkServer();
      }),
      new Promise((resolve) => {
        const checkWeb = async (): Promise<void> => {
          try {
            await page.goto(webUrl, { waitUntil: 'networkidle' });
            if (document.readyState === 'interactive') resolve();
            else setTimeout(checkWeb, 500);
          } catch {
            setTimeout(checkWeb, 500);
          }
        };
        checkWeb();
      }),
    ]);

    serverUrl = process.env.PLAYWRIGHT_SERVER_URL || 'http://localhost:8787';
    webUrl = process.env.PLAYWRIGHT_WEB_URL || 'http://localhost:3000';
  });

  test('Health endpoint returns correct schema shape', async ({ page }) => {
    const response = await page.getByRole('heading', { name: 'Marker' }).first();
    expect(response).toBeVisible();
    
    // Verify health endpoint through dev proxy
    const healthResponse = await fetch(serverUrl + '/health');
    expect(healthResponse.status).toBe(200);

    const healthData = await healthSchema.parseAsync(healthResponse.json());
    expect(healthData).toHaveProperty('status');
    expect(healthData).toHaveProperty('timestamp');
  });

  test('Marker page renders correctly', async ({ page }) => {
    await page.goto(webUrl);
    
    // Check for marker content
    const title = await page.title();
    expect(title).toContain('Marker');
    
    const heading = await page.getByRole('heading').first().textContent();
    expect(heading).toBeTruthy();
  });

  test('Shared schema is accessible from both apps', async ({ page }) => {
    // Health endpoint should return the shared schema structure
    const healthResponse = await fetch(serverUrl + '/health');
    
    const healthData = await healthSchema.parseAsync(healthResponse.json());
    expect(healthData.status).toBe('ok');
  });
});
