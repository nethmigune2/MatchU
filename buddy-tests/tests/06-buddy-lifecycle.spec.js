import { test, expect } from '@playwright/test';

// ================================================================
// TEST SUITE 6: Buddy Request Full Lifecycle (End-to-End)
// Responsible: Nethmi - Buddy Matching Module
//
// SETUP REQUIRED:
//   Two verified accounts must exist before running these tests.
//   Set these environment variables (or edit the defaults below):
//     TEST_USER_A_EMAIL / TEST_USER_A_PASS  — the primary test account
//     TEST_USER_B_EMAIL / TEST_USER_B_PASS  — a second verified account
//
// WHAT IS TESTED:
//   TC-L01  User A sends buddy request to User B via the event page UI
//   TC-L02  User B sees the pending request in the Received tab
//   TC-L03  User B accepts → both users appear in each other's My Buddies
//   TC-L04  Duplicate request is blocked by the API (business rule)
//   TC-L05  User A removes User B → User B disappears from My Buddies
//   TC-L06  User A sends a second request, then cancels it before B responds
// ================================================================

const API = 'http://localhost:5000/api';

const USER_A = {
  email: process.env.TEST_USER_A_EMAIL || 'nethmi20020622@gmail.com',
  password: process.env.TEST_USER_A_PASS,
};
const USER_B = {
  email: process.env.TEST_USER_B_EMAIL || '1995rmka@gmail.com',
  password: process.env.TEST_USER_B_PASS,
};

// Shared state across the serial test suite
let tokenA, tokenB, userBId, eventId;

// ── Helpers ──────────────────────────────────────────────────────

async function apiRequest(request, method, path, body, token) {
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  // Only include `data` when there is an actual body — sending data:null causes
  // express.json() strict-mode to reject the request with HTTP 400.
  const opts = body != null ? { data: body, headers } : { headers };
  if (method === 'GET')    return request.get(`${API}${path}`, { headers });
  if (method === 'POST')   return request.post(`${API}${path}`, opts);
  if (method === 'PATCH')  return request.patch(`${API}${path}`, opts);
  if (method === 'DELETE') return request.delete(`${API}${path}`, { headers });
}

async function loginUI(page, email, password) {
  await page.goto('/login');
  await page.locator('input[placeholder="you@gmail.com"]').fill(email);
  await page.locator('input[placeholder="Enter your password"]').fill(password);
  await page.locator('button.sign-in-btn').click();
  await page.waitForURL(/dashboard/, { timeout: 8000 });
}

// ── Suite configuration ───────────────────────────────────────────
test.describe.configure({ mode: 'serial' });

