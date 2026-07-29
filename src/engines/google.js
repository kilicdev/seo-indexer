/**
 * @module engines/google
 * @description Google Indexing API engine. Authenticates via service account
 * and submits URL_UPDATED notifications to the Google Indexing API v3.
 *
 * @author kilicdev
 * @license MIT
 */

import { google } from 'googleapis';
import fs from 'fs';
import path from 'path';

export class GoogleEngine {
  constructor() {
    this.name = 'google';
    this.keyPath = path.join(process.cwd(), 'service_account.json');
    this.client = null;
    this.indexing = null;
  }

  /**
   * Initialize the Google API client using the service account credentials.
   *
   * @throws {Error} If service_account.json is not found.
   */
  async init() {
    if (!fs.existsSync(this.keyPath)) {
      throw new Error('service_account.json not found. See README for setup instructions.');
    }

    const key = JSON.parse(fs.readFileSync(this.keyPath, 'utf8'));
    this.client = new google.auth.JWT(
      key.client_email,
      null,
      key.private_key,
      ['https://www.googleapis.com/auth/indexing'],
      null
    );

    await this.client.authorize();
    this.indexing = google.indexing({ version: 'v3', auth: this.client });
  }

  /**
   * Submit a URL to the Google Indexing API.
   *
   * @param {string} url - The URL to submit.
   * @returns {Promise<{success: boolean, error?: string}>} Result object.
   */
  async index(url) {
    if (!this.indexing) await this.init();

    try {
      await this.indexing.urlNotifications.publish({
        requestBody: { url, type: 'URL_UPDATED' }
      });
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
}

export default new GoogleEngine();
