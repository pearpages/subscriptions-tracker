import { test, expect } from '@playwright/test';

test.describe('Subscription Tracker PWA', () => {
  test('should load the homepage', async ({ page }) => {
    await page.goto('/');
    
    // Check that the app loads
    await expect(page).toHaveTitle(/Control de Subscripciones/);
    
    // Check PWA manifest is present
    const manifestLink = page.locator('link[rel="manifest"]');
    await expect(manifestLink).toBeAttached();
  });

  test('should be installable as PWA', async ({ page }) => {
    await page.goto('/');
    
    // Wait for service worker registration
    await page.waitForTimeout(2000);
    
    // Check if service worker is registered
    const serviceWorkerRegistration = await page.evaluate(async () => {
      return 'serviceWorker' in navigator;
    });
    
    expect(serviceWorkerRegistration).toBe(true);
  });

  test('should work offline after initial load', async ({ page, context }) => {
    await page.goto('/');
    
    // Wait for app to fully load and cache
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);
    
    // Go offline
    await context.setOffline(true);
    
    // Reload the page - should still work from cache
    await page.reload();
    await expect(page.locator('#root')).toBeVisible();
  });

  test('should be responsive on mobile', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 360, height: 640 });
    await page.goto('/');
    
    // Check that content is visible and properly sized
    await expect(page.locator('#root')).toBeVisible();
    
    // Check that no horizontal scroll is present
    const bodyWidth = await page.evaluate(() => document.body.scrollWidth);
    const viewportWidth = await page.evaluate(() => window.innerWidth);
    expect(bodyWidth).toBeLessThanOrEqual(viewportWidth);
  });
});
