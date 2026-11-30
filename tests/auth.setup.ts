import { test as setup, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';

export const authFile = 'playwright/.auth/user.json';

setup('تسجيل الدخول وحفظ الجلسة', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.login(process.env.ERP_COMPANY!, process.env.ERP_USER!, process.env.ERP_PASSWORD!);
  await expect(page).toHaveURL(/welcome/);

  await page.context().storageState({ path: authFile });
});