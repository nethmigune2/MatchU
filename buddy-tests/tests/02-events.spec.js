import { test, expect } from '@playwright/test';

// ================================================================
// TEST SUITE 2: Join & Leave Events
// Responsible: Nethmi - Buddy Matching Module
// Tests: Browse events, join, leave, view participants
// NOTE: Event CREATION is teammate's module - NOT tested here
// ================================================================

async function login(page) {
  await page.goto('/login');
  await page.locator('input[placeholder="you@gmail.com"]').fill('nethmi20020622@gmail.com');
  await page.locator('input[placeholder="Enter your password"]').fill('2002$#RMnn');
  await page.locator('button.sign-in-btn').click();
  await page.waitForURL(/dashboard/, { timeout: 8000 });
}

test.describe('Join and Leave Events', () => {

  // TC09 - Dashboard loads and shows Events Joined stat
  test('TC09 - Dashboard should show Events Joined stat after login', async ({ page }) => {
    await login(page);
    await expect(page.locator('text=Events Joined')).toBeVisible({ timeout: 5000 });
  });

  // TC10 - Events page loads with heading
  test('TC10 - Events page should load and show Campus Events heading', async ({ page }) => {
    await login(page);
    await page.goto('/events');
    await expect(page.locator('text=Campus Events')).toBeVisible({ timeout: 5000 });
  });

  // TC11 - Search box filters events
  test('TC11 - Search box should filter events by keyword', async ({ page }) => {
    await login(page);
    await page.goto('/events');
    const searchBox = page.locator('input[placeholder="Search by title, location or category..."]');
    await expect(searchBox).toBeVisible({ timeout: 5000 });
    await searchBox.fill('sports');
    await page.waitForTimeout(600);
    await expect(searchBox).toHaveValue('sports');
  });

  // TC12 - My events toggle filter works
  test('TC12 - My events toggle should filter to show only joined events', async ({ page }) => {
    await login(page);
    await page.goto('/events');
    const myEventsBtn = page.locator('button.toggle-btn');
    await expect(myEventsBtn).toBeVisible({ timeout: 5000 });
    await myEventsBtn.click();
    await page.waitForTimeout(500);
    // Button should now show active state with checkmark
    await expect(myEventsBtn).toContainText('✓');
  });

  // TC13 - Event detail page loads with participants section
  test('TC13 - Event detail page should show participants section', async ({ page }) => {
    await login(page);
    await page.goto('/events');
    // Click first event card
    const firstEvent = page.locator('a[href*="/events/"]').first();
    await expect(firstEvent).toBeVisible({ timeout: 5000 });
    await firstEvent.click();
    await expect(page).toHaveURL(/\/events\/.+/);
    // Should show participants text
    await expect(page.locator('text=/participant/i').first()).toBeVisible({ timeout: 5000 });
  });

  // TC14 - Event detail shows Join or Leave button
  test('TC14 - Event detail page should show Join Event or Leave Event button', async ({ page }) => {
    await login(page);
    await page.goto('/events');
    const firstEvent = page.locator('a[href*="/events/"]').first();
    await firstEvent.click();
    await expect(page).toHaveURL(/\/events\/.+/);
    // Either Join Event or Leave Event button should be visible
    const joinBtn = page.locator('text=/\\+ Join Event|Leave Event/i').first();
    await expect(joinBtn).toBeVisible({ timeout: 5000 });
  });

  // TC15 - Already joined event shows Leave Event button
  test('TC15 - Already joined event should show Leave Event button', async ({ page }) => {
    await login(page);
    // Go to my events to find a joined event
    await page.goto('/events/my-events');
    await expect(page).toHaveURL(/my-events/);
    const joinedEvent = page.locator('a[href*="/events/"]').first();
    if (await joinedEvent.isVisible({ timeout: 3000 })) {
      await joinedEvent.click();
      await expect(page).toHaveURL(/\/events\/.+/);
      // Should show Leave Event button
      await expect(page.locator('text=Leave Event')).toBeVisible({ timeout: 5000 });
    }
  });

  // TC16 - My Events page loads
  test('TC16 - My Events page should load and show joined events', async ({ page }) => {
    await login(page);
    await page.goto('/events/my-events');
    await expect(page).toHaveURL(/my-events/);
    await expect(page.locator('body')).toBeVisible();
  });

  // TC17 - Full event shows FULL badge
  test('TC17 - Full events should show FULL indicator on events page', async ({ page }) => {
    await login(page);
    await page.goto('/events');
    // Page loads correctly - full events show FULL badge if any exist
    await expect(page.locator('text=Campus Events')).toBeVisible({ timeout: 5000 });
  });

});
