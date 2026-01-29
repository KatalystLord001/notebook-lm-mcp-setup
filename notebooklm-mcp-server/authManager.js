/**
 * Authentication Manager Module
 * Handles credential loading, saving, and validation for NotebookLM authentication
 */

import fs from 'fs/promises';
import path from 'path';

export class AuthenticationManager {
  constructor(credentialsPath = './credentials.json') {
    this.credentialsPath = credentialsPath;
    this.credentials = null;
  }

  /**
   * Get credentials with priority: cached → file → environment
   * @returns {Promise<Object>} Authentication credentials
   */
  async getCredentials() {
    // Return cached credentials if available
    if (this.credentials) {
      return this.credentials;
    }

    // Try loading from file
    try {
      const loaded = await this.loadFromFile();
      if (loaded) {
        return this.credentials;
      }
    } catch (error) {
      console.error('[AuthManager] Failed to load from file:', error.message);
    }

    // Try loading from environment
    try {
      const loaded = await this.loadFromEnvironment();
      if (loaded) {
        return this.credentials;
      }
    } catch (error) {
      console.error('[AuthManager] Failed to load from environment:', error.message);
    }

    throw new Error(
      'No authentication credentials found. Please set GOOGLE_EMAIL and GOOGLE_PASSWORD ' +
      'or NOTEBOOKLM_AUTH_TOKEN and NOTEBOOKLM_COOKIES in environment variables.'
    );
  }

  /**
   * Load credentials from file
   * @returns {Promise<boolean>} True if credentials were loaded successfully
   */
  async loadFromFile() {
    try {
      const fileContent = await fs.readFile(this.credentialsPath, 'utf-8');
      const credentials = JSON.parse(fileContent);
      
      if (this.validateCredentials(credentials)) {
        this.credentials = credentials;
        console.log('[AuthManager] Loaded credentials from file');
        return true;
      }
    } catch (error) {
      if (error.code !== 'ENOENT') {
        console.error('[AuthManager] Error reading credentials file:', error.message);
      }
    }
    return false;
  }

  /**
   * Load credentials from environment variables
   * @returns {Promise<boolean>} True if credentials were loaded successfully
   */
  async loadFromEnvironment() {
    const credentials = {};

    // Check for auto-login credentials
    if (process.env.GOOGLE_EMAIL && process.env.GOOGLE_PASSWORD) {
      credentials.auth = {
        email: process.env.GOOGLE_EMAIL,
        password: process.env.GOOGLE_PASSWORD,
      };
    }
    // Check for manual credentials
    else if (process.env.NOTEBOOKLM_AUTH_TOKEN && process.env.NOTEBOOKLM_COOKIES) {
      credentials.authToken = process.env.NOTEBOOKLM_AUTH_TOKEN;
      credentials.cookies = process.env.NOTEBOOKLM_COOKIES;
    }
    else {
      return false;
    }

    if (this.validateCredentials(credentials)) {
      this.credentials = credentials;
      console.log('[AuthManager] Loaded credentials from environment');
      return true;
    }

    return false;
  }

  /**
   * Save credentials to file for reuse
   * @param {Object} credentials - Credentials to save
   * @returns {Promise<void>}
   */
  async saveCredentials(credentials) {
    try {
      // Ensure directory exists
      const dir = path.dirname(this.credentialsPath);
      await fs.mkdir(dir, { recursive: true });

      // Save credentials
      await fs.writeFile(
        this.credentialsPath,
        JSON.stringify(credentials, null, 2),
        'utf-8'
      );

      this.credentials = credentials;
      console.log('[AuthManager] Saved credentials to file');
    } catch (error) {
      console.error('[AuthManager] Failed to save credentials:', error.message);
      throw error;
    }
  }

  /**
   * Validate credential format
   * @param {Object} credentials - Credentials to validate
   * @returns {boolean} True if credentials are valid
   */
  validateCredentials(credentials) {
    if (!credentials || typeof credentials !== 'object') {
      return false;
    }

    // Validate auto-login format
    if (credentials.auth) {
      return (
        typeof credentials.auth.email === 'string' &&
        credentials.auth.email.length > 0 &&
        typeof credentials.auth.password === 'string' &&
        credentials.auth.password.length > 0
      );
    }

    // Validate manual token format
    if (credentials.authToken && credentials.cookies) {
      return (
        typeof credentials.authToken === 'string' &&
        credentials.authToken.length > 0 &&
        typeof credentials.cookies === 'string' &&
        credentials.cookies.length > 0
      );
    }

    // Validate saved tokens format
    if (credentials.savedTokens) {
      return (
        typeof credentials.savedTokens.accessToken === 'string' &&
        credentials.savedTokens.accessToken.length > 0
      );
    }

    return false;
  }
}
