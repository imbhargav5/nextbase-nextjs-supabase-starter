import { test, expect } from '@playwright/test';

test.describe('Anonymous user Google sign-in on the local stack', () => {
  test('reaches the Mockatoo login page', async ({ page }) => {
    await page.goto('/login');
    await page.getByRole('tab', { name: 'Social' }).click();
    await page.getByRole('button', { name: /continue with google/i }).click();
    await expect(page).toHaveURL(
      /^https:\/\/app\.mockatoo\.globalunderdog\.com\//
    );
    await expect(page.getByLabel('Email', { exact: true })).toBeVisible();
  });

  test('signs in with Google through Mockatoo', async ({ page }) => {
    const email = process.env.MOCKATOO_TEST_EMAIL;
    const password = process.env.MOCKATOO_TEST_PASSWORD;
    test.skip(
      !email || !password,
      'Set MOCKATOO_TEST_EMAIL and MOCKATOO_TEST_PASSWORD to run the full sign-in'
    );
    if (!email || !password) {
      return;
    }

    await page.goto('/login');
    await page.getByRole('tab', { name: 'Social' }).click();
    await page.getByRole('button', { name: /continue with google/i }).click();
    await page.getByLabel('Email', { exact: true }).fill(email);
    await page.getByLabel('Password', { exact: true }).fill(password);
    await page
      .getByRole('button', { name: 'Log in with password', exact: true })
      .click();
    await page.getByRole('button', { name: 'Authorize', exact: true }).click();
    await expect(page).toHaveURL(/\/dashboard/, { timeout: 30000 });
  });
});
