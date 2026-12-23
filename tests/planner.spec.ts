import { test, expect, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const dialog = (page: Page) => page.getByRole('dialog')
const inDialog = (page: Page, name: string) => dialog(page).getByRole('button', { name, exact: true })
test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.brand')).toHaveText('Goal Tracker')
  await expect(page.locator('.date')).toContainText('2027 Goal Planner')
})
test('greets the user by first name and remembers profile edits', async ({ page }) => {
  await button(page, 'Edit profile').click()
  await page.getByLabel('Display name').fill('Sam Taylor')
  await inDialog(page, 'Save changes').click()
  await expect(page.locator('h1')).toContainText(/Good (morning|afternoon|evening), Sam /)
  await page.reload()
  await expect(page.locator('h1')).toContainText(/Good (morning|afternoon|evening), Sam /)
  await expect(page.locator('.profile')).toHaveText('ST')
})
test('updates prior sample profiles without losing progress', async ({ page }) => {
  const expected = await page.locator('h1').textContent()
  for (const name of ['Alex', 'Alex Morgan']) {
    await page.evaluate((name) => {
      const key = 'orbit.planner.v1'
      const data = JSON.parse(localStorage.getItem(key)!)
      delete data.profileVersion
      localStorage.setItem(
        key,
        JSON.stringify({ ...data, name, greetingReady: true, notes: 'Keep these notes' }),
      )
    }, name)
    await page.reload()
    await expect(page.locator('h1')).toHaveText(expected!)
    await expect(page.getByLabel('Notes')).toHaveValue('Keep these notes')
  }
})
test('greeting changes with local time', async ({ page }) => {
  for (const [hour, period] of [
    [9, 'morning'],
    [12, 'afternoon'],
    [18, 'evening'],
  ] as const) {
    await page.clock.setFixedTime(new Date(2027, 4, 6, hour).getTime())
    await page.evaluate(() => window.dispatchEvent(new Event('focus')))
    await expect(page.locator('h1')).toContainText('Good ' + period + ',')
  }
})
test('goals, roadmap, status, and filters', async ({ page }) => {
  const ring = page.getByRole('progressbar')
  await expect(ring).toHaveAttribute('aria-valuenow', '48')
  const check = page.getByRole('checkbox', { name: /Run my first/ })
  for (const state of ['mixed', 'true', 'false']) {
    await check.click()
    await expect(check).toHaveAttribute('aria-checked', state)
    await expect(ring).toHaveAttribute('aria-valuenow', state === 'true' ? '52' : '48')
    await expect(page.locator('.jarbutton').nth(3)).toContainText(state === 'true' ? '80%' : '60%')
  }
  await button(page, 'Edit goals').click()
  await page.getByLabel('Goal 1', { exact: true }).fill('Skills')
  await inDialog(page, 'Save changes').click()
  await page.locator('.jarbutton').first().click()
  await expect(page.locator('.step')).toHaveCount(2)
  await button(page, 'Q3').click()
  await expect(page.locator('.step')).toHaveCount(1)
  await button(page, 'Add roadmap step').click()
  await page.getByLabel('Step name').fill('Practice scales')
  await page.getByLabel('Due date').fill('2027-11-30')
  await inDialog(page, 'Add step').click()
  await expect(button(page, 'Q4')).toHaveAttribute('aria-pressed', 'true')
  await button(page, 'Practice scales').click()
  await page.getByLabel('Step name').fill('Practice piano')
  await inDialog(page, 'Save changes').click()
  await button(page, 'Edit or remove Practice piano').click()
  await inDialog(page, 'Remove').click()
  await inDialog(page, 'Remove').click()
  await expect(page.locator('.step')).toHaveCount(0)
  await page.reload()
  await expect(page.locator('.jarbutton').first()).toContainText('Skills')
})
test('savings and custom targets', async ({ page }) => {
  await button(page, 'Add savings to Emergency fund').click()
  await button(page, '+$250').click()
  await inDialog(page, 'Log deposit').click()
  await expect(page.locator('.sum')).toContainText('$8,700')
  await button(page, 'Undo').click()
  await expect(page.locator('.sum')).toContainText('$8,450')
  await button(page, 'Add savings target').click()
  await page.getByLabel('Target name').fill('Shoes')
  await page.getByLabel('Target ($)').fill('79.50')
  await inDialog(page, 'Add target').click()
  await button(page, 'Add savings to Shoes').click()
  await page.getByLabel('Amount ($)').fill('29.50')
  await inDialog(page, 'Log deposit').click()
  await expect(page.locator('.remaining')).toContainText('$9,600 remaining')
  await page.locator('.projection').click()
  await page.getByLabel('Monthly savings').fill('0')
  await inDialog(page, 'Save changes').click()
  await expect(page.locator('.projection')).toContainText('Set monthly savings')
  await button(page, 'Edit Shoes').click()
  await inDialog(page, 'Remove').click()
  await inDialog(page, 'Remove').click()
  await expect(page.locator('.remaining')).toContainText('$9,550 remaining')
})
test('wellness, balance, wins and history', async ({ page }) => {
  await button(page, 'Wellness').click()
  await button(page, 'Water glass 7').click()
  await expect(page.locator('.waterlabel')).toContainText('7 / 8')
  await button(page, 'Add habit').click()
  await page.getByLabel('Habit name').fill('Cycle')
  await inDialog(page, 'Add habit').click()
  const day = page.locator('.habitcheck').last()
  await day.click()
  await button(page, 'Previous week').click()
  await expect(day).toHaveAttribute('aria-pressed', 'false')
  await button(page, 'Next week').click()
  await expect(day).toHaveAttribute('aria-pressed', 'true')
  const polygon = page.locator('.radar polygon').last()
  const before = await polygon.getAttribute('points')
  await page.getByRole('slider').first().fill('1')
  await expect(polygon).not.toHaveAttribute('points', before!)
  await button(page, 'Start session').click()
  await expect(page.locator('.orb')).toContainText('Inhale')
  await button(page, 'Pause').click()
  await button(page, 'Reset breathing').click()
  await page.getByLabel('Notes').fill('Check vitamins')
  await page.getByLabel('New win').fill('First lesson')
  await button(page, 'Add win').click()
  await page.reload()
  await expect(page.getByLabel('Notes')).toHaveValue('Check vitamins')
  await expect(page.locator('.wincount')).toContainText('4 wins')
  await expect(page.getByRole('slider').first()).toHaveValue('1')
  await expect(day).toHaveAttribute('aria-pressed', 'true')
})
test('JSON round trip, validation and clear', async ({ page }) => {
  const settings = () => page.locator('.settings').click()
  await settings()
  await page.getByLabel('Display name').fill('Sam')
  await page.getByLabel('Planner year').fill('2028')
  await inDialog(page, 'Save changes').click()
  await settings()
  const download = page.waitForEvent('download')
  await inDialog(page, 'Export JSON').click()
  const raw = await readFile(await (await download).path())
  expect(JSON.parse(raw.toString()).name).toBe('Sam')
  await inDialog(page, 'Clear planner data').click()
  await inDialog(page, 'Clear data').click()
  await expect(page.locator('.step')).toHaveCount(0)
  await settings()
  const upload = page.locator('input[type=file]')
  await upload.setInputFiles({
    name: 'bad.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{}'),
  })
  await expect(page.getByRole('alert')).toBeVisible()
  await upload.setInputFiles({ name: 'backup.json', mimeType: 'application/json', buffer: raw })
  await inDialog(page, 'Restore backup').click()
  await page.reload()
  await expect(page.locator('.date')).toContainText('2028')
  await expect(page.locator('.step')).toHaveCount(7)
})
test('standalone HTML works offline', async ({ page }) => {
  await page.route(/^https?:/, (route) => route.abort())
  await page.goto(pathToFileURL('dist/index.html').href)
  await expect(page.locator('.jarbutton')).toHaveCount(5)
  await button(page, 'Add step').click()
  await expect(dialog(page)).toBeVisible()
})
test('card boundaries across viewport sizes', async ({ page }) => {
  for (const width of [320, 375, 390, 600, 601, 760, 768, 820, 920, 921, 1024, 1180, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    const issues = await page.evaluate(() => {
      const boxes = Array.from(document.querySelectorAll('section')).map((el) =>
        el.getBoundingClientRect(),
      )
      const errors: string[] = []
      if (document.documentElement.scrollWidth > innerWidth + 1) errors.push('page width')
      boxes.forEach((a, i) => {
        if (a.width < 260 || a.right > innerWidth) errors.push('width ' + i)
        boxes.slice(i + 1).forEach((b) => {
          if (a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top)
            errors.push('overlap ' + i)
        })
      })
      return errors
    })
    expect(issues, 'width ' + width).toEqual([])
  }
})
