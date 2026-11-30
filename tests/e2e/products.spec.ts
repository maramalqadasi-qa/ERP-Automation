import { test, expect } from '@playwright/test';
import { existing } from '../../data/testData';

test.use({ storageState: 'playwright/.auth/user.json' });
test('UI-05 البحث عن صنف موجود بالكود', async ({ page }) => {
    test.setTimeout(60000); // شاشة الأصناف بطيئة (قرابة 15 ثانية)، فنعطي الاختبار دقيقة
    //فتح صفحة قائمة الأصناف  
    await page.goto(`/products/index`)
    //الفلترة عن طريق ال id
    await page.getByRole('row', { name: 'Image Currency Product Type' }).getByPlaceholder('ID').click();
    await page.getByRole('row', { name: 'Image Currency Product Type' }).getByPlaceholder('ID').fill(existing.productId);
    await page.getByRole('row', { name: 'Image Currency Product Type' }).getByPlaceholder('ID').press('Enter');
    //التحقق من نتيجة الفلترة
    const rows = page.locator('table tbody tr');
    console.log(rows)
    const r = await expect(rows).toHaveCount(1);

    await expect(rows.first()).toContainText(existing.productId);


})
