import { Page, Locator } from '@playwright/test';

export class DataTable {
  readonly rows: Locator;

  constructor(private page: Page) {
    this.rows = page.locator('table tbody tr');
  }

  // صف الفلاتر منسوخ مرتين في الصفحة، فنأخذ الأول.
  // والكتابة وحدها لا تُطلق البحث، فيلزم Enter.
  async filterBy(column: string, value: string) {
    const box = this.page.getByPlaceholder(column, { exact: true }).first();
    await box.fill(value);
    await box.press('Enter');
  }
}