import { test, expect } from '@playwright/test'
import { newCustomer } from '../../models/customer';

test.use({ storageState: 'playwright/.auth/user.json' });
test("UI-06 إضافة عميل بالحقول الإلزامية", async ({ page }) => {
  test.setTimeout(90000);
  await page.goto(`/customers/index`)
  // بيانات فريدة لهذا التشغيل
  const customer = newCustomer()
  //النقر على زر الإضافة 
  await page.getByTitle('Add').click();
  // إدخال الاسم
  await page.getByLabel('Name', { exact: true }).fill(customer.name);
  //إدخال بيانات رقم الهاتف
  await page.getByLabel('Phone').fill(customer.phone);
  // حفظ العميل 
  await page.getByRole('button', { name: 'Save' }).click();
  //التحقق من ظهور رسالة النجاح
  await expect(page.getByRole('heading', { name: 'Customer successfully Added' })).toBeVisible()
  await expect(page.getByRole('dialog', { name: 'Add Customer' })).toBeHidden();


})

test('UI-07 العميل الجديد يظهر في قائمة العملاء', async ({ page }) => {
  test.setTimeout(90000);

  // بيانات فريدة لهذا التشغيل
  const customer = newCustomer()
  // 2. تجهيز البيانات: إضافة عميل (خطوات UI-06)
  await page.goto('/customers/index');
  await page.getByTitle('Add').click();
  const dialog = page.getByRole('dialog', { name: 'Add Customer' });
  await dialog.getByLabel('Name', { exact: true }).fill(customer.name);
  await dialog.getByLabel('Phone', { exact: true }).fill(customer.phone);
  await dialog.getByRole('button', { name: 'Save' }).click();
  await expect(dialog).toBeHidden();

  // إغلاق رسالة النجاح
  const successDialog = page.getByRole('dialog', { name: 'Customer successfully added' });
  await successDialog.getByRole('button', { name: 'OK' }).click();
  await expect(successDialog).toBeHidden();

  // البحث عن العميل في القائمة
  const searchBox = page.getByPlaceholder('Name', { exact: true }).first();
  await searchBox.fill(customer.name);
  await searchBox.press('Enter');

  // التحقق: العميل ظهر وحده، وببياناته الصحيحة
  const rows = page.locator('table tbody tr');
  await expect(rows).toHaveCount(1);
  await expect(rows.first()).toContainText(customer.name);
  await expect(rows.first()).toContainText(customer.phone);


})

test('UI-08 رفض حفظ عميل دون اسم', async ({ page }) => {
  test.setTimeout(60000);
  const customerPhone = newCustomer().phone
  //  فتح نموذج الإضافة، وملء الهاتف فقط
  await page.goto('/customers/index');
  await page.getByTitle('Add').click();
  const dialog = page.getByRole('dialog', { name: 'Add Customer' });
  await dialog.getByLabel('Phone', { exact: true }).fill(customerPhone);
  //  التحقق:النقر على زر حفظ دون إدخال الاسم
  await dialog.getByRole('button', { name: 'Save' }).click();
  // التحقق: المتصفح يعدّ حقل الاسم ناقصًا
  const nameInput = dialog.getByLabel('Name', { exact: true });
  const isMissing = await nameInput.evaluate(el => (el as HTMLInputElement).validity.valueMissing);
  expect(isMissing).toBe(true);

  //  التحقق الأهم: النافذة ما زالت مفتوحة، فلم يُحفظ شيء
  await expect(dialog).toBeVisible();


})

test('UI-09 تعديل هاتف عميل  ', async ({ page }) => {
  test.setTimeout(120000)
  // بيانات فريدة لهذا التشغيل
  const customer = newCustomer()
  const newPhone = newCustomer().phone
  expect(newPhone).not.toBe(customer.phone);

  // تجهيز البيانات: إضافة عميل 
  await page.goto('/customers/index');
  await page.getByTitle('Add').click();
  const dialog = page.getByRole('dialog', { name: 'Add Customer' });
  await dialog.getByLabel('Name', { exact: true }).fill(customer.name);
  await dialog.getByLabel('Phone', { exact: true }).fill(customer.phone);
  await dialog.getByRole('button', { name: 'Save' }).click();
  await expect(dialog).toBeHidden();
  const successDialog = page.getByRole('dialog', { name: 'Customer successfully added' });
  await successDialog.getByRole('button', { name: 'OK' }).click();

  // البحث عن العميل  
  const searchBox = page.getByPlaceholder('Name', { exact: true }).first();
  await searchBox.fill(customer.name);
  await searchBox.press('Enter');
  const rows = page.locator('table tbody tr');
  await expect(rows).toHaveCount(1);
  const customerRow = rows.first();

  // فتح التعديل من صف العميل نفسه
  await customerRow.getByTitle('Actions').click();
  await customerRow.getByRole('link', { name: 'Edit' }).click();
  const editDialog = page.getByRole('dialog', { name: 'Edit Customer' });

  // تغيير الهاتف والحفظ
  await editDialog.getByLabel('Phone', { exact: true }).fill(newPhone);
  await editDialog.getByRole('button', { name: 'Save' }).click();
  // إغلاق رسالة نجاح التعديل
  const updatedDialog = page.getByRole('dialog', { name: 'Customer successfully updated' });
  await updatedDialog.getByRole('button', { name: 'OK' }).click();
  await expect(updatedDialog).toBeHidden();

  // التحقق: إعادة تحميل الصفحة، ثم البحث، والصف يعرض الهاتف الجديد
  await page.reload();
  await searchBox.fill(customer.name);
  await searchBox.press('Enter');
  await expect(rows).toHaveCount(1);
  await expect(rows.first()).toContainText(newPhone);
  await expect(rows.first()).not.toContainText(customer.phone);



})
