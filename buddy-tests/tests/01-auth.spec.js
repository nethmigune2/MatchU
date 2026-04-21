import { test, expect } from '@playwright/test';

// ================================================================
// TEST SUITE 1: Login & Register
// Responsible: Nethmi - Buddy Matching Module
// Tests: Authentication, Email Verification, Forgot Password
// ================================================================

test.describe('Login and Register', () => {

  // TC01 - Login page loads with correct elements
  test('TC01 - Login page should display email and password fields', async ({ page }) => {
    await page.goto('/login');
    // Check email input exists with correct placeholder
    await expect(page.locator('input[placeholder="you@gmail.com"]')).toBeVisible();
    // Check password input exists
    await expect(page.locator('input[placeholder="Enter your password"]')).toBeVisible();
    // Check sign in button exists
    await expect(page.locator('button.sign-in-btn')).toBeVisible();
  });

  // TC02 - Login fails with wrong credentials
  test('TC02 - Login should show error with incorrect credentials', async ({ page }) => {
    await page.goto('/login');
    await page.locator('input[placeholder="you@gmail.com"]').fill('wronguser@test.com');
    await page.locator('input[placeholder="Enter your password"]').fill('wrongpassword123');
    await page.locator('button.sign-in-btn').click();
    // Should stay on login - not redirect to dashboard
    await expect(page).toHaveURL(/login/, { timeout: 6000 });
  });

  // TC03 - Login succeeds with valid credentials
  test('TC03 - Login should redirect to dashboard with valid credentials', async ({ page }) => {
    await page.goto('/login');
    await page.locator('input[placeholder="you@gmail.com"]').fill('nethmi20020622@gmail.com');
    await page.locator('input[placeholder="Enter your password"]').fill('2002$#RMnn');
    await page.locator('button.sign-in-btn').click();
    // Should redirect to dashboard
    await expect(page).toHaveURL(/dashboard/, { timeout: 8000 });
  });

  // TC04 - Protected route redirects to login when not logged in
  test('TC04 - Dashboard should redirect to login when not authenticated', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page).toHaveURL(/login/, { timeout: 5000 });
  });

  // TC05 - Register page shows 3 step wizard
  test('TC05 - Register page should show 3-step wizard (Account, Profile, Interests)', async ({ page }) => {
    await page.goto('/register');
    await expect(page.getByText('Account', { exact: true }).first()).toBeVisible();
    await expect(page.getByText('Profile', { exact: true }).first()).toBeVisible();
    await expect(page.getByText('Interests', { exact: true }).first()).toBeVisible();
  });

  // TC06 - Register step 1 validates empty name
  test('TC06 - Register step 1 should validate required name field', async ({ page }) => {
    await page.goto('/register');
    // Try to go to next step without name
    await page.locator('button.next-btn').click();
    // Should stay on step 1 (Account)
    await expect(page.locator('input[placeholder="Your full name"]')).toBeVisible();
  });

  // TC07 - Register step 3 validates interests selection
  test('TC07 - Register should show error when no interests selected', async ({ page }) => {
    await page.goto('/register');
    // Fill step 1 (Account)
    await page.locator('input[placeholder="Your full name"]').fill('Test Student');
    await page.locator('input[placeholder="you@gmail.com"]').fill('teststudent999@gmail.com');
    await page.locator('input[placeholder="Minimum 6 characters"]').fill('test1234');
    await page.locator('button.next-btn').click();
    await page.waitForTimeout(500);
    // Fill step 2 (Profile) — faculty and year are required before advancing
    await page.locator('select').first().selectOption('Faculty of Computing');
    await page.locator('select').nth(1).selectOption('1');
    await page.locator('button.next-btn').click();
    await page.waitForTimeout(500);
    // On step 3 (Interests) - try to submit without selecting any interests
    await page.locator('button.next-btn').click();
    // Should show interest validation error
    await expect(page.locator('text=/Please select at least one interest/i')).toBeVisible({ timeout: 3000 });
  });

  // TC08 - Forgot password page loads
  test('TC08 - Forgot password page should load with email input', async ({ page }) => {
    await page.goto('/forgot-password');
    await expect(page.locator('input[type="email"], input[placeholder*="email" i]')).toBeVisible();
  });

});
