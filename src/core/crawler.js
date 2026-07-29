/**
 * @module core/crawler
 * @description Recursive sitemap crawler that extracts all URLs from
 * standard sitemaps and sitemap index files.
 *
 * @author kilicdev
 * @license MIT
 */

import axios from 'axios';
import { XMLParser } from 'fast-xml-parser';

const parser = new XMLParser();

export class SitemapCrawler {
  constructor() {
    this.urls = new Set();
    this.processedSitemaps = new Set();
  }

  /**
   * Recursively crawl sitemaps to extract all <loc> URLs.
   * Supports both sitemap index files and standard URL sets.
   *
   * @param {string} sitemapUrl - The sitemap URL to crawl.
   * @returns {Promise<string[]>} Array of discovered URLs.
   */
  async crawl(sitemapUrl) {
    if (this.processedSitemaps.has(sitemapUrl)) return;
    this.processedSitemaps.add(sitemapUrl);

    try {
      const response = await axios.get(sitemapUrl, { timeout: 15000 });
      const jsonObj = parser.parse(response.data);

      // Handle Sitemap Index
      if (jsonObj.sitemapindex && jsonObj.sitemapindex.sitemap) {
        const sitemaps = Array.isArray(jsonObj.sitemapindex.sitemap)
          ? jsonObj.sitemapindex.sitemap
          : [jsonObj.sitemapindex.sitemap];

        for (const s of sitemaps) {
          if (s.loc) await this.crawl(s.loc);
        }
      }

      // Handle URL Set
      if (jsonObj.urlset && jsonObj.urlset.url) {
        const urlEntries = Array.isArray(jsonObj.urlset.url)
          ? jsonObj.urlset.url
          : [jsonObj.urlset.url];

        for (const entry of urlEntries) {
          if (entry.loc) {
            this.urls.add(entry.loc.trim());
          }
        }
      }
    } catch (error) {
      throw new Error(`Failed to crawl ${sitemapUrl}: ${error.message}`);
    }

    return Array.from(this.urls);
  }
}

export default new SitemapCrawler();
