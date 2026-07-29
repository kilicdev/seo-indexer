/**
 * @module seo-indexer
 * @description Main entry point for the SEO Indexer CLI application.
 * Orchestrates sitemap crawling, URL filtering, and multi-engine indexing.
 *
 * @author kilicdev
 * @license MIT
 */

import inquirer from 'inquirer';
import pLimit from 'p-limit';
import cliProgress from 'cli-progress';
import chalk from 'chalk';

import db from './core/db.js';
import crawler from './core/crawler.js';
import googleEngine from './engines/google.js';
import pingEngine from './engines/pings.js';
import logger from './utils/logger.js';

async function main() {
  console.log(chalk.magenta.bold(`
   ╔══════════════════════════════════════════════╗
   ║           SEO INDEXER by kilicdev            ║
   ║        Multi-Engine Indexing Tool v1         ║
   ╚══════════════════════════════════════════════╝
  `));

  const answers = await inquirer.prompt([
    {
      type: 'input',
      name: 'sitemapUrl',
      message: 'Enter your sitemap URL:',
      validate: (input) => input.startsWith('http') ? true : 'Please enter a valid URL.'
    },
    {
      type: 'number',
      name: 'concurrency',
      message: 'Concurrent request limit:',
      default: 5
    }
  ]);

  const { sitemapUrl, concurrency } = answers;
  const limit = pLimit(concurrency);

  // Phase 1 — Crawl sitemap and extract URLs
  const crawlSpinner = logger.spinner('Crawling sitemap and extracting URLs...').start();
  let allUrls = [];
  try {
    allUrls = await crawler.crawl(sitemapUrl);
    crawlSpinner.succeed(`Found ${chalk.bold(allUrls.length)} URLs.`);
  } catch (err) {
    crawlSpinner.fail(`Crawl error: ${err.message}`);
    process.exit(1);
  }

  // Phase 2 — Filter previously indexed URLs
  const filterSpinner = logger.spinner('Checking database for previously indexed URLs...').start();
  const tasks = [];
  for (const url of allUrls) {
    const isIndexed = await db.isIndexed(url, 'google');
    if (!isIndexed) {
      tasks.push(url);
    }
  }
  filterSpinner.succeed(`${chalk.bold(tasks.length)} new URLs to index. (${allUrls.length - tasks.length} skipped)`);

  if (tasks.length === 0) {
    logger.success('All URLs are up to date. Nothing to do.');
    return;
  }

  // Phase 3 — Google Indexing API submission
  logger.step('GOOGLE INDEXING API');
  const progressBar = new cliProgress.SingleBar({
    format: 'Progress |' + chalk.cyan('{bar}') + '| {percentage}% || {value}/{total} URLs || {url}',
    barCompleteChar: '\u2588',
    barIncompleteChar: '\u2591',
    hideCursor: true
  });

  progressBar.start(tasks.length, 0, { url: 'Starting...' });

  const googleTasks = tasks.map((url) =>
    limit(async () => {
      const result = await googleEngine.index(url);
      if (result.success) {
        await db.recordResult(url, 'google', 'success');
      } else {
        await db.recordResult(url, 'google', `error: ${result.error}`);
      }
      progressBar.increment(1, { url });
    })
  );

  await Promise.all(googleTasks);
  progressBar.stop();
  logger.success('Google Indexing complete.');

  // Phase 4 — Legacy ping endpoints (Bing & Yandex)
  logger.step('BING & YANDEX SITEMAP PING');
  const pingSpinner = logger.spinner('Sending sitemap pings...').start();
  try {
    await Promise.all([
      pingEngine.pingBing(sitemapUrl),
      pingEngine.pingYandex(sitemapUrl)
    ]);
    pingSpinner.succeed('Bing and Yandex pings sent successfully.');
  } catch (err) {
    pingSpinner.warn('Some pings failed.');
  }

  // Phase 5 — Summary report
  logger.step('SUMMARY REPORT');
  const stats = db.getStats();
  console.table(stats);

  logger.success('All operations completed. Database updated.');
}

main().catch((err) => {
  logger.error(`Fatal error: ${err.message}`);
  process.exit(1);
});
