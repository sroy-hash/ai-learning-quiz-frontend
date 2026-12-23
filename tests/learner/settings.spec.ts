
import { test, expect } from '@playwright/test';

test.describe('Learner Settings', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel('Work email').fill('asha@nisum.com');
    await page.locator('#login-password').fill('password123');
    await page.getByRole('button', { name: 'Log in' }).click();
    await expect(page).toHaveURL('/');

    await page.goto('/settings');
  });

  test('should display the Learner Settings page', async ({ page }) => {
    await expect(
      page.getByRole('heading', { name: 'Learner Settings' })
    ).toBeVisible();

    await expect(
      page.getByText('Manage your study preferences, reminders, and weekly goals.')
    ).toBeVisible();
  });

  test('should display the Full Name field', async ({ page }) => {
    await expect(page.getByLabel('Full Name')).toBeVisible();
    await expect(page.getByLabel('Full Name')).toHaveValue('Asha Kulkarni');
  });

  test('should display the default weekly study goal', async ({ page }) => {
    await expect(
      page.getByLabel(/Weekly Study Sessions Goal/)
    ).toBeVisible();

    await expect(page.locator('#ls-goal')).toHaveValue('5');
  });

  test('should restrict the weekly goal between 1 and 10 sessions', async ({ page }) => {
    const goal = page.locator('#ls-goal');

    await expect(goal).toHaveAttribute('type', 'range');
    await expect(goal).toHaveAttribute('min', '1');
    await expect(goal).toHaveAttribute('max', '10');
  });

  test('should display deadline reminders enabled by default', async ({ page }) => {
    await expect(
      page.getByLabel('Assignment & quiz deadline reminders')
    ).toBeChecked();
  });

  test('should display quiz autosave enabled by default', async ({ page }) => {
    await expect(
      page.getByLabel('Autosave quiz answers locally while attempting')
    ).toBeChecked();
  });

  test('should allow the learner to update their full name', async ({ page }) => {
    await page.getByLabel('Full Name').fill('Asha Test User');

    await expect(
      page.getByLabel('Full Name')
    ).toHaveValue('Asha Test User');
  });

  test('should allow the learner to change the weekly study goal', async ({ page }) => {
    const goal = page.locator('#ls-goal');

    await goal.focus();
    await goal.press('ArrowRight');

    await expect(goal).toHaveValue('6');

    await expect(
      page.getByLabel('Weekly Study Sessions Goal (6)')
    ).toBeVisible();
  });

  test('should allow the learner to disable deadline reminders', async ({ page }) => {
    const reminders = page.getByLabel(
      'Assignment & quiz deadline reminders'
    );

    await reminders.uncheck();

    await expect(reminders).not.toBeChecked();
  });

  test('should allow the learner to disable quiz autosave', async ({ page }) => {
    const autosave = page.getByLabel(
      'Autosave quiz answers locally while attempting'
    );

    await autosave.uncheck();

    await expect(autosave).not.toBeChecked();
  });

  test('should allow the learner to enable disabled preferences', async ({ page }) => {
    const reminders = page.getByLabel(
      'Assignment & quiz deadline reminders'
    );

    const autosave = page.getByLabel(
      'Autosave quiz answers locally while attempting'
    );

    await reminders.uncheck();
    await autosave.uncheck();

    await reminders.check();
    await autosave.check();

    await expect(reminders).toBeChecked();
    await expect(autosave).toBeChecked();
  });

  test('should save updated learner preferences', async ({ page }) => {
    await page.getByLabel('Full Name').fill('Asha Settings Test');

    const goal = page.locator('#ls-goal');
    await goal.focus();
    await goal.press('ArrowRight');

    await page.getByLabel(
      'Assignment & quiz deadline reminders'
    ).uncheck();

    await page.getByRole('button', {
      name: 'Save preferences',
    }).click();

    await expect(
      page.getByLabel('Full Name')
    ).toHaveValue('Asha Settings Test');

    await expect(goal).toHaveValue('6');

    await expect(
      page.getByLabel('Assignment & quiz deadline reminders')
    ).not.toBeChecked();
  });

  test('should retain saved preferences when reopening settings', async ({ page }) => {
    await page.getByLabel('Full Name').fill('Asha Updated');

    await page.getByRole('button', {
      name: 'Save preferences',
    }).click();

    await page.goto('/');
    await page.goto('/settings');

    await expect(
      page.getByLabel('Full Name')
    ).toHaveValue('Asha Updated');
  });

  test('should display the Save preferences button', async ({ page }) => {
    await expect(
      page.getByRole('button', { name: 'Save preferences' })
    ).toBeVisible();

    await expect(
      page.getByRole('button', { name: 'Save preferences' })
    ).toBeEnabled();
  });
});
