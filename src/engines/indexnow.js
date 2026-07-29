/**
 * @module engines/indexnow
 * @description IndexNow protocol engine. Supports bulk URL submission to
 * Bing, Yandex, Seznam, Naver, and other participating search engines.
 *
 * @author kilicdev
 * @license MIT
 */

import axios from 'axios';

export class IndexNowEngine {
  constructor() {
    this.name = 'indexnow';
    this.endpoints = [
      'https://api.indexnow.org/indexnow',
      'https://www.bing.com/indexnow',
      'https://yandex.com/indexnow'
    ];
  }

  /**
   * Submit a URL via the IndexNow protocol.
   *
   * @param {string} url - The URL to submit.
   * @param {string} host - The hostname of the site.
   * @param {string} key - The IndexNow API key.
   * @param {string} keyLocation - URL where the key file is hosted.
   * @returns {Promise<{success: boolean, error?: string}>} Result object.
   */
  async index(url, host, key, keyLocation) {
    if (!key) return { success: false, error: 'IndexNow key not provided' };

    const payload = {
      host,
      key,
      keyLocation,
      urlList: [url]
    };

    try {
      await axios.post(this.endpoints[0], payload);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
}

export default new IndexNowEngine();
