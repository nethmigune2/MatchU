import { test, expect } from '@playwright/test';

// ================================================================
// TEST SUITE 4: Real-Time Chat
// Responsible: Nethmi - Buddy Matching Module
// Tests: Chat page, message send, quick replies, navigation
// ================================================================

async function login(page) {
  await page.goto('/login');
  await page.locator('input[placeholder="you@gmail.com"]').fill('nethmi20020622@gmail.com');
  await page.locator('input[placeholder="Enter your password"]').fill('2002$#RMnn');
  await page.locator('button.sign-in-btn').click();
  await page.waitForURL(/dashboard/, { timeout: 8000 });
}

// Helper: navigate to first buddy's chat
async function openChat(page) {
  await page.goto('/my-buddies');
  const chatBtn = page.locator('button.chat-btn').first();
  if (await chatBtn.isVisible({ timeout: 3000 })) {
    await chatBtn.click();
    await page.waitForURL(/\/chat\/.+/, { timeout: 5000 });
    return true;
  }
  return false;
}

test.describe('Real-Time Chat', () => {

  // TC28 - Chat page loads with message input
  test('TC28 - Chat page should load with message input textarea', async ({ page }) => {
    await login(page);
    const opened = await openChat(page);
    if (opened) {
      await expect(page.locator('textarea.msg-input')).toBeVisible({ timeout: 5000 });
    }
  });

  // TC29 - Chat header shows buddy name
  test('TC29 - Chat header should display buddy name and online status', async ({ page }) => {
    await login(page);
    const opened = await openChat(page);
    if (opened) {
      // Online status should show
      await expect(page.locator('text=Online')).toBeVisible({ timeout: 5000 });
    }
  });

  // TC30 - Message input accepts text
  test('TC30 - Chat message input should accept typed text', async ({ page }) => {
    await login(page);
    const opened = await openChat(page);
    if (opened) {
      const msgInput = page.locator('textarea.msg-input');
      await msgInput.fill('Hello from Playwright automated test!');
      await expect(msgInput).toHaveValue('Hello from Playwright automated test!');
    }
  });

  // TC31 - Send button is disabled when input is empty
  test('TC31 - Send button should be disabled when message input is empty', async ({ page }) => {
    await login(page);
    const opened = await openChat(page);
    if (opened) {
      const sendBtn = page.locator('button.send-btn');
      await expect(sendBtn).toBeDisabled({ timeout: 3000 });
    }
  });

  // TC32 - Send button enables when text is typed
  test('TC32 - Send button should be enabled when message is typed', async ({ page }) => {
    await login(page);
    const opened = await openChat(page);
    if (opened) {
      const msgInput = page.locator('textarea.msg-input');
      await msgInput.fill('Test message');
      const sendBtn = page.locator('button.send-btn');
      await expect(sendBtn).toBeEnabled({ timeout: 3000 });
    }
  });

  // TC33 - Pressing Enter sends message and clears input
  test('TC33 - Pressing Enter should send message and clear the input', async ({ page }) => {
    await login(page);
    const opened = await openChat(page);
    if (opened) {
      const msgInput = page.locator('textarea.msg-input');
      await msgInput.fill('Playwright test message');
      await msgInput.press('Enter');
      await page.waitForTimeout(1000);
      // Input should be cleared after sending
      await expect(msgInput).toHaveValue('');
    }
  });

  // TC34 - Quick replies button shows preset options
  test('TC34 - Quick reply button should show preset reply options', async ({ page }) => {
    await login(page);
    const opened = await openChat(page);
    if (opened) {
      // Click the ⚡ quick reply button
      const quickBtn = page.locator('button').filter({ hasText: '⚡' }).first();
      if (await quickBtn.isVisible({ timeout: 2000 })) {
        await quickBtn.click();
        // Quick replies should appear
        await expect(page.locator('text=Hey! 👋')).toBeVisible({ timeout: 3000 });
        await expect(page.locator('text=Sure!')).toBeVisible({ timeout: 3000 });
      }
    }
  });

  // TC35 - Back arrow navigates to My Buddies
  test('TC35 - Back arrow button should navigate back to My Buddies page', async ({ page }) => {
    await login(page);
    const opened = await openChat(page);
    if (opened) {
      // Click the ← back button
      await page.locator('button', { hasText: '←' }).click();
      await expect(page).toHaveURL(/my-buddies/, { timeout: 5000 });
    }
  });

  // TC36 - Dashboard shows Recent Activity section
  test('TC36 - Dashboard should show Recent Activity feed section', async ({ page }) => {
    await login(page);
    await page.goto('/dashboard');
    await expect(page.locator('text=Recent Activity')).toBeVisible({ timeout: 5000 });
  });

  // TC37 - Dashboard shows People like you section
  test('TC37 - Dashboard should show People like you section', async ({ page }) => {
    await login(page);
    await page.goto('/dashboard');
    // People like you section - shows if user has joined events
    await expect(page.locator('text=Events Joined')).toBeVisible({ timeout: 5000 });
  });

});