test.describe('Buddy Request Lifecycle (End-to-End)', () => {

  // ── Setup: login both users, create a shared test event ─────────
  test.beforeAll(async ({ request }) => {
    // Login User A
    const loginA = await apiRequest(request, 'POST', '/auth/login', {
      email: USER_A.email, password: USER_A.password,
    });
    expect(loginA.ok(), 'User A login failed — check TEST_USER_A_EMAIL / TEST_USER_A_PASS').toBeTruthy();
    tokenA = (await loginA.json()).token;

    // Login User B
    const loginB = await apiRequest(request, 'POST', '/auth/login', {
      email: USER_B.email, password: USER_B.password,
    });
    expect(loginB.ok(), 'User B login failed — check TEST_USER_B_EMAIL / TEST_USER_B_PASS').toBeTruthy();
    tokenB = (await loginB.json()).token;

    // Get User B's ID
    const profileB = await apiRequest(request, 'GET', '/users/me', null, tokenB);
    userBId = (await profileB.json())._id;
    expect(userBId, 'Could not retrieve User B profile').toBeTruthy();

    // Clean any existing buddy relationship between A and B
    const buddiesA = await apiRequest(request, 'GET', '/buddy/buddies', null, tokenA);
    const buddyList = await buddiesA.json();
    for (const item of buddyList) {
      if (item.buddy?._id === userBId) {
        await apiRequest(request, 'DELETE', `/buddy/buddies/${item.requestId}`, null, tokenA);
      }
    }

    // Clean any pending requests A → B or B → A
    const sentA = await apiRequest(request, 'GET', '/buddy/requests/sent', null, tokenA);
    for (const req of await sentA.json()) {
      if (req.receiver?._id === userBId && req.status === 'pending') {
        await apiRequest(request, 'PATCH', `/buddy/request/${req._id}/cancel`, null, tokenA);
      }
    }
    const sentB = await apiRequest(request, 'GET', '/buddy/requests/sent', null, tokenB);
    for (const req of await sentB.json()) {
      if (req.receiver?._id !== userBId && req.status === 'pending') continue;
      // only cancel if targeting A; we don't have tokenA's ID here so skip reverse cleanup
    }

    // Create a fresh test event as User A
    const tomorrow = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
    const eventRes = await apiRequest(request, 'POST', '/events', {
      title: 'E2E Test Event — Buddy Lifecycle',
      description: 'Auto-created by Playwright. Safe to delete.',
      category: 'tech',
      date: tomorrow,
      location: 'SLIIT Main Campus',
      maxParticipants: 10,
    }, tokenA);
    expect(eventRes.ok(), 'Failed to create test event').toBeTruthy();
    eventId = (await eventRes.json())._id;

    // User A joins the event (creator may not be auto-joined)
    await apiRequest(request, 'POST', `/events/${eventId}/join`, null, tokenA);

    // User B joins the same event
    const joinB = await apiRequest(request, 'POST', `/events/${eventId}/join`, null, tokenB);
    const joinBBody = await joinB.json().catch(() => ({}));
    expect(joinB.ok(), `User B join failed — HTTP ${joinB.status()}: ${JSON.stringify(joinBBody)}`).toBeTruthy();
  });

  // ── Teardown: remove test event ──────────────────────────────────
  test.afterAll(async ({ request }) => {
    if (eventId) {
      await apiRequest(request, 'DELETE', `/events/${eventId}`, null, tokenA);
    }
  });

  // ── TC-L01 ────────────────────────────────────────────────────────
  test('TC-L01 — User A sends a buddy request to User B from the event page', async ({ browser }) => {
    const ctx = await browser.newContext();
    const page = await ctx.newPage();

    await loginUI(page, USER_A.email, USER_A.password);
    await page.goto(`/events/${eventId}`);

    // Wait for participant list to render
    await expect(page.locator('h2').filter({ hasText: /Participants/ })).toBeVisible({ timeout: 6000 });

    // Find User B's row in the participants list
    const userBRow = page.locator('.participant-row-item').filter({ hasText: USER_B.email.split('@')[0] }).first();
    // Fallback: find any participant row with an Add Buddy button that is NOT labelled (you)
    const addBuddyBtn = page.locator('.participant-row-item')
      .filter({ hasNot: page.locator('text=(you)') })
      .locator('button', { hasText: 'Add Buddy' })
      .first();

    await expect(addBuddyBtn).toBeVisible({ timeout: 5000 });
    await addBuddyBtn.click();

    // Buddy request modal appears
    await expect(page.locator('h3', { hasText: 'Send Buddy Request' })).toBeVisible({ timeout: 3000 });

    // Add an optional message
    await page.locator('.buddy-input').fill('Hey! Let\'s connect at this event!');

    // Send the request
    await page.getByRole('button', { name: 'Send Request' }).click();

    // The participant row should now show "Pending" instead of the Add Buddy button
    await expect(page.locator('.participant-row-item')
      .filter({ hasNot: page.locator('text=(you)') })
      .locator('text=Pending')
      .first()
    ).toBeVisible({ timeout: 5000 });

    await ctx.close();
  });

  // ── TC-L02 ────────────────────────────────────────────────────────
  test('TC-L02 — User B sees the pending request in the Received tab', async ({ browser }) => {
    const ctx = await browser.newContext();
    const page = await ctx.newPage();

    await loginUI(page, USER_B.email, USER_B.password);
    await page.goto('/buddy-requests');

    // Received tab is active by default
    await expect(page.locator('button.tab-btn.active', { hasText: 'Received' })).toBeVisible({ timeout: 5000 });

    // A request card should be present
    const card = page.locator('.req-card').first();
    await expect(card).toBeVisible({ timeout: 6000 });

    // Optional: the message typed by User A should appear
    await expect(card.locator('text=Let\'s connect at this event!')).toBeVisible({ timeout: 3000 });

    // Accept and Decline buttons must both be visible
    await expect(card.locator('button.accept-btn')).toBeVisible();
    await expect(card.locator('button.decline-btn')).toBeVisible();

    await ctx.close();
  });

  // ── TC-L03 ────────────────────────────────────────────────────────
  test('TC-L03 — User B accepts → both appear in each other\'s My Buddies', async ({ browser }) => {
    // --- User B accepts ---
    const ctxB = await browser.newContext();
    const pageB = await ctxB.newPage();
    await loginUI(pageB, USER_B.email, USER_B.password);
    await pageB.goto('/buddy-requests');

    const card = pageB.locator('.req-card').first();
    await expect(card.locator('button.accept-btn')).toBeVisible({ timeout: 6000 });
    await card.locator('button.accept-btn').click();

    // Success toast "now buddies"
    await expect(pageB.locator('text=/now buddies/i')).toBeVisible({ timeout: 5000 });

    // Card badge changes to Accepted ✓
    await expect(card.locator('text=Accepted ✓')).toBeVisible({ timeout: 5000 });

    // User B's My Buddies page should list the new buddy
    await pageB.goto('/my-buddies');
    await expect(pageB.locator('h1', { hasText: 'My Buddies' })).toBeVisible({ timeout: 4000 });
    await expect(pageB.locator('.buddy-card').first()).toBeVisible({ timeout: 5000 });

    await ctxB.close();

    // --- User A also sees the buddy ---
    const ctxA = await browser.newContext();
    const pageA = await ctxA.newPage();
    await loginUI(pageA, USER_A.email, USER_A.password);
    await pageA.goto('/my-buddies');

    await expect(pageA.locator('h1', { hasText: 'My Buddies' })).toBeVisible({ timeout: 4000 });
    // Total Buddies count must be at least 1
    const buddyCards = pageA.locator('.buddy-card');
    await expect(buddyCards.first()).toBeVisible({ timeout: 5000 });

    await ctxA.close();
  });

  // ── TC-L04 ────────────────────────────────────────────────────────
  test('TC-L04 — Duplicate buddy request is blocked by the API (business rule)', async ({ request }) => {
    // User A tries to send another request to User B for the same event
    const res = await apiRequest(request, 'POST', '/buddy/request', {
      receiverId: userBId,
      eventId,
      message: 'Trying again!',
    }, tokenA);

    // Backend must reject with 400 — they are already buddies
    expect(res.status()).toBe(400);
    const body = await res.json();
    expect(body.message).toMatch(/already buddies/i);
  });

  // ── TC-L05 ────────────────────────────────────────────────────────
  test('TC-L05 — User A removes User B and User B disappears from My Buddies', async ({ browser }) => {
    const ctx = await browser.newContext();
    const page = await ctx.newPage();

    await loginUI(page, USER_A.email, USER_A.password);
    await page.goto('/my-buddies');

    await expect(page.locator('h1', { hasText: 'My Buddies' })).toBeVisible({ timeout: 4000 });

    // Click Remove on the first buddy card
    const card = page.locator('.buddy-card').first();
    await expect(card).toBeVisible({ timeout: 5000 });
    await card.locator('button.remove-btn').click();

    // ConfirmModal appears — click "Remove Buddy"
    await expect(page.getByRole('button', { name: 'Remove Buddy' })).toBeVisible({ timeout: 3000 });
    await page.getByRole('button', { name: 'Remove Buddy' }).click();

    // Toast confirms removal
    await expect(page.locator('text=/removed from your buddies/i')).toBeVisible({ timeout: 5000 });

    // My Buddies list should now be empty (or no longer contain the removed buddy)
    await expect(page.locator('.buddy-card')).toHaveCount(0, { timeout: 5000 });

    await ctx.close();
  });

  // ── TC-L06 ────────────────────────────────────────────────────────
  test('TC-L06 — User A sends a new request, then cancels it before B responds', async ({ browser }) => {
    const ctx = await browser.newContext();
    const page = await ctx.newPage();

    await loginUI(page, USER_A.email, USER_A.password);
    await page.goto(`/events/${eventId}`);

    // Add Buddy should be available again after the buddy relationship was removed
    await expect(page.locator('h2').filter({ hasText: /Participants/ })).toBeVisible({ timeout: 6000 });

    const addBuddyBtn = page.locator('.participant-row-item')
      .filter({ hasNot: page.locator('text=(you)') })
      .locator('button', { hasText: 'Add Buddy' })
      .first();

    await expect(addBuddyBtn).toBeVisible({ timeout: 5000 });
    await addBuddyBtn.click();

    // Send without a message this time
    await expect(page.locator('h3', { hasText: 'Send Buddy Request' })).toBeVisible({ timeout: 3000 });
    await page.getByRole('button', { name: 'Send Request' }).click();

    // Now go to Sent tab and cancel
    await page.goto('/buddy-requests');
    await page.locator('button.tab-btn', { hasText: /Sent/ }).click();

    const sentCard = page.locator('.req-card').first();
    await expect(sentCard).toBeVisible({ timeout: 5000 });

    // Pending badge and Cancel Request button
    await expect(sentCard.locator('text=Pending')).toBeVisible();
    await sentCard.locator('button.cancel-btn').click();

    // ConfirmModal — confirm cancellation
    await expect(page.getByRole('button', { name: 'Cancel Request' })).toBeVisible({ timeout: 3000 });
    await page.getByRole('button', { name: 'Cancel Request' }).click();

    // Toast confirms and Sent tab shows 0 cards
    await expect(page.locator('text=/request cancelled/i')).toBeVisible({ timeout: 5000 });
    await expect(page.locator('.req-card')).toHaveCount(0, { timeout: 5000 });

    await ctx.close();
  });

});
