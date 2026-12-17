import { expect, expectAccessible, signIn, test } from './fixtures';

test.describe('critical journeys', () => {
  test('sign in, find a critical case, move it through the workflow and comment', async ({
    page,
  }, info) => {
    test.skip(info.project.name === 'mobile-web', 'covered by the mobile-web layout test');
    await signIn(page, 'supervisor', '/cases');
    await page.getByRole('button', { name: 'Filters' }).click();
    await page.getByLabel('Priority').click();
    await page.getByRole('option', { name: 'Critical' }).click();
    await page.keyboard.press('Escape');
    await expect(page).toHaveURL(/priority=CRITICAL/);
    await page.getByLabel('Status', { exact: true }).click();
    await page.getByRole('option', { name: 'New' }).click();
    await page.keyboard.press('Escape');
    await expect(
      page.getByRole('table', { name: 'Cases' }).locator('tbody tr').first(),
    ).toBeVisible();
    await page.getByRole('table', { name: 'Cases' }).locator('tbody tr a').first().click();

    await expect(page.getByRole('heading', { name: 'Workflow' })).toBeVisible();
    await page.getByRole('button', { name: 'Move to In progress' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Confirm' }).click();
    await expect(page.getByText('Case updated')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Move to Resolved' })).toBeVisible();

    await page
      .getByRole('textbox', { name: 'Add a comment' })
      .fill('Called the customer, refund approved.');
    await page.getByRole('button', { name: 'Post comment' }).click();
    await expect(page.getByText('Called the customer, refund approved.')).toBeVisible();
  });

  test('create a case with validation feedback', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop');
    await signIn(page, 'agent', '/cases/new');
    await page.getByRole('button', { name: 'Create case' }).click();
    await expect(page.getByRole('textbox', { name: 'Title' })).toHaveAttribute(
      'aria-invalid',
      'true',
    );
    await page.getByRole('textbox', { name: 'Title' }).fill('Card declined at the supermarket');
    await page
      .getByRole('textbox', { name: 'Description' })
      .fill('Customer card declined twice although funds are available.');
    await page.getByRole('combobox', { name: 'Customer' }).fill('a');
    await page.getByRole('option').first().click();
    await page.getByRole('button', { name: 'Create case' }).click();
    await expect(page.getByText(/Case CM-\d+ created/)).toBeVisible();
    await expect(
      page.getByRole('heading', { level: 1, name: 'Card declined at the supermarket' }),
    ).toBeVisible();
  });

  test('URL state is shareable and the back button restores filters', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop');
    await signIn(page, 'admin', '/cases?status=ESCALATED&sort=dueAt,asc');
    await expect(page.getByText('Status: Escalated')).toBeVisible();
    await page.getByRole('button', { name: 'Clear filters' }).click();
    await expect(page).toHaveURL(/\/cases$/);
    await page.goBack();
    await expect(page.getByText('Status: Escalated')).toBeVisible();
  });

  test('permission-aware UI: auditors cannot create cases and are denied admin', async ({
    page,
  }, info) => {
    test.skip(info.project.name !== 'desktop');
    await signIn(page, 'auditor', '/cases');
    await expect(page.getByRole('link', { name: 'New case' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Export CSV' })).toBeVisible();
    await page.goto('/administration');
    await expect(page.getByRole('heading', { level: 1, name: 'Access denied' })).toBeVisible();
  });

  test('responsive layout: cards and drawer navigation on small screens', async ({
    page,
  }, info) => {
    test.skip(info.project.name !== 'mobile-web');
    await signIn(page, 'agent', '/cases');
    await expect(page.getByRole('table')).toHaveCount(0);
    await expect(
      page.getByRole('list', { name: 'Cases' }).getByRole('listitem').first(),
    ).toBeVisible();
    await page.getByRole('button', { name: 'Open navigation menu' }).click();
    await page.getByRole('link', { name: 'Customers' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Customers' })).toBeVisible();
  });

  test('theme and language preferences persist across reloads', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop');
    await signIn(page, 'agent', '/settings');
    await page.getByRole('radio', { name: 'Dark' }).check();
    await page.getByRole('radio', { name: 'Español' }).check();
    await expect(page.getByRole('heading', { level: 1, name: 'Configuración' })).toBeVisible();
    await page.reload();
    await expect(page.getByRole('heading', { level: 1, name: 'Configuración' })).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('data-color-scheme', 'dark');
  });
});

test.describe('accessibility (axe-core, WCAG 2.2 AA tags)', () => {
  for (const path of ['/dashboard', '/cases', '/customers', '/work-queue', '/sla', '/settings']) {
    test(`no automatically detectable violations on ${path}`, async ({ page }, info) => {
      test.skip(info.project.name === 'tablet');
      await signIn(page, 'supervisor', path);
      await page.waitForLoadState('networkidle');
      await expectAccessible(page);
    });
  }

  test('login page is accessible and keyboard operable', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop');
    await page.goto('/login');
    await expectAccessible(page);
    await page.keyboard.type('agent');
    await page.keyboard.press('Tab');
    await page.keyboard.type('pw');
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { level: 1, name: 'Dashboard' })).toBeVisible();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Skip to main content' })).toBeFocused();
  });
});
