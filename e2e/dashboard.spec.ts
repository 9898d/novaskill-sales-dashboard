import { expect, test } from '@playwright/test';

test('переключатели, слайдер и переход к рекомендации', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('main > section')).toHaveCount(6);
  const overview = page.locator('#overview');
  await expect(overview.getByText('176', { exact: true })).toBeVisible();
  await overview.getByRole('button', { name: 'Июнь' }).click();
  await expect(overview.getByText('92', { exact: true })).toBeVisible();
  await expect(overview.getByText('10,2 : 1', { exact: true })).toBeVisible();

  const funnel = page.locator('#funnel');
  await expect(funnel.getByText('7%', { exact: true })).toBeVisible();
  const hot = funnel.getByRole('button', { name: 'Горячие заявки' });
  await hot.focus();
  await hot.press('Enter');
  await expect(funnel.getByText('43%', { exact: true })).toBeVisible();
  await expect(funnel.locator('.track > div').last()).toHaveAttribute('style', /width: 43%/);

  const calculator = page.locator('#calculator');
  const slider = calculator.getByRole('slider', { name: 'Менеджеров в смене' });
  await expect(slider).toHaveValue('7');
  await expect(calculator.getByText('Баланс', { exact: true })).toBeVisible();
  await slider.press('Home');
  await expect(calculator.getByText('−41 ч')).toBeVisible();
  await slider.press('End');
  await expect(calculator.getByText('+64 ч')).toBeVisible();

  await page.getByRole('link', { name: 'Показать рекомендацию' }).click();
  await expect(page).toHaveURL(/#recommendation$/);
  await expect(page.locator('#recommendation')).toBeInViewport();
});

for (const width of [360, 768, 1440]) {
  test(`нет горизонтальной прокрутки при ширине ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Аналитика продаж' })).toBeVisible();
    await expect(page.locator('.recharts-surface')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  });
}
