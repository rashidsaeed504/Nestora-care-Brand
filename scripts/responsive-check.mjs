#!/usr/bin/env node

/**
 * scripts/responsive-check.mjs
 *
 * Automated responsive layout and button alignment tester for Nestora.
 * Runs across 5 viewports: 360px, 390px, 768px, 1024px, 1440px.
 *
 * Checks:
 * 1. Horizontal scroll and elements sticking out (FAIL)
 * 2. Buttons or links with icons stacked vertically above or below labels (FAIL)
 * 3. Text overflowing or wider than button boundaries (FAIL)
 * 4. Tap targets < 40px on phone viewports (WARNING)
 * 5. Full-page screenshot captures in qa-report/screens/
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');

// Parse CLI flags
const args = process.argv.slice(2);
function getArg(name, defaultValue) {
  const index = args.indexOf(`--${name}`);
  if (index !== -1 && index + 1 < args.length) {
    return args[index + 1];
  }
  const prefix = `--${name}=`;
  const match = args.find((a) => a.startsWith(prefix));
  if (match) {
    return match.slice(prefix.length);
  }
  return defaultValue;
}

const baseUrl = getArg('base', 'http://localhost:5173');
const routesArg = getArg(
  'routes',
  '/,/shop,/cart,/checkout,/track-order,/about,/contact,/login,/signup,/category/baby-care,/account,/account/orders,/account/reviews'
);
const storageStateArg = getArg('storage-state', null);
const outDirArg = getArg('out-dir', 'qa-report');

const outDir = path.resolve(projectRoot, outDirArg);
const screensDir = path.join(outDir, 'screens');

// Ensure output directories exist
fs.mkdirSync(screensDir, { recursive: true });

const routes = routesArg.split(',').map((r) => r.trim()).filter(Boolean);
const VIEWPORTS = [
  { name: 'phone-xs', width: 360, height: 740, isPhone: true },
  { name: 'phone-standard', width: 390, height: 844, isPhone: true },
  { name: 'tablet', width: 768, height: 1024, isPhone: false },
  { name: 'laptop', width: 1024, height: 768, isPhone: false },
  { name: 'desktop', width: 1440, height: 900, isPhone: false },
];

async function runResponsiveCheck() {
  console.log('====================================================');
  console.log('Nestora Automated Responsive & Button Layout QA');
  console.log(`Base URL: ${baseUrl}`);
  console.log(`Routes (${routes.length}): ${routes.join(', ')}`);
  console.log(`Viewports: ${VIEWPORTS.map((v) => `${v.width}px`).join(', ')}`);
  console.log('====================================================\n');

  let playwright;
  try {
    playwright = await import('playwright');
  } catch (err) {
    console.error('ERROR: Playwright is not installed. Run `npm i -D playwright && npx playwright install chromium` first.');
    process.exit(1);
  }

  let browser;
  try {
    browser = await playwright.chromium.launch({
      headless: true,
      channel: 'chrome',
    });
  } catch (errChrome) {
    try {
      browser = await playwright.chromium.launch({
        headless: true,
        channel: 'msedge',
      });
    } catch (errEdge) {
      browser = await playwright.chromium.launch({
        headless: true,
      });
    }
  }

  const allResults = [];
  let totalFails = 0;
  let totalWarnings = 0;

  for (const route of routes) {
    console.log(`\nTesting Route: ${route}`);
    const sanitizedRoute = route === '/' ? 'home' : route.replace(/[^a-zA-Z0-9_-]/g, '_');

    for (const vp of VIEWPORTS) {
      process.stdout.write(`  [${vp.width}px - ${vp.name}] `);

      const contextOptions = {
        viewport: { width: vp.width, height: vp.height },
        deviceScaleFactor: 1,
      };

      if (storageStateArg && fs.existsSync(storageStateArg)) {
        contextOptions.storageState = storageStateArg;
      }

      const context = await browser.newContext(contextOptions);
      const page = await context.newPage();

      const routeResult = {
        route,
        viewportWidth: vp.width,
        viewportName: vp.name,
        screenshotFile: `screens/${sanitizedRoute}_${vp.width}.png`,
        fails: [],
        warnings: [],
      };

      try {
        const fullUrl = `${baseUrl}${route}`;
        await page.goto(fullUrl, { waitUntil: 'networkidle', timeout: 15000 }).catch(() => {
          // If networkidle times out (e.g. ongoing polling), load state is fine
          return page.waitForLoadState('domcontentloaded');
        });

        // Small grace period for animations / font rendering
        await page.waitForTimeout(300);

        // Take Full Page Screenshot
        const screenshotPath = path.join(screensDir, `${sanitizedRoute}_${vp.width}.png`);
        await page.screenshot({ path: screenshotPath, fullPage: true });

        // Run In-Browser DOM & Geometry Audits
        const audit = await page.evaluate(({ isPhone, vpWidth }) => {
          const fails = [];
          const warnings = [];

          // 1. Horizontal Scroll Check
          const docEl = document.documentElement;
          const body = document.body;
          const scrollWidth = Math.max(docEl.scrollWidth, body.scrollWidth);
          const clientWidth = docEl.clientWidth || window.innerWidth;

          if (scrollWidth > clientWidth + 2) {
            // Find elements that stick out
            const stickingOut = [];
            const allElements = document.querySelectorAll('*');
            for (const el of allElements) {
              const rect = el.getBoundingClientRect();
              if (rect.right > clientWidth + 4 && rect.width > 0) {
                const tag = el.tagName.toLowerCase();
                const cls = (el.className && typeof el.className === 'string') ? el.className.split(' ').slice(0, 3).join('.') : '';
                const id = el.id ? `#${el.id}` : '';
                stickingOut.push(`${tag}${id}${cls ? `.${cls}` : ''} (right: ${Math.round(rect.right)}px vs ${clientWidth}px)`);
                if (stickingOut.length >= 4) break;
              }
            }

            fails.push({
              type: 'horizontal_scroll',
              message: `Horizontal page overflow detected: scrollWidth (${scrollWidth}px) > clientWidth (${clientWidth}px). Sticking elements: ${stickingOut.join(', ') || 'unknown'}`,
            });
          }

          // 2. Button and Link Icon Alignment Check
          // Tailwind preflight svg { display: block } causes icons to stack if container is not flex items-center
          const interactiveCandidates = document.querySelectorAll(
            'button, a, [role="button"], .btn'
          );

          interactiveCandidates.forEach((btn) => {
            // Check if visible
            const btnRect = btn.getBoundingClientRect();
            if (btnRect.width === 0 || btnRect.height === 0 || window.getComputedStyle(btn).display === 'none') {
              return;
            }

            // Exclude small icon-only controls (cart close, mobile drawer close, etc.)
            const textContent = (btn.innerText || btn.textContent || '').trim();
            const svgs = Array.from(btn.querySelectorAll('svg'));

            // Check if button has BOTH an svg icon and visible label text
            if (svgs.length > 0 && textContent.length > 0) {
              svgs.forEach((svg) => {
                const svgRect = svg.getBoundingClientRect();
                if (svgRect.width === 0 || svgRect.height === 0) return;

                // Find the text node or element containing the text
                // Check if the icon is stacked vertically (above or below) instead of side-by-side
                // In horizontal alignment, vertical centers should be close and horizontal bounds should not overlap completely
                const isVerticallyStacked =
                  svgRect.bottom <= btnRect.top + btnRect.height * 0.45 &&
                  btnRect.height > svgRect.height * 1.8;

                // Compare SVG center Y vs Button Text center Y
                // Find all child elements with direct text
                const textElements = Array.from(btn.querySelectorAll('span, p, div, label')).filter(
                  (el) => el.children.length === 0 && (el.innerText || el.textContent || '').trim().length > 0
                );

                for (const textEl of textElements) {
                  const tRect = textEl.getBoundingClientRect();
                  if (tRect.width === 0 || tRect.height === 0) continue;

                  // If SVG is completely above the text element (bottom of SVG is above top of text)
                  // or SVG is completely below the text element
                  if (svgRect.bottom <= tRect.top + 2) {
                    fails.push({
                      type: 'button_icon_stacked_above',
                      message: `Button "${textContent.slice(0, 30)}" has its icon stacked ABOVE the text (icon bottom: ${Math.round(svgRect.bottom)}px <= text top: ${Math.round(tRect.top)}px)`,
                    });
                    break;
                  } else if (tRect.bottom <= svgRect.top + 2) {
                    fails.push({
                      type: 'button_icon_stacked_below',
                      message: `Button "${textContent.slice(0, 30)}" has its icon stacked BELOW the text (text bottom: ${Math.round(tRect.bottom)}px <= icon top: ${Math.round(svgRect.top)}px)`,
                    });
                    break;
                  }
                }
              });
            }

            // 3. Text Overflowing Button Boundaries
            const style = window.getComputedStyle(btn);
            if (style.overflow !== 'visible') {
              if (btn.scrollWidth > btn.clientWidth + 4) {
                fails.push({
                  type: 'text_overflows_button',
                  message: `Button "${textContent.slice(0, 30)}" has text wider than button boundary (scrollWidth: ${btn.scrollWidth}px > clientWidth: ${btn.clientWidth}px)`,
                });
              }
            }

            // 4. Tap Target Check on Phone
            if (isPhone) {
              const minDimension = Math.min(btnRect.width, btnRect.height);
              // Allow inline text links inside paragraphs to not trigger warnings
              const isInlineTextLink = btn.tagName.toLowerCase() === 'a' && style.display === 'inline';
              if (!isInlineTextLink && minDimension < 40 && minDimension > 0) {
                // Ignore hidden or small decoration buttons
                if (btnRect.width > 12 && btnRect.height > 12) {
                  warnings.push({
                    type: 'small_tap_target',
                    message: `Element "${textContent.slice(0, 25) || btn.tagName}" has tap target ${Math.round(btnRect.width)}x${Math.round(btnRect.height)}px (< 40px)`,
                  });
                }
              }
            }
          });

          return { fails, warnings };
        }, { isPhone: vp.isPhone, vpWidth: vp.width });

        routeResult.fails = audit.fails;
        routeResult.warnings = audit.warnings;

        if (audit.fails.length > 0) {
          process.stdout.write(`❌ FAIL (${audit.fails.length} issues)\n`);
          audit.fails.forEach((f) => console.log(`      ↳ [FAIL] ${f.message}`));
          totalFails += audit.fails.length;
        } else if (audit.warnings.length > 0) {
          process.stdout.write(`⚠️  PASS with ${audit.warnings.length} warnings\n`);
          totalWarnings += audit.warnings.length;
        } else {
          process.stdout.write(`✅ PASS\n`);
        }
      } catch (err) {
        process.stdout.write(`❌ ERROR: ${err.message}\n`);
        routeResult.fails.push({
          type: 'runtime_error',
          message: `Page load error: ${err.message}`,
        });
        totalFails += 1;
      } finally {
        await context.close();
      }

      allResults.push(routeResult);
    }
  }

  await browser.close();

  // Save report.json
  const reportJsonPath = path.join(outDir, 'report.json');
  fs.writeFileSync(reportJsonPath, JSON.stringify(allResults, null, 2), 'utf8');

  // Generate Markdown report
  let md = '# Nestora Responsive & Button Layout QA Report\n\n';
  md += `Generated at: ${new Date().toISOString()}\n`;
  md += `Base URL: ${baseUrl}\n\n`;
  md += `## Summary\n\n`;
  md += `- **Total Checks Run**: ${allResults.length}\n`;
  md += `- **Total FAILs**: **${totalFails}**\n`;
  md += `- **Total Warnings**: ${totalWarnings}\n\n`;

  md += `## Results by Route and Viewport\n\n`;
  md += `| Route | Viewport | Status | Details | Screenshot |\n`;
  md += `|---|:---:|:---:|---|:---:|\n`;

  for (const r of allResults) {
    const status = r.fails.length > 0 ? '❌ FAIL' : r.warnings.length > 0 ? '⚠️ WARN' : '✅ PASS';
    const detailList = [
      ...r.fails.map((f) => `**[FAIL]** ${f.message}`),
      ...r.warnings.map((w) => `*[WARN]* ${w.message}`),
    ];
    const details = detailList.length > 0 ? detailList.join('<br>') : 'All checks passed cleanly';
    md += `| \`${r.route}\` | ${r.viewportWidth}px (${r.viewportName}) | ${status} | ${details} | [View](${r.screenshotFile}) |\n`;
  }

  const reportMdPath = path.join(outDir, 'report.md');
  fs.writeFileSync(reportMdPath, md, 'utf8');

  console.log('\n====================================================');
  console.log(`QA Report saved to ${reportMdPath}`);
  console.log(`Total FAIL: ${totalFails} | Total Warnings: ${totalWarnings}`);
  console.log('====================================================\n');

  if (totalFails > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

runResponsiveCheck().catch((err) => {
  console.error('Fatal responsive check error:', err);
  process.exit(1);
});
