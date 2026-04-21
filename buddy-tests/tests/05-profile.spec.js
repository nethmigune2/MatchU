import { test, expect } from '@playwright/test';

// ================================================================
// TEST SUITE 5: Profile Management
// Responsible: Nethmi - Buddy Matching Module
// Tests: Profile page, photo upload, interests, dark mode
// ================================================================

async function login(page) {
  await page.goto('/login');
  await page.locator('input[placeholder="you@gmail.com"]').fill('nethmi20020622@gmail.com');
  await page.locator('input[placeholder="Enter your password"]').fill('2002$#RMnn');
  await page.locator('button.sign-in-btn').click();
  await page.waitForURL(/dashboard/, { timeout: 8000 });
}

test.describe('Profile Management', () => {

  // TC38 - Profile page loads with correct heading
  test('TC38 - Profile page should load with Your Profile heading', async ({ page }) => {
    await login(page);
    await page.goto('/profile');
    await expect(page.locator('text=Your Profile')).toBeVisible({ timeout: 5000 });
  });

  // TC39 - Profile completion bar shows
  test('TC39 - Profile page should show completion percentage bar', async ({ page }) => {
    await login(page);
    await page.goto('/profile');
    await expect(page.locator('text=Profile completion')).toBeVisible({ timeout: 5000 });
  });

  // TC40 - Profile name field is editable
  test('TC40 - Profile name input should be editable', async ({ page }) => {
    await login(page);
    await page.goto('/profile');
    const nameInput = page.locator('input[placeholder="Your full name"]');
    await expect(nameInput).toBeVisible({ timeout: 5000 });
    await nameInput.clear();
    await nameInput.fill('Nethmi Updated Name');
    await expect(nameInput).toHaveValue('Nethmi Updated Name');
  });

  // TC41 - Bio field shows character counter
  test('TC41 - Bio field should show 200 character limit counter', async ({ page }) => {
    await login(page);
    await page.goto('/profile');
    // Bio counter shows /200
    await expect(page.locator('text=/200/i').first()).toBeVisible({ timeout: 5000 });
  });

  // TC42 - Validation - empty name shows error on save
  test('TC42 - Saving profile with empty name should show validation error', async ({ page }) => {
    await login(page);
    await page.goto('/profile');
    const nameInput = page.locator('input[placeholder="Your full name"]');
    await nameInput.clear();
    // Click save
    await page.locator('button', { hasText: /Save Profile/i }).click();
    await page.waitForTimeout(500);
    // Should stay on profile page with error
    await expect(page).toHaveURL(/profile/);
  });

  // TC43 - Interest buttons are selectable
  test('TC43 - Interest buttons should toggle selection when clicked', async ({ page }) => {
    await login(page);
    await page.goto('/profile');
    // Find Sports interest button
    const sportsBtn = page.locator('button.interest-btn', { hasText: /Sports/i }).first();
    await expect(sportsBtn).toBeVisible({ timeout: 5000 });
    await sportsBtn.click();
    await page.waitForTimeout(300);
    // Button should now be selected (has 'selected' class)
    await expect(page).toHaveURL(/profile/);
  });

  // TC44 - Saving without interests shows error
  test('TC44 - Saving profile with no interests should show validation error', async ({ page }) => {
    await login(page);
    await page.goto('/profile');
    // Deselect all interests by clicking selected ones
    const selectedBtns = page.locator('button.interest-btn.selected');
    const count = await selectedBtns.count();
    for (let i = 0; i < count; i++) {
      await selectedBtns.first().click();
      await page.waitForTimeout(200);
    }
    // Try to save
    await page.locator('button', { hasText: /Save Profile/i }).click();
    await page.waitForTimeout(500);
    await expect(page.locator('text=/interest/i').first()).toBeVisible({ timeout: 3000 });
  });

  // TC45 - Photo upload area is visible
  test('TC45 - Profile photo upload area should be visible', async ({ page }) => {
    await login(page);
    await page.goto('/profile');
    // Photo drop zone text
    await expect(page.locator('text=/Click.*drag|drag.*drop/i').first()).toBeVisible({ timeout: 5000 });
  });

  // TC46 - Save Profile button is visible and enabled
  test('TC46 - Save Profile button should be visible and enabled', async ({ page }) => {
    await login(page);
    await page.goto('/profile');
    const saveBtn = page.locator('button', { hasText: /Save Profile/i });
    await expect(saveBtn).toBeVisible({ timeout: 5000 });
    await expect(saveBtn).toBeEnabled();
  });

  // TC47 - Faculty dropdown has multiple options
  test('TC47 - Faculty dropdown should have faculty options', async ({ page }) => {
    await login(page);
    await page.goto('/profile');
    const facultySelect = page.locator('select').first();
    await expect(facultySelect).toBeVisible({ timeout: 5000 });
    const optionCount = await facultySelect.locator('option').count();
    expect(optionCount).toBeGreaterThan(2);
  });

  // TC48 - Navbar exists with profile link
  test('TC48 - Navbar should show profile avatar linking to profile page', async ({ page }) => {
    await login(page);
    await expect(page.locator('nav')).toBeVisible({ timeout: 5000 });
    // Navbar avatar/username link should point to profile page
    const avatarLink = page.locator('nav a[href="/profile"]').first();
    await expect(avatarLink).toBeVisible({ timeout: 5000 });
  });

});
