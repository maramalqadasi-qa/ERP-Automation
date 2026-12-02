import { Page, Locator, expect } from '@playwright/test';

export class SuccessDialog {
  readonly dialog: Locator;

  constructor(page: Page, title: string) {
    this.dialog = page.getByRole('dialog', { name: title });
  }

  async confirm() {
    await this.dialog.getByRole('button', { name: 'OK' }).click();
    await expect(this.dialog).toBeHidden();
  }
}