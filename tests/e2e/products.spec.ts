import { LoginPage } from '../../pages/LoginPage';
import { test, expect } from '@playwright/test'

test('UI-05 البحث عن صنف موجود بالكود', async ({ page }) => {
    test.setTimeout(60000); // شاشة الأصناف بطيئة (قرابة 15 ثانية)، فنعطي الاختبار دقيقة
    const loginPage = new LoginPage(page)
    await loginPage.login(process.env.ERP_COMPANY!, process.env.ERP_USER!, process.env.ERP_PASSWORD!);

    await expect(page).toHaveURL(/welcome/);
    //فتح صفحة قائمة الأصناف  
    await page.goto(`/products/index`)
    //الفلترة عن طريق ال id
    await page.getByRole('row', { name: 'Image Currency Product Type' }).getByPlaceholder('ID').click();
    await page.getByRole('row', { name: 'Image Currency Product Type' }).getByPlaceholder('ID').fill('2747');
    await page.getByRole('row', { name: 'Image Currency Product Type' }).getByPlaceholder('ID').press('Enter');
    //التحقق من نتيجة الفلترة
    const rows = page.locator('table tbody tr');
    console.log(rows)
    const r = await expect(rows).toHaveCount(1);

    await expect(rows.first()).toContainText('2747');


})
