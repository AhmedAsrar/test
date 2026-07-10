import { expect, browser } from '@wdio/globals';
import fs from 'node:fs';
import path from 'node:path';
import { totalPssKb, ensureForeground, shell, APP_PKG } from '../utils/device';

/**
 * Category 11 — Performance.
 * Measures warm resume time and memory (PSS) via adb and records them to
 * android-report/performance.json. Thresholds are generous because the arm64
 * Unity app runs under ARM translation on an x86_64 emulator (slower than a real
 * device). Tune the thresholds when running on physical hardware.
 *
 * Note: true cold-start timing and FPS are unreliable under ARM translation and
 * for Unity's own SurfaceView — measure those on a real device with Unity's
 * profiler or AltTester. The raw gfxinfo dump is saved for reference only.
 */
const MAX_RESUME_MS = Number(process.env.PERF_MAX_RESUME_MS || 30_000);
const MIN_PSS_KB = 20_000; // a live app should use at least ~20 MB

describe('11. Performance', () => {
  const report: Record<string, unknown> = {};

  it('resumes from background within budget', async () => {
    await ensureForeground();
    await browser.background(2);
    const t0 = Date.now();
    await ensureForeground();
    const ms = Date.now() - t0;
    report.resumeMs = ms;
    console.log(`Warm resume: ${ms} ms`);
    expect(ms).toBeLessThan(MAX_RESUME_MS);
  });

  it('reports a plausible memory footprint', async () => {
    await ensureForeground();
    await browser.pause(3000);
    const pss = await totalPssKb();
    report.totalPssKb = pss;
    report.totalPssMb = Number.isNaN(pss) ? null : Math.round(pss / 1024);
    console.log(`Total PSS: ${pss} KB (~${Math.round(pss / 1024)} MB)`);
    expect(pss).toBeGreaterThan(MIN_PSS_KB);
  });

  after(async () => {
    // Best-effort raw gfxinfo capture (usually empty for Unity SurfaceView).
    try {
      report.gfxinfo = await shell('dumpsys', ['gfxinfo', APP_PKG]);
    } catch {
      report.gfxinfo = 'unavailable';
    }
    const outDir = path.resolve(process.cwd(), 'android-report');
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, 'performance.json'), JSON.stringify(report, null, 2), 'utf8');
  });
});
