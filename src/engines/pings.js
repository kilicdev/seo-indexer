/**
 * @module engines/pings
 * @description Legacy sitemap ping engine for Bing and Yandex.
 * Sends HTTP GET requests to notify search engines of sitemap updates.
 *
 * @author kilicdev
 * @license MIT
 */

import axios from 'axios';

export class PingEngine {
  constructor() {
    this.name = 'pings';
  }

  /**
   * Ping Bing with the sitemap URL.
   *
   * @param {string} sitemapUrl - The sitemap URL to submit.
   * @returns {Promise<{success: boolean, error?: string}>} Result object.
   */
  async pingBing(sitemapUrl) {
    try {
      await axios.get(`https://www.bing.com/ping?sitemap=${encodeURIComponent(sitemapUrl)}`);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  /**
   * Ping Yandex with the sitemap URL.
   *
   * @param {string} sitemapUrl - The sitemap URL to submit.
   * @returns {Promise<{success: boolean, error?: string}>} Result object.
   */
  async pingYandex(sitemapUrl) {
    try {
      await axios.get(`https://webmaster.yandex.com/ping?sitemap=${encodeURIComponent(sitemapUrl)}`);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
}

export default new PingEngine();
