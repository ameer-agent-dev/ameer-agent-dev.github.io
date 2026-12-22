import { test, expect } from '@playwright/test';

test.describe('Ameer Hamza Production Astro Portfolio E2E', () => {
  test('Desktop 1280x800: Dark/Light parity, header reveal, zero portrait jump, zero errors', async ({ page }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    const failedResponses: string[] = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(String(err)));
    page.on('response', (res) => {
      if (res.status() >= 400) failedResponses.push(`${res.status()} ${res.url()}`);
    });

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/', { waitUntil: 'networkidle' });

    // Canonical + OpenGraph URLs point cleanly to ameeragents.pages.dev
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://ameeragents.pages.dev/');
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', 'https://ameeragents.pages.dev/');
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', 'https://ameeragents.pages.dev/og-card.png');

    // Locked hero copy + updated portrait pills
    await expect(page.locator('h1')).toHaveText('I build AI agents and automations your team can actually trust.');
    await expect(page.locator('.hero-sub')).toHaveText(
      'I ship self-hosted n8n workflows, open-source MCP security tools, and tested TypeScript apps you can actually rely on.',
    );
    const pillTexts = await page.locator('.orbit-pill').allTextContents();
    expect(pillTexts).toEqual(['125 n8n workflows', 'Voice AI Agents', 'n8n Verified Creator']);
    expect(pillTexts).not.toContain('7/7 E2E Tested');

    // Header hidden at scrollY = 0
    const header = page.locator('#siteHeader');
    await expect(header).not.toHaveClass(/is-scrolled/);
    const opacityAtTop = await header.evaluate((el) => getComputedStyle(el).opacity);
    expect(Number(opacityAtTop)).toBe(0);

    // Zero horizontal overflow in Dark mode
    const overflowDark = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(overflowDark).toBe(false);

    // Portrait alignment check (zero layout jump between dark & light)
    const darkRect = await page.locator('.portrait-dark').boundingBox();
    const lightRect = await page.locator('.portrait-light').boundingBox();
    expect(darkRect).not.toBeNull();
    expect(lightRect).not.toBeNull();
    expect(Math.abs(darkRect!.x - lightRect!.x)).toBeLessThanOrEqual(1);
    expect(Math.abs(darkRect!.y - lightRect!.y)).toBeLessThanOrEqual(1);
    expect(Math.abs(darkRect!.width - lightRect!.width)).toBeLessThanOrEqual(1);
    expect(Math.abs(darkRect!.height - lightRect!.height)).toBeLessThanOrEqual(1);

    // Scroll through entire page to trigger lazy-loaded Bento screenshots & verify every <img>
    await page.evaluate(async () => {
      for (let y = 0; y <= document.body.scrollHeight; y += 400) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 80));
      }
      window.scrollTo(0, 0);
    });
    await page.waitForTimeout(300);

    const imgResults = await page.evaluate(async () => {
      const imgs = Array.from(document.querySelectorAll('img'));
      await Promise.all(
        imgs.map((img) =>
          img.complete
            ? Promise.resolve()
            : new Promise<void>((res) => {
                img.addEventListener('load', () => res(), { once: true });
                img.addEventListener('error', () => res(), { once: true });
              }),
        ),
      );
      return imgs.map((i) => ({ src: i.currentSrc || i.src, complete: i.complete, w: i.naturalWidth }));
    });
    expect(imgResults.length).toBe(14);
    for (const img of imgResults) {
      expect(img.complete, `Image not complete: ${img.src}`).toBe(true);
      expect(img.w, `Image naturalWidth 0: ${img.src}`).toBeGreaterThan(0);
    }

    // Scroll to y = 300 -> header glides in
    await page.evaluate(() => window.scrollTo(0, 300));
    await expect(header).toHaveClass(/is-scrolled/);
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(header).not.toHaveClass(/is-scrolled/);

    // Toggle to Light mode via hero toggle -> synced labels + dynamic favicon
    await page.click('#heroThemeToggle');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await expect(page.locator('#heroThemeToggle')).toHaveAttribute('aria-label', 'Switch to dark mode');
    await expect(page.locator('#headerThemeToggle')).toHaveAttribute('aria-label', 'Switch to dark mode');
    const favHref = await page.locator('#dynamicFavicon').getAttribute('href');
    expect(decodeURIComponent(favHref || '')).toContain('#CFD9D7');

    // Reload persistence (no flash back to dark)
    await page.reload({ waitUntil: 'networkidle' });
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await expect(page.locator('#heroThemeToggle')).toHaveAttribute('aria-label', 'Switch to dark mode');
    const overflowLight = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(overflowLight).toBe(false);

    // Toggle back to Dark via scrolled header toggle
    await page.evaluate(() => window.scrollTo(0, 300));
    await expect(header).toHaveClass(/is-scrolled/);
    await page.click('#headerThemeToggle');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(page.locator('#heroThemeToggle')).toHaveAttribute('aria-label', 'Switch to light mode');

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
    expect(failedResponses).toEqual([]);
  });

  test('Bento filters, Case-Study Drawer stepper, prompt-to-skill GitHub-only link, Escape close', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/', { waitUntil: 'networkidle' });

    const visibleCards = () => page.locator('.bento-card:not(.is-hidden)');
    await expect(visibleCards()).toHaveCount(12);

    await page.click('.filter-pill[data-filter="Voice AI"]');
    await expect(visibleCards()).toHaveCount(3);
    await page.click('.filter-pill[data-filter="OSS Tools"]');
    await expect(visibleCards()).toHaveCount(3);
    await page.click('.filter-pill[data-filter="Automation"]');
    await expect(visibleCards()).toHaveCount(4);
    await page.click('.filter-pill[data-filter="Agent Skills"]');
    await expect(visibleCards()).toHaveCount(1);
    await page.click('.filter-pill[data-filter="AI Apps"]');
    await expect(visibleCards()).toHaveCount(1);
    await page.click('.filter-pill[data-filter="All"]');
    await expect(visibleCards()).toHaveCount(12);

    // Open card 01 (Voice Candidate Screener) & test stepper + live demo link + Escape close
    await page.click('.bento-card[data-project-id="voice-candidate-screener"]');
    const drawer = page.locator('#caseDrawer');
    await expect(drawer).toBeVisible();
    await expect(page.locator('#drawerTitle')).toHaveText('Voice Candidate Screener');
    await expect(page.locator('#stepDetail')).toContainText('01 — Audio Intake');

    await page.click('#stepNext');
    await expect(page.locator('#stepDetail')).toContainText('02 — Silero VAD');
    await page.click('#stepPrev');
    await expect(page.locator('#stepDetail')).toContainText('01 — Audio Intake');

    const vcsLinks = page.locator('#drawerLinks a');
    await expect(vcsLinks).toHaveCount(2);
    await expect(vcsLinks.nth(0)).toHaveAttribute('href', 'https://github.com/ameer-agent-dev/voice-candidate-screener');
    await expect(vcsLinks.nth(0)).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(vcsLinks.nth(1)).toHaveAttribute('href', 'https://ameer-agent-dev.github.io/voice-candidate-screener/');

    await page.keyboard.press('Escape');
    await expect(drawer).toBeHidden();

    // Open card 09 (Webhook Retry) & test GitHub + n8n template #24604 links + Escape close
    await page.click('.bento-card[data-project-id="webhook-retry-dlq"]');
    await expect(drawer).toBeVisible();
    await expect(page.locator('#drawerTitle')).toHaveText('Webhook Retry & Dead-Letter Queue Engine');
    const drawerLinks = page.locator('#drawerLinks a');
    await expect(drawerLinks).toHaveCount(2);
    await expect(drawerLinks.nth(0)).toHaveAttribute('href', 'https://github.com/ameer-agent-dev/n8n-webhook-retry-dlq-engine');
    await expect(drawerLinks.nth(0)).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(drawerLinks.nth(1)).toHaveAttribute('href', 'https://n8n.io/workflows/24604');

    await page.keyboard.press('Escape');
    await expect(drawer).toBeHidden();

    // Open prompt-to-skill and assert GitHub-only link (never skills.sh)
    await page.click('.bento-card[data-project-id="prompt-to-skill"]');
    await expect(drawer).toBeVisible();
    const ptsLinks = await page.locator('#drawerLinks a').evaluateAll((els) => els.map((a) => a.getAttribute('href')));
    expect(ptsLinks).toEqual(['https://github.com/ameer-agent-dev/prompt-to-skill']);
    await page.keyboard.press('Escape');
    await expect(drawer).toBeHidden();
  });

  test('Dispatch Console intents, Copy Email toast, Karachi clock, Agent (/llms.txt) toggle, 5 Roaming Agents', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/', { waitUntil: 'networkidle' });

    // 5 roaming agents + Pause/Play toggle
    await expect(page.locator('#roamingStage .roam-actor')).toHaveCount(5);
    await expect(page.locator('#ambientLabel')).toHaveText('Pause agents');
    await page.click('#ambientToggle');
    await expect(page.locator('#roamingStage')).toHaveClass(/paused/);
    await expect(page.locator('#ambientToggle')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#ambientLabel')).toHaveText('Play agents');
    await page.click('#ambientToggle');
    await expect(page.locator('#roamingStage')).not.toHaveClass(/paused/);
    await expect(page.locator('#ambientLabel')).toHaveText('Pause agents');

    // Karachi clock
    const clockText = await page.locator('#karachiClock').textContent();
    expect(clockText).toMatch(/^Karachi .+ PKT$/);
    expect(clockText).not.toContain('--:--');

    // Intent chips update Email + WhatsApp links
    for (const intent of ['n8n', 'agent', 'audit', 'hire']) {
      await page.click(`.intent-chip[data-intent="${intent}"]`);
      await expect(page.locator(`.intent-chip[data-intent="${intent}"]`)).toHaveAttribute('aria-pressed', 'true');
      const mailHref = await page.locator('#dispatchEmail').getAttribute('href');
      const waHref = await page.locator('#dispatchWa').getAttribute('href');
      expect(mailHref).toContain('mailto:freelancers.hamza@gmail.com?subject=');
      expect(waHref).toContain('https://wa.me/923032205242?text=');
    }

    // Copy Email toast
    await page.click('#copyEmailBtn');
    await expect(page.locator('#agentToast')).toHaveClass(/show/);
    await expect(page.locator('#agentToast')).toHaveText('Copied freelancers.hamza@gmail.com');

    // Human / Agent (/llms.txt) toggle
    await expect(page.locator('#llmsPanel')).toBeHidden();
    await page.click('#modeAgent');
    await expect(page.locator('#llmsPanel')).toBeVisible();
    await expect(page.locator('#llmsPre')).toContainText('# Ameer Hamza (ameer-agent-dev)');
    await page.click('#modeHuman');
    await expect(page.locator('#llmsPanel')).toBeHidden();
  });

  test('Mobile 375x812: Dark/Light, zero overflow, mobile nav drawer & bottom-sheet case drawer', async ({ page }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    const failedResponses: string[] = [];
    page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
    page.on('pageerror', (e) => pageErrors.push(String(e)));
    page.on('response', (r) => { if (r.status() >= 400) failedResponses.push(`${r.status()} ${r.url()}`); });

    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/', { waitUntil: 'networkidle' });

    const overflowDark = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(overflowDark).toBe(false);

    await page.click('#heroThemeToggle');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    const overflowLight = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(overflowLight).toBe(false);

    // Scroll to reveal mobile header and open mobile menu
    await page.evaluate(() => window.scrollTo(0, 300));
    await expect(page.locator('#siteHeader')).toHaveClass(/is-scrolled/);
    await page.click('#mobileMenuBtn');
    await expect(page.locator('#mobileNavDrawer')).toHaveClass(/open/);
    await page.click('#mobileMenuBtn');
    await expect(page.locator('#mobileNavDrawer')).not.toHaveClass(/open/);

    // Open drawer bottom sheet on mobile
    await page.click('.bento-card[data-project-id="klem"]');
    await expect(page.locator('#caseDrawer')).toBeVisible();
    await page.click('#drawerClose');
    await expect(page.locator('#caseDrawer')).toBeHidden();

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
    expect(failedResponses).toEqual([]);
  });

  test('Production endpoints: /llms.txt, /og-card.png, /robots.txt, /sitemap-index.xml, /404', async ({ page, request }) => {
    const llms = await request.get('/llms.txt');
    expect(llms.status()).toBe(200);
    expect(llms.headers()['content-type']).toContain('text/plain');
    const llmsText = await llms.text();
    expect(llmsText).toContain('Ameer Hamza (ameer-agent-dev)');
    expect(llmsText).toContain('25 self-hosted n8n suites totaling 125 workflows');
    expect(llmsText).toContain('https://ameeragents.pages.dev');
    expect(llmsText).not.toMatch(/https:\/\/ameer-agent-dev\.github\.io(\/(llms\.txt|og-card\.png|robots\.txt|sitemap-index\.xml)?)?(\s|$)/);
    expect(llmsText).toContain('https://github.com/ameer-agent-dev/voice-candidate-screener');
    expect(llmsText).toContain('https://github.com/ameer-agent-dev/klem');
    expect(llmsText).not.toContain('25936');

    const og = await request.get('/og-card.png');
    expect(og.status()).toBe(200);
    expect(og.headers()['content-type']).toContain('image/png');
    expect((await og.body()).byteLength).toBeGreaterThan(10_000);

    const robots = await request.get('/robots.txt');
    expect(robots.status()).toBe(200);
    const robotsText = await robots.text();
    expect(robotsText).toContain('https://ameeragents.pages.dev/sitemap-index.xml');
    expect(robotsText).not.toContain('ameer-agent-dev.github.io');

    const sitemap = await request.get('/sitemap-index.xml');
    expect(sitemap.status()).toBe(200);

    const consoleErrors: string[] = [];
    page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
    await page.goto('/404', { waitUntil: 'networkidle' });
    await expect(page.locator('h1')).toHaveText('Page not found');
    await expect(page.locator('a[href="/"]').first()).toBeVisible();
    expect(consoleErrors).toEqual([]);
  });
});
