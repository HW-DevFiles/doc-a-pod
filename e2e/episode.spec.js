import { readFile } from 'node:fs/promises';
import { test, expect, detail, PAPER, pdfFixture, createEpisode, expectReady, expectAccessible, expectNoHorizontalScroll, episodes } from './fixtures.js';

test('app loads with an empty library and the demo defaults', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/Doc-a-Pod/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Give your research\s*a voice\./);
  await expect(page.locator('#empty-state')).toBeVisible();
  await expect(page.locator('#episode-count')).toHaveText('0');
  await expect(page.locator('#script-provider')).toHaveValue('demo');
  await expect(page.locator('#voice-provider')).toHaveValue('demo');
  await expect(page.locator('#voice-provider option[value=elevenlabs]')).toBeDisabled();
  await expect(page.locator('#provider-note')).toContainText('Test tones only');
  await expectNoHorizontalScroll(page);
  await expectAccessible(page);
});

test('iPhone help dialog opens and closes', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Use on iPhone' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText('Add to Home Screen');
  await expectAccessible(page);
  await dialog.getByRole('button', { name: 'Got it' }).click();
  await expect(dialog).toBeHidden();
});

test('PDF paper becomes a script and playable, downloadable audio', async ({ page, request }) => {
  await page.goto('/');
  await createEpisode(page, 'walking.pdf', pdfFixture(), 'application/pdf');
  await expect(page.locator('#file-label')).toHaveText('Choose a research paper');
  await expectReady(page);
  await expect(page.locator('#episode-count')).toHaveText('1');
  await expect(detail(page).getByRole('heading', { level: 2 })).toHaveText('walking');
  await expect(detail(page).locator('.meta')).toContainText(/of 10 pages/);

  const [episode] = await episodes(request);
  const full = await (await request.get(`/api/episodes/${episode.id}`)).json();
  expect(full.sourcePages).toBe(1);
  expect(full.script.pages).toBeLessThanOrEqual(10);
  // The rendered conversation is exactly the stored script, in order.
  const rendered = await detail(page).locator('.script-line').evaluateAll(rows => rows.map(row => ({ host: row.querySelector('strong').textContent, text: row.querySelector('p').textContent })));
  expect(rendered).toEqual(full.script.lines.map(({ host, text }) => ({ host, text })));
  await expect(detail(page).locator('.script-topic')).toHaveText(['The question', 'The method', 'The findings', 'The limits']);
  await expect(detail(page).getByRole('button', { name: 'Listen from here' })).toHaveCount(full.script.lines.length);

  const audio = detail(page).locator('audio');
  await expect(audio).toHaveAttribute('src', `/api/episodes/${episode.id}/audio`);
  await expect.poll(() => audio.evaluate(node => node.duration)).toBeGreaterThan(3);
  await detail(page).getByRole('button', { name: 'Listen from here' }).nth(2).click();
  await expect.poll(() => audio.evaluate((node, start) => !node.paused && node.currentTime > start, full.audio.timeline[2].start)).toBe(true);
  await audio.evaluate(node => node.pause());

  const [wav] = await Promise.all([page.waitForEvent('download'), detail(page).getByRole('link', { name: 'Download audio' }).click()]);
  expect(wav.suggestedFilename()).toBe('doc-a-pod.wav');
  const bytes = await readFile(await wav.path());
  expect(bytes.subarray(0, 4).toString()).toBe('RIFF');
  expect(bytes.length).toBe(44 + Math.round(full.audio.seconds * 24000 * 2));

  const [script] = await Promise.all([page.waitForEvent('download'), detail(page).getByRole('button', { name: 'Save script' }).click()]);
  expect(script.suggestedFilename()).toBe('doc-a-pod-script.txt');
  const text = await readFile(await script.path(), 'utf8');
  expect(text).toContain(`${full.script.words} words · ${full.script.pages} pages`);
  for (const line of full.script.lines) expect(text).toContain(`${line.host}: ${line.text}`);
  await expectNoHorizontalScroll(page);
  await expectAccessible(page);
});

for (const [name, mimeType] of [['notes.txt', 'text/plain'], ['notes.md', 'text/markdown'], ['notes.markdown', 'text/markdown']]) {
  test(`text paper ${name} becomes an episode`, async ({ page }) => {
    await page.goto('/');
    await createEpisode(page, name, `# Walking study\n\n${PAPER}`, mimeType);
    await expectReady(page);
    await expect(detail(page).getByRole('heading', { level: 2 })).toHaveText('notes');
    await expect(detail(page).locator('.script-line')).toHaveCount(8);
    await expect(detail(page).locator('.notice').first()).toContainText('Offline preview');
  });
}

test('non-English and very long file names display intact', async ({ page }) => {
  await page.goto('/');
  await createEpisode(page, 'Étude naïve 研究.md', PAPER, 'text/markdown');
  await expectReady(page);
  await expect(detail(page).getByRole('heading', { level: 2 })).toHaveText('Étude naïve 研究');
  await expect(page.locator('.episode-row strong')).toHaveText(['Étude naïve 研究']);
  const long = `${'Longitudinal_attention_outcomes_'.repeat(5)}final`;
  await createEpisode(page, `${long}.txt`, PAPER, 'text/plain');
  await expect(detail(page).getByRole('heading', { level: 2 })).toHaveText(long);
  await expectReady(page);
  await expectNoHorizontalScroll(page);
});

// A poll that lands while the server is down is an expected network error.
const RESTART_NOISE = /Failed to load resource|Could not connect to the server|ERR_CONNECTION_REFUSED/;
test('library lists episodes, keeps them across a restart, and deletes', async ({ page, server, consoleErrors }) => {
  consoleErrors.allow(RESTART_NOISE);
  await page.goto('/');
  await createEpisode(page, 'first.txt', PAPER, 'text/plain');
  await expectReady(page);
  await createEpisode(page, 'second.md', PAPER, 'text/markdown');
  await expectReady(page);
  const rows = page.locator('.episode-row');
  await expect(rows).toHaveCount(2);
  await expect(rows.locator('strong')).toHaveText(['second', 'first']);
  await expect(rows.first()).toContainText('Test tones · 1 page');

  await server.restart();
  await page.reload();
  await expect(rows).toHaveCount(2);
  await expect(rows.locator('.badge')).toHaveText(['Ready', 'Ready']);
  await rows.nth(1).click();
  await expect(rows.nth(1)).toHaveAttribute('aria-pressed', 'true');
  await expect(detail(page).getByRole('heading', { level: 2 })).toHaveText('first');
  await expect.poll(() => detail(page).locator('audio').evaluate(node => node.duration)).toBeGreaterThan(3);

  page.once('dialog', dialog => dialog.dismiss());
  await detail(page).getByRole('button', { name: 'Delete' }).click();
  await expect(rows).toHaveCount(2);
  page.once('dialog', dialog => { expect(dialog.message()).toContain('Delete this episode'); dialog.accept(); });
  await detail(page).getByRole('button', { name: 'Delete' }).click();
  await expect(rows).toHaveCount(1);
  await expect(rows.locator('strong')).toHaveText(['second']);
  await expect(page.locator('#episode-count')).toHaveText('1');
  page.once('dialog', dialog => dialog.accept());
  await detail(page).getByRole('button', { name: 'Delete' }).click();
  await expect(page.locator('#empty-state')).toBeVisible();
  await expect(detail(page)).toBeHidden();
});

test('a failed episode can be retried until it succeeds', async ({ page, ollama }) => {
  ollama.mode = 'error';
  await page.goto('/');
  await page.locator('#script-provider').selectOption('ollama');
  await expect(page.locator('#provider-note')).not.toContainText('Offline preview');
  await createEpisode(page, 'retry.txt', PAPER, 'text/plain');
  await expect(detail(page).locator('p.error[role=status]')).toHaveText(/Ollama could not generate a script/);
  await expect(detail(page).getByRole('button', { name: 'Delete' })).toBeVisible();
  await expectAccessible(page);

  ollama.mode = 'script';
  await detail(page).getByRole('button', { name: 'Retry episode' }).click();
  await expectReady(page);
  await expect(detail(page).locator('.meta')).toContainText('Written with Ollama');
  await expect(page.locator('.episode-row')).toHaveCount(1);
});

for (const [signal, message] of [['SIGTERM', 'Generation was interrupted. Retry this episode.'], ['SIGKILL', 'The app restarted during generation. Retry this episode.']]) {
  test(`generation interrupted by a ${signal} restart is marked for retry`, async ({ page, ollama, server, consoleErrors }) => {
    consoleErrors.allow(RESTART_NOISE);
    await page.goto('/');
    await page.locator('#script-provider').selectOption('ollama');
    await createEpisode(page, 'interrupted.txt', PAPER, 'text/plain');
    await expect(detail(page).locator('.progress-message')).toHaveText('Writing the conversation with Ollama…');
    await expect(page.locator('.episode-row .badge')).toHaveText('Creating');
    await expect(detail(page).getByRole('button', { name: 'Delete' })).toHaveCount(0);

    await server.restart(signal);
    ollama.mode = 'script';
    await expect(detail(page).locator('p.error[role=status]')).toHaveText(message);
    await detail(page).getByRole('button', { name: 'Retry episode' }).click();
    await expectReady(page);
  });
}
