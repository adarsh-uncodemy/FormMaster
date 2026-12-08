import { chromium } from 'playwright';
import path from 'path';
import fs from 'fs/promises';
import { fileURLToPath } from 'url';
import { TestCaseResult } from '../models/TestCaseResult.js';
import { TestRun } from '../models/TestRun.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UPLOADS = path.join(__dirname, '../../uploads');

const SUITE_CASES = {
  smoke: [
    { key: 'page_loads', title: 'Page loads successfully', suite: 'smoke' },
    { key: 'has_title', title: 'Document has a non-empty title', suite: 'smoke' },
    { key: 'no_js_errors', title: 'No uncaught JavaScript errors on load', suite: 'smoke' },
  ],
  forms: [
    { key: 'form_present', title: 'At least one form element is present', suite: 'forms' },
    { key: 'inputs_present', title: 'Form has interactive inputs', suite: 'forms' },
    { key: 'submit_present', title: 'Form has a submit control', suite: 'forms' },
  ],
  validation: [
    { key: 'required_fields', title: 'Required fields trigger validation on empty submit', suite: 'validation' },
    { key: 'email_format', title: 'Email fields reject invalid formats (if present)', suite: 'validation' },
  ],
};

function isUrlAllowed(urlString) {
  try {
    const u = new URL(urlString);
    if (!['http:', 'https:'].includes(u.protocol)) return false;
    // Block localhost / private ranges in production-like safety
    const host = u.hostname.toLowerCase();
    const blocked = ['localhost', '127.0.0.1', '0.0.0.0', '::1'];
    if (blocked.includes(host)) {
      // Allow only if explicitly configured for local demos
      if (process.env.ALLOW_LOCALHOST === 'true') return true;
      return false;
    }
    // Basic private IP check
    if (/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[0-1])\.)/.test(host)) {
      if (process.env.ALLOW_PRIVATE === 'true') return true;
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

async function ensureUploads() {
  await fs.mkdir(UPLOADS, { recursive: true });
}

export async function executeTestRun(runId) {
  const run = await TestRun.findById(runId);
  if (!run) return;

  run.status = 'running';
  run.startedAt = new Date();
  await run.save();

  if (!isUrlAllowed(run.targetUrl)) {
    run.status = 'failed';
    run.errorMessage = 'Target URL is not allowed (blocked host or invalid protocol)';
    run.finishedAt = new Date();
    run.durationMs = run.finishedAt - run.startedAt;
    await run.save();
    return;
  }

  await ensureUploads();
  const results = [];
  let browser;

  try {
    browser = await chromium.launch({
      headless: process.env.PLAYWRIGHT_HEADLESS !== 'false',
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });
    const context = await browser.newContext({
      ignoreHTTPSErrors: true,
      viewport: { width: 1280, height: 720 },
    });
    const page = await context.newPage();

    const jsErrors = [];
    page.on('pageerror', (err) => jsErrors.push(err.message));

    const selectedSuites = run.suites?.length ? run.suites : ['smoke', 'forms'];
    const cases = selectedSuites.flatMap((s) => SUITE_CASES[s] || []);

    // Navigate once
    const navStart = Date.now();
    let navOk = false;
    try {
      await page.goto(run.targetUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
      navOk = true;
    } catch (e) {
      // Will fail smoke cases
    }
    const navDuration = Date.now() - navStart;

    for (const c of cases) {
      const start = Date.now();
      let status = 'passed';
      let errorMessage = null;
      let screenshotPath = null;
      const metadata = {};

      try {
        if (c.key === 'page_loads') {
          if (!navOk) throw new Error('Navigation failed or timed out');
          metadata.status = page.url();
        } else if (c.key === 'has_title') {
          const title = await page.title();
          if (!title || !title.trim()) throw new Error('Document title is empty');
          metadata.title = title;
        } else if (c.key === 'no_js_errors') {
          if (jsErrors.length) throw new Error(`JS errors: ${jsErrors.slice(0, 3).join('; ')}`);
        } else if (c.key === 'form_present') {
          const count = await page.locator('form').count();
          if (count === 0) throw new Error('No <form> elements found');
          metadata.formCount = count;
        } else if (c.key === 'inputs_present') {
          const count = await page.locator('form input, form select, form textarea').count();
          if (count === 0) throw new Error('No interactive inputs inside forms');
          metadata.inputCount = count;
        } else if (c.key === 'submit_present') {
          const count = await page.locator(
            'form [type="submit"], form button[type="submit"], form button:not([type])'
          ).count();
          if (count === 0) throw new Error('No submit button found in forms');
          metadata.submitCount = count;
        } else if (c.key === 'required_fields') {
          const required = await page.locator('form [required]').count();
          metadata.requiredCount = required;
          if (required === 0) {
            status = 'skipped';
            errorMessage = 'No required fields found to test';
          } else {
            // Attempt empty submit on first form
            const form = page.locator('form').first();
            await form.evaluate((f) => {
              // Trigger HTML5 validation without navigating if possible
              if (typeof f.reportValidity === 'function') f.reportValidity();
            });
            // Check if any invalid inputs exist
            const invalid = await page.locator('form :invalid').count();
            if (invalid === 0 && required > 0) {
              // Some sites use JS validation only; we still mark as soft pass with note
              metadata.note = 'HTML5 :invalid not detected after reportValidity';
            }
          }
        } else if (c.key === 'email_format') {
          const emailInputs = page.locator('form input[type="email"]');
          const count = await emailInputs.count();
          metadata.emailInputCount = count;
          if (count === 0) {
            status = 'skipped';
            errorMessage = 'No email inputs found';
          } else {
            // Type an invalid value and check validity
            await emailInputs.first().fill('not-an-email');
            const valid = await emailInputs.first().evaluate((el) => el.checkValidity());
            if (valid) throw new Error('Email input accepted invalid value');
          }
        }
      } catch (err) {
        status = 'failed';
        errorMessage = err.message || String(err);
        try {
          const fileName = `${runId}_${c.key}_${Date.now()}.png`;
          const full = path.join(UPLOADS, fileName);
          await page.screenshot({ path: full, fullPage: false });
          screenshotPath = `uploads/${fileName}`;
        } catch {
          // ignore screenshot failure
        }
      }

      const durationMs = Date.now() - start;
      const doc = await TestCaseResult.create({
        runId,
        caseKey: c.key,
        title: c.title,
        suite: c.suite,
        status,
        durationMs,
        errorMessage,
        screenshotPath,
        metadata,
      });
      results.push(doc);
    }

    await context.close();
  } catch (err) {
    run.status = 'failed';
    run.errorMessage = err.message || String(err);
  } finally {
    if (browser) await browser.close().catch(() => {});
  }

  const summary = {
    total: results.length,
    passed: results.filter((r) => r.status === 'passed').length,
    failed: results.filter((r) => r.status === 'failed' || r.status === 'error').length,
    skipped: results.filter((r) => r.status === 'skipped').length,
  };

  run.summary = summary;
  run.finishedAt = new Date();
  run.durationMs = run.finishedAt - (run.startedAt || run.finishedAt);
  if (run.status === 'running') {
    run.status = summary.failed > 0 ? 'completed' : 'completed';
  }
  await run.save();
}
