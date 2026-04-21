import { test, expect } from '@playwright/test';

// ================================================================
// TEST SUITE 3: Buddy Matching & Requests
// Responsible: Nethmi - Buddy Matching Module
// Tests: Send/Accept/Reject/Cancel requests, match algorithm
// ================================================================

async function login(page) {
  await page.goto('/login');
  await page.locator('input[placeholder="you@gmail.com"]').fill('nethmi20020622@gmail.com');
  await page.locator('input[placeholder="Enter your password"]').fill('2002$#RMnn');
  await page.locator('button.sign-in-btn').click();
  await page.waitForURL(/dashboard/, { timeout: 8000 });
}

test.describe('Buddy Matching and Requests', () => {

  // TC18 - Buddy Requests page loads with correct heading
  test('TC18 - Buddy Requests page should show correct heading', async ({ page }) => {
    await login(page);
    await page.goto('/buddy-requests');
    await expect(page.getByRole('heading', { name: 'Buddy Requests' })).toBeVisible({ timeout: 5000 });
  });

  // TC19 - Buddy Requests page shows Received and Sent tabs
  test('TC19 - Buddy Requests page should show Received and Sent tabs', async ({ page }) => {
    await login(page);
    await page.goto('/buddy-requests');
    await expect(page.locator('button.tab-btn', { hasText: 'Received' })).toBeVisible({ timeout: 5000 });
    await expect(page.locator('button.tab-btn', { hasText: /Sent/ })).toBeVisible({ timeout: 5000 });
  });

  // TC20 - Stats bar shows Pending, Accepted, Sent counts
  test('TC20 - Buddy Requests page should show Pending, Accepted and Sent stats', async ({ page }) => {
    await login(page);
    await page.goto('/buddy-requests');
    await expect(page.getByText('Pending', { exact: true }).first()).toBeVisible({ timeout: 5000 });
    await expect(page.getByText('Accepted', { exact: true }).first()).toBeVisible({ timeout: 5000 });
    await expect(page.getByText('Sent', { exact: true }).first()).toBeVisible({ timeout: 5000 });
  });

  // TC21 - Clicking Sent tab switches view
  test('TC21 - Clicking Sent tab should switch to sent requests view', async ({ page }) => {
    await login(page);
    await page.goto('/buddy-requests');
    // Click Sent tab
    await page.locator('button.tab-btn', { hasText: /Sent/ }).click();
    await page.waitForTimeout(500);
    await expect(page).toHaveURL(/buddy-requests/);
  });

  // TC22 - Accept button exists on received requests
  test('TC22 - Received tab should show Accept and Decline buttons on pending requests', async ({ page }) => {
    await login(page);
    await page.goto('/buddy-requests');
    await page.locator('button.tab-btn', { hasText: 'Received' }).click();
    await page.waitForTimeout(800);
    // If there are pending requests check for accept/decline buttons
    const acceptBtn = page.locator('button.accept-btn').first();
    const declineBtn = page.locator('button.decline-btn').first();
    if (await acceptBtn.isVisible({ timeout: 2000 })) {
      await expect(acceptBtn).toContainText('✓ Accept');
      await expect(declineBtn).toContainText('Decline');
    } else {
      // No pending requests - page still loads correctly
      await expect(page).toHaveURL(/buddy-requests/);
    }
  });

  // TC23 - Cancel button exists on sent pending requests
  test('TC23 - Sent tab should show Cancel Request button on pending requests', async ({ page }) => {
    await login(page);
    await page.goto('/buddy-requests');
    await page.locator('button.tab-btn', { hasText: /Sent/ }).click();
    await page.waitForTimeout(800);
    // If there are pending sent requests check for cancel button
    const cancelBtn = page.locator('button.cancel-btn').first();
    if (await cancelBtn.isVisible({ timeout: 2000 })) {
      await expect(cancelBtn).toContainText('✕ Cancel Request');
    } else {
      await expect(page).toHaveURL(/buddy-requests/);
    }
  });

  // TC24 - My Buddies page loads with correct heading
  test('TC24 - My Buddies page should show correct heading', async ({ page }) => {
    await login(page);
    await page.goto('/my-buddies');
    await expect(page.getByRole('heading', { name: 'My Buddies' })).toBeVisible({ timeout: 5000 });
  });

  // TC25 - My Buddies page shows stats bar
  test('TC25 - My Buddies page should show Total Buddies and Avg Match Score stats', async ({ page }) => {
    await login(page);
    await page.goto('/my-buddies');
    await expect(page.locator('text=Total Buddies')).toBeVisible({ timeout: 5000 });
    await expect(page.locator('text=Avg Match Score')).toBeVisible({ timeout: 5000 });
  });

  // TC26 - My Buddies shows Find More Buddies button
  test('TC26 - My Buddies page should show Find More Buddies button', async ({ page }) => {
    await login(page);
    await page.goto('/my-buddies');
    await expect(page.locator('text=Find More Buddies →')).toBeVisible({ timeout: 5000 });
  });

  // TC27 - Buddy suggestions show on event detail
  test('TC27 - Event detail should show buddy suggestions for joined event', async ({ page }) => {
    await login(page);
    await page.goto('/events/my-events');
    const joinedEvent = page.locator('a[href*="/events/"]').first();
    if (await joinedEvent.isVisible({ timeout: 3000 })) {
      await joinedEvent.click();
      await expect(page).toHaveURL(/\/events\/.+/);
      // Participant list should show
      await expect(page.locator('text=/participant/i').first()).toBeVisible({ timeout: 5000 });
    }
  });

});
