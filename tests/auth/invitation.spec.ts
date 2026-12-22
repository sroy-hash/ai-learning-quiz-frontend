
import { test, expect } from '@playwright/test';

test.describe('Invitation Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/invite/inv-demo-learner-2026');
  });

  test('should display the invitation details', async ({ page }) => {
    await expect(
      page.getByRole('heading', { name: 'Join Nisum Consulting Pvt Ltd' })
    ).toBeVisible();

    await expect(page.getByText(/priya\.sharma@nisum\.com/)).toBeVisible();
    await expect(page.getByLabel('Full name')).toBeVisible();
    await expect(
      page.getByLabel('Create password (8+ characters)')
    ).toBeVisible();

    await expect(
      page.getByRole('button', { name: 'Accept invitation & enter' })
    ).toBeVisible();
  });

  test('should accept a valid learner invitation', async ({ page }) => {
    await page.getByLabel('Full name').fill('Priya Sharma');
    await page
      .getByLabel('Create password (8+ characters)')
      .fill('priyapass123');

    await page.getByRole('button', { name: 'Accept invitation & enter' }).click();

    await expect(page).toHaveURL('/');
  });

  test('should reject an invalid invitation token', async ({ page }) => {
    await page.goto('/invite/invalid-token-123');

    await page.getByLabel('Full name').fill('Test User');
    await page
      .getByLabel('Create password (8+ characters)')
      .fill('testpass123');

    await page.getByRole('button', { name: 'Accept invitation & enter' }).click();

    await expect(page.getByRole('alert')).toContainText(
      'Invalid or expired invitation token.'
    );
  });

  test('should reject a password shorter than 8 characters', async ({ page }) => {
    await page.getByLabel('Full name').fill('Priya Sharma');
    await page
      .getByLabel('Create password (8+ characters)')
      .fill('12345');

    await page.getByRole('button', { name: 'Accept invitation & enter' }).click();

    await expect(page.getByRole('alert')).toContainText(
      'Password must be at least 8 characters long.'
    );
  });

  test('should reject a full name shorter than 2 characters', async ({ page }) => {
    await page.getByLabel('Full name').fill('A');
    await page
      .getByLabel('Create password (8+ characters)')
      .fill('testpass123');

    await page.getByRole('button', { name: 'Accept invitation & enter' }).click();

    await expect(page.getByRole('alert')).toContainText(
      'Please enter your full name.'
    );
  });

  test('should navigate to the login page', async ({ page }) => {
    await page.getByRole('link', { name: 'Log in' }).click();

    await expect(page).toHaveURL(/\/login$/);
  });
});
