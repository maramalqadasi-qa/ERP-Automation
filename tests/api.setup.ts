import { test as setup, expect } from '@playwright/test';
import fs from 'fs';

export const apiAuthFile = 'playwright/.auth/api.json';

setup('الدخول للـ API وحفظ التوكن', async ({ request }) => {
  const login = await request.post('/api/v1.0/login', {
    form: {
      company: process.env.ERP_COMPANY!,
      username: process.env.ERP_API_USER!,
      password: process.env.ERP_API_PASSWORD!,
    },
  });
  const body = await login.json();
  expect(body.error).toBe(false);

  fs.mkdirSync('playwright/.auth', { recursive: true });
  fs.writeFileSync(apiAuthFile, JSON.stringify({ token: body.token, company: process.env.ERP_COMPANY }));
});