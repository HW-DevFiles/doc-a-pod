import { test, expect, detail, PAPER, pdfFixture, createEpisode, choosePaper, expectFailed, expectAccessible, episodes } from './fixtures.js';

const formError = page => page.locator('#form-error');
// Rejected uploads log the HTTP status in the console; that is the expected outcome here.
test.beforeEach(({ consoleErrors }) => consoleErrors.allow(/status of 4\d\d/));

test('unsupported file type is rejected in the form without creating an episode', async ({ page, request }) => {
  await page.goto('/');
  await createEpisode(page, 'paper.html', '<p>Not a paper</p>', 'text/html');
  await expect(formError(page)).toHaveText('Choose a PDF, .txt, or Markdown file.');
  await expect(page.getByRole('button', { name: 'Create podcast' })).toBeEnabled();
  expect(await episodes(request)).toEqual([]);
  await expectAccessible(page);
  // A valid paper afterwards clears the error.
  await createEpisode(page, 'paper.txt', PAPER, 'text/plain');
  await expect(formError(page)).toBeHidden();
  await expect(page.locator('.episode-row')).toHaveCount(1);
});

test('oversize files are stopped in the browser and by the server', async ({ page, request }) => {
  const oversize = Buffer.alloc(20 * 1024 * 1024 + 1, 'a');
  await page.goto('/');
  let uploads = 0;
  page.on('request', req => { if (req.method() === 'POST') uploads++; });
  await createEpisode(page, 'huge.txt', oversize, 'text/plain');
  await expect(formError(page)).toHaveText('This file exceeds the 20 MB upload limit.');
  expect(uploads).toBe(0);

  const response = await request.post('/api/episodes', { headers: { 'X-Docapod': '1' }, multipart: { paper: { name: 'huge.txt', mimeType: 'text/plain', buffer: oversize } } });
  expect(response.status()).toBe(413);
  expect(await response.json()).toEqual({ error: 'This file exceeds the 20 MB upload limit.' });
  expect(await episodes(request)).toEqual([]);
});

const failures = [
  ['empty file', 'empty.txt', '', 'The file is empty. Choose a PDF, text, or Markdown paper.'],
  ['scanned PDF with no text', 'scan.pdf', pdfFixture(1, ''), 'Not enough readable text. Scanned PDFs need OCR first; try a PDF with selectable text or a text file.'],
  ['PDF over the 100-page source limit', 'long.pdf', pdfFixture(101), 'This PDF exceeds the 100-page source limit. Upload a shorter paper or an excerpt.'],
  ['file that is not a PDF', 'fake.pdf', 'just some words', 'This file is not a valid PDF.'],
  ['text that is not UTF-8', 'latin1.txt', Buffer.concat([Buffer.from(PAPER), Buffer.from([0xe9, 0xff])]), 'Please save the text file as UTF-8.'],
];
for (const [label, name, content, message] of failures) {
  test(`${label} fails with a clear message`, async ({ page }) => {
    await page.goto('/');
    await createEpisode(page, name, content);
    await expectFailed(page, message);
    await expect(detail(page).locator('audio')).toHaveCount(0);
    await expect(detail(page).getByRole('button', { name: 'Retry episode' })).toBeVisible();
    await expect(detail(page).getByRole('button', { name: 'Delete' })).toBeVisible();
  });
}

test('a script over the 10-page cap is rejected after one rewrite', async ({ page, ollama }) => {
  ollama.mode = 'overCap';
  await page.goto('/');
  await page.locator('#script-provider').selectOption('ollama');
  await createEpisode(page, 'wordy.txt', PAPER, 'text/plain');
  await expectFailed(page, 'The model did not produce a complete script within the limits after two attempts. Retry or select offline preview.');
  expect(ollama.state.requests).toBe(2);
  await expect(detail(page).locator('.script-line')).toHaveCount(0);
});

test('the queue holds at most three episodes, including retries', async ({ page, ollama }) => {
  ollama.mode = 'error';
  await page.goto('/');
  await page.locator('#script-provider').selectOption('ollama');
  await createEpisode(page, 'failed.txt', PAPER, 'text/plain');
  await expectFailed(page, /Ollama could not generate a script/);

  ollama.mode = 'hang';
  for (const name of ['one.txt', 'two.txt', 'three.txt']) {
    await createEpisode(page, name, PAPER, 'text/plain');
    await expect(page.locator('.episode-row[aria-pressed=true] strong')).toHaveText(name.replace('.txt', ''));
  }
  await expect(page.locator('.episode-row .badge')).toHaveText(['Queued', 'Queued', 'Creating', 'Needs attention']);
  await expect(detail(page).locator('.progress-message')).toHaveText('Waiting for the local worker…');
  await expectAccessible(page);

  await createEpisode(page, 'four.txt', PAPER, 'text/plain');
  await expect(formError(page)).toHaveText('The queue is full (3 episodes). Wait for an episode to finish.');
  await expect(page.locator('.episode-row')).toHaveCount(4);

  await page.locator('.episode-row', { hasText: 'failed' }).click();
  await detail(page).getByRole('button', { name: 'Retry episode' }).click();
  await expect(page.locator('#connection-error')).toHaveText('The queue is full. Try again when a recording finishes.');
  await expect(detail(page).getByRole('button', { name: 'Retry episode' })).toBeEnabled();
  // The library polls every 2.5 s; the error must survive a poll so it can be read.
  await page.waitForTimeout(3000);
  await expect(page.locator('#connection-error')).toHaveText('The queue is full. Try again when a recording finishes.');

  ollama.mode = 'error';
  ollama.release();
  await expect(page.locator('.episode-row .badge')).toHaveText(Array(4).fill('Needs attention'));
  await choosePaper(page, 'four.txt', PAPER, 'text/plain');
  await page.getByRole('button', { name: 'Create podcast' }).click();
  await expect(formError(page)).toBeHidden();
  await expect(page.locator('.episode-row')).toHaveCount(5);
});
