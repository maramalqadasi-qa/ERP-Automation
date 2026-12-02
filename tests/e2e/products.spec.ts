import { test, expect } from '@playwright/test';
import { existing } from '../../data/testData';
import { DataTable } from '../../components/DataTable';

test.use({ storageState: 'playwright/.auth/user.json' });
test('UI-05 البحث عن صنف موجود بالكود', async ({ page }) => {
    test.setTimeout(60000); // شاشة الأصناف بطيئة (قرابة 15 ثانية)، فنعطي الاختبار دقيقة
    //فتح صفحة قائمة الأصناف  
    await page.goto(`/products/index`)
    //الفلترة عن طريق ال id
    const table = new DataTable(page);
    await table.filterBy('ID', existing.productId);
    //التحقق من نتيجة الفلترة
    await expect(table.rows).toHaveCount(1);
    await expect(table.rows.first()).toContainText(existing.productId);


})
