import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const SET = 'set1-knee-oa';
const min = (m: number) => m * 60_000;

test.beforeEach(async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-09T08:00:00') });
});

test('exam flow (classic layout): timer → 1-min warning → timeout locks → next section → handout → summary', async ({ page }, info) => {
  await page.goto(`./#/exam/${SET}`);
  await page.getByText('แบบเลื่อนทั้งตอน').click();
  await page.getByRole('button', { name: /เริ่มสอบ/ }).click();

  // Section 1 (12 min)
  await expect(page.getByRole('heading', { level: 1 })).toContainText('ตอนที่ 1');
  const timer = page.getByRole('timer');
  await expect(timer).toContainText('12:00');
  const first = page.locator('textarea').first();
  await first.fill('P: elderly knee osteoarthritis I: curcumin C: ibuprofen O: WOMAC pain');
  await page.screenshot({ path: info.outputPath('01-section1.png'), fullPage: false });

  // 1-minute warning
  await page.clock.fastForward(min(11) + 2_000);
  await expect(timer).toHaveClass(/timer-warn/);
  await expect(page.getByRole('status')).toContainText('เหลือเวลาไม่ถึง 1 นาที');

  // Time up → locked, auto-advance to section 2
  await page.clock.fastForward(min(1));
  await expect(page.getByRole('heading', { level: 1 })).toContainText('ตอนที่ 2');
  await expect(page.getByRole('status')).toContainText('ล็อกคำตอบ');
  await expect(page.locator('textarea').first()).toHaveValue('');

  // Refresh keeps progress (and can't go back to section 1)
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('ตอนที่ 2');
  const stored = await page.evaluate(() => localStorage.getItem('meq.attempts') ?? '');
  expect(stored).toContain('curcumin');

  // Manual submit needs confirmation
  await page.getByRole('button', { name: 'ส่งตอนนี้', exact: true }).click();
  const dlg = page.getByRole('dialog');
  await expect(dlg).toBeVisible();
  await dlg.getByRole('button', { name: 'ยกเลิก' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('ตอนที่ 2');
  await page.getByRole('button', { name: 'ส่งตอนนี้', exact: true }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'ส่งและไปตอนถัดไป' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('ตอนที่ 3');
  await expect(page.getByRole('timer')).toContainText('15:00');

  // Sections 3 & 4 time out (15 + 15 min) → handout
  await page.clock.fastForward(min(15) + 1000);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('ตอนที่ 4');
  await page.clock.fastForward(min(15) + 1000);
  await expect(page.getByRole('heading', { name: 'ห้ามแตะเอกสาร' })).toBeVisible();
  await page.screenshot({ path: info.outputPath('02-handout.png') });

  // Handout → paper section with print-out
  await page.clock.fastForward(min(5) + 1000);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('อ่านงานวิจัย');
  await expect(page.locator('.paper-flag')).toBeVisible();
  await page.locator('textarea').first().fill('non-randomized open-label trial');
  await page.screenshot({ path: info.outputPath('03-paper.png') });

  // Paper section times out → summary
  await page.clock.fastForward(min(33) + 1000);
  await expect(page).toHaveURL(/#\/review\//);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('ขมิ้นชัน');

  // Keyword highlight + self-grading updates score
  await expect(page.locator('mark', { hasText: 'curcumin' }).first()).toBeVisible();
  const firstCard = page.locator('.grade').first();
  await firstCard.getByRole('checkbox').nth(0).check();
  await firstCard.getByRole('checkbox').nth(1).check();
  await expect(firstCard.locator('.score-pill')).toHaveText('2/4');
  await expect(page.locator('.summary-score .big')).toHaveText('2');
  await page.screenshot({ path: info.outputPath('04-review.png'), fullPage: true });

  // Export
  const dl = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export (.md)' }).click();
  expect((await dl).suggestedFilename()).toMatch(/\.md$/);
});

test('practice mode: filter by topic, timer toggle, reveal answer', async ({ page }) => {
  await page.goto('./#/practice');
  await page.getByText('PubMed search', { exact: false }).first().click();
  await expect(page.locator('.obj-tag').first()).toContainText('Obj 4');
  await page.getByRole('switch', { name: /จับเวลา/ }).check();
  await expect(page.getByRole('timer')).toBeVisible();
  await page.locator('textarea').fill('MeSH AND OR');
  await page.getByRole('button', { name: 'ดูเฉลยและ rubric' }).click();
  await expect(page.getByText('เฉลยตัวอย่าง')).toBeVisible();
  await expect(page.locator('.kw-hit').first()).toBeVisible();
  await page.getByRole('button', { name: /ข้อถัดไป/ }).click();
  await expect(page.getByText(/ข้อ 2 จาก/)).toBeVisible();
});

test('every set loads and every exam page passes axe (WCAG A/AA)', async ({ page }) => {
  for (const path of ['./#/', './#/exam', `./#/exam/${SET}`, './#/practice', './#/cheatsheet']) {
    await page.goto(path);
    await page.waitForLoadState('networkidle');
    const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
    expect(r.violations.map((v) => `${path} ${v.id}: ${v.nodes.length}`)).toEqual([]);
  }
  await page.goto('./#/exam');
  expect(await page.locator('.set-card').count()).toBeGreaterThanOrEqual(4);
  // exam screen in dark mode
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto(`./#/exam/${SET}`);
  await page.getByText('แบบเลื่อนทั้งตอน').click();
  await page.getByRole('button', { name: /เริ่มสอบ/ }).click();
  let r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
  expect(r.violations.map((v) => `exam-dark ${v.id}: ${v.nodes.length}`)).toEqual([]);
  // Exam Pod screen in dark mode
  await page.goto(`./#/exam/${SET}`);
  await page.getByText('แบบ Exam Pod').click();
  await page.getByRole('switch').uncheck();
  await page.getByRole('button', { name: /เริ่มสอบ/ }).click();
  await expect(page.locator('.ep-card')).toBeVisible();
  r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
  expect(r.violations.map((v) => `exampod-dark ${v.id}: ${v.nodes.length}`)).toEqual([]);
  await page.emulateMedia({ colorScheme: 'light' });
  for (const path of ['./#/examday', `./#/pod/${SET}`, './#/flashcards']) {
    await page.goto(path);
    const r2 = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
    expect(r2.violations.map((v) => `${path} ${v.id}: ${v.nodes.length}`)).toEqual([]);
  }
});

test('Exam Pod rehearsal: center → login → agree → question screen, Save, Dashboard, timeout lock', async ({ page }, info) => {
  await page.goto(`./#/exam/${SET}`);
  await page.getByRole('button', { name: /เริ่มสอบ/ }).click();
  await expect(page).toHaveURL(/#\/pod\//);
  await page.getByRole('button', { name: 'MED-PRACTICE' }).click();
  const ok = page.getByRole('button', { name: 'OK', exact: true });
  await expect(ok).toBeDisabled();
  await page.getByLabel('examination center code').fill('MED-PRACTICE');
  await ok.click();
  await page.getByPlaceholder('Username').fill('student01');
  await page.getByRole('button', { name: 'Next' }).click();
  const start = page.getByRole('button', { name: 'Start' });
  await expect(start).toBeDisabled();
  await page.getByText('I agree to the terms and conditions').click();
  await start.click();

  await expect(page.getByRole('heading', { level: 1 })).toContainText('QUESTION 1');
  await expect(page.getByRole('timer')).toHaveText('00:12:00');
  await expect(page.locator('.ep-count')).toHaveText(/1 \/ \d/);
  await page.locator('.ep-input').fill('P: elderly knee OA, I: curcumin, C: ibuprofen, O: WOMAC pain');
  await expect(page.getByText('ยังไม่ได้ Save')).toBeVisible();
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.locator('.ep-status')).toContainText('Saved');
  await page.getByRole('button', { name: 'ติดดาวข้อนี้ไว้กลับมาดู' }).click();
  await page.screenshot({ path: info.outputPath('05-exampod.png') });

  await page.getByRole('button', { name: /Dashboard/ }).click();
  const dash = page.getByRole('dialog', { name: 'Dashboard' });
  await expect(dash).toContainText('1 completed | 1 starred');
  await dash.getByRole('button', { name: /^ข้อ 2/ }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('QUESTION 2');

  await page.clock.fastForward(min(12) + 1000);
  await expect(page.getByRole('status')).toContainText('ล็อกคำตอบ');
  await expect(page.getByRole('timer')).toHaveText(/00:1\d:\d\d/);

  await page.getByRole('button', { name: 'เมนู' }).click();
  await page.getByRole('menuitem', { name: 'ยุติการสอบ' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'ยุติและดูสรุป' }).click();
  await expect(page).toHaveURL(/#\/review\//);
  await expect(page.locator('mark', { hasText: 'curcumin' }).first()).toBeVisible();
});

test('guided mode: help levels, quick check, mocked AI grading, back navigation', async ({ page }) => {
  await page.route('https://api.anthropic.com/**', async (route) => {
    const body = route.request().postDataJSON();
    expect(body.model).toBe('claude-opus-5-5');
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        id: 'msg_test',
        type: 'message',
        role: 'assistant',
        model: 'claude-opus-5-5',
        stop_reason: 'end_turn',
        stop_sequence: null,
        usage: { input_tokens: 10, output_tokens: 10 },
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              items: [
                { index: 0, met: true, reason: 'ระบุ P ครบ' },
                { index: 1, met: false, reason: 'ยังไม่มี comparison' },
              ],
              feedback: 'MOCK-FEEDBACK เพิ่ม C และ O ให้ชัด',
            }),
          },
        ],
      }),
    });
  });
  await page.goto('./#/');
  await page.evaluate(() => localStorage.setItem('meq.anthropicKey', 'test-key-not-real'));
  await page.goto(`./#/exam/${SET}`);
  await page.getByText('โหมดเรียนรู้ (ขอเฉลยได้)').click();
  await page.getByRole('button', { name: 'เริ่มโหมดเรียนรู้' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('QUESTION 1');
  await expect(page.locator('.ep-mode')).toHaveText('โหมดเรียนรู้');
  await page.locator('.ep-input').fill('elderly knee osteoarthritis curcumin');

  await page.getByRole('button', { name: '1 · โครงคำตอบ' }).click();
  await expect(page.locator('.help-box')).toBeVisible();
  await page.getByRole('button', { name: '2 · ประเด็นที่ต้องมี' }).click();
  await expect(page.locator('.help-rubric li').first()).toBeVisible();
  await page.getByRole('button', { name: '3 · ดูเฉลยเต็ม' }).click();
  await expect(page.getByText('เฉลยตัวอย่าง')).toBeVisible();

  await page.getByRole('button', { name: 'ตรวจเร็ว (keyword)' }).click();
  await expect(page.locator('.grade .score-pill')).not.toHaveText(/^0\//);
  await page.getByRole('button', { name: 'ให้ AI ตรวจข้อนี้' }).click();
  await expect(page.getByText('MOCK-FEEDBACK')).toBeVisible();
  await expect(page.locator('.ai-reason.no')).toContainText('comparison');

  // can jump between sections freely
  await page.getByRole('button', { name: 'ตอน 3' }).click();
  await page.getByRole('button', { name: 'ตอน 1' }).click();
  await expect(page.locator('.ep-input')).toHaveValue('elderly knee osteoarthritis curcumin');

  await page.getByRole('button', { name: 'เมนู' }).click();
  await page.getByRole('menuitem', { name: 'จบและดูสรุป' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'ดูสรุป' }).click();
  await expect(page).toHaveURL(/#\/review\//);
  await expect(page.locator('.insights')).toBeVisible();
});

test('English sets exist and language filter works', async ({ page }) => {
  await page.goto('./#/exam');
  const total = await page.locator('.set-card').count();
  expect(total).toBeGreaterThanOrEqual(6);
  await page.getByRole('radio', { name: 'English' }).click();
  await expect(page.locator('.set-card')).toHaveCount(2);
});

test('no horizontal overflow and keyboard reachable start', async ({ page }) => {
  for (const path of ['./#/', './#/exam', './#/practice', './#/cheatsheet', './#/examday', `./#/pod/${SET}`, './#/flashcards']) {
    await page.goto(path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, path).toBeLessThanOrEqual(0);
  }
  await page.goto('./#/');
  await page.keyboard.press('Tab');
  await expect(page.getByText('ข้ามไปเนื้อหาหลัก')).toBeFocused();
});

test('flashcards: flip, mark known/again, filter, progress persists', async ({ page }) => {
  await page.goto('./#/flashcards');
  const card = page.locator('.flash-card');
  await expect(card).toBeVisible();
  await expect(page.locator('.flash-count')).toContainText('การ์ด 1 /');
  await expect(page.locator('.flash-front .flash-text')).toHaveText('PICO');
  await card.click();
  await expect(card).toHaveClass(/flipped/);
  await expect(page.locator('.flash-back')).toContainText('Population');
  await page.getByRole('button', { name: /จำได้แล้ว/ }).click();
  await expect(page.locator('.flash-count')).toContainText('การ์ด 2 /');
  await expect(card).not.toHaveClass(/flipped/);
  await page.keyboard.press('Space');
  await expect(card).toHaveClass(/flipped/);
  await page.keyboard.press('1');
  await expect(page.getByText('จำได้แล้ว 1/')).toBeVisible();
  // objective filter → only Obj 4 cards
  await page.getByText('4 · PubMed search strategy').click();
  await expect(page.locator('.flash-front .obj-tag')).toHaveText('Obj 4');
  // only-unknown filter hides known cards, persists after reload
  await page.getByText('4 · PubMed search strategy').click();
  await page.getByRole('switch', { name: /เฉพาะที่ยังจำไม่ได้/ }).check();
  await expect(page.locator('.flash-front .flash-text')).not.toHaveText('PICO');
  await page.reload();
  await expect(page.getByText('จำได้แล้ว 1/')).toBeVisible();
  await page.getByRole('switch', { name: /กลับด้าน/ }).check();
  await expect(page.locator('.flash-front .flash-text')).toHaveClass(/flash-text-sm/);
});
