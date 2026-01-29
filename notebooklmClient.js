/**
 * NotebookLM Client Wrapper
 * Wraps the notebooklm-kit SDK and provides methods for all MCP tools
 */

import { NotebookLMClient } from 'notebooklm-kit';

export class NotebookLMClientWrapper {
  constructor(authManager) {
    this.authManager = authManager;
    this.client = null;
    this.initialized = false;
  }

  /**
   * Initialize the NotebookLM client (lazy initialization)
   * @returns {Promise<void>}
   */
  async initialize() {
    if (this.initialized) {
      return;
    }

    const credentials = await this.authManager.getCredentials();
    this.client = new NotebookLMClient(credentials);
    await this.client.connect();
    this.initialized = true;
    console.log('[NotebookLMClient] Initialized and connected');
  }

  /**
   * Ensure client is initialized before operations
   * @returns {Promise<void>}
   */
  async ensureInitialized() {
    if (!this.initialized) {
      await this.initialize();
    }
  }

  // ============================================
  // NOTEBOOK OPERATIONS
  // ============================================

  /**
   * List all notebooks with pagination
   * @param {number} limit - Maximum number of notebooks to return
   * @param {number} offset - Number of notebooks to skip
   * @returns {Promise<Array>} List of notebooks
   */
  async listNotebooks(limit = 100, offset = 0) {
    await this.ensureInitialized();
    const notebooks = await this.client.notebooks.list();
    return notebooks.slice(offset, offset + limit);
  }

  /**
   * Create a new notebook
   * @param {string} title - Notebook title
   * @param {string} emoji - Notebook emoji
   * @returns {Promise<Object>} Created notebook
   */
  async createNotebook(title, emoji = '📚') {
    await this.ensureInitialized();
    return await this.client.notebooks.create({ title, emoji });
  }

  /**
   * Get notebook details
   * @param {string} notebookId - Notebook ID
   * @returns {Promise<Object>} Notebook details
   */
  async getNotebook(notebookId) {
    await this.ensureInitialized();
    return await this.client.notebooks.get(notebookId);
  }

  /**
   * Update notebook
   * @param {string} notebookId - Notebook ID
   * @param {Object} updates - Updates to apply (title, emoji)
   * @returns {Promise<Object>} Updated notebook
   */
  async updateNotebook(notebookId, updates) {
    await this.ensureInitialized();
    return await this.client.notebooks.update(notebookId, updates);
  }

  /**
   * Delete notebook
   * @param {string} notebookId - Notebook ID
   * @returns {Promise<void>}
   */
  async deleteNotebook(notebookId) {
    await this.ensureInitialized();
    return await this.client.notebooks.delete(notebookId);
  }

  /**
   * Share notebook
   * @param {string} notebookId - Notebook ID
   * @param {Object} options - Sharing options
   * @returns {Promise<Object>} Sharing result
   */
  async shareNotebook(notebookId, options) {
    await this.ensureInitialized();
    return await this.client.notebooks.share(notebookId, options);
  }

  // ============================================
  // SOURCE OPERATIONS
  // ============================================

  /**
   * Add URL source
   * @param {string} notebookId - Notebook ID
   * @param {string} url - URL to add
   * @param {string} title - Optional title
   * @returns {Promise<string>} Source ID
   */
  async addUrlSource(notebookId, url, title) {
    await this.ensureInitialized();
    return await this.client.sources.add.url(notebookId, { url, title });
  }

  /**
   * Add text source
   * @param {string} notebookId - Notebook ID
   * @param {string} text - Text content
   * @param {string} title - Source title
   * @returns {Promise<string|Object>} Source ID or chunking result
   */
  async addTextSource(notebookId, text, title) {
    await this.ensureInitialized();
    return await this.client.sources.add.text(notebookId, { content: text, title });
  }

  /**
   * Add file source
   * @param {string} notebookId - Notebook ID
   * @param {string} filePath - Path to file
   * @returns {Promise<string|Object>} Source ID or chunking result
   */
  async addFileSource(notebookId, filePath) {
    await this.ensureInitialized();
    return await this.client.sources.add.file(notebookId, { filePath });
  }

  /**
   * Add YouTube source
   * @param {string} notebookId - Notebook ID
   * @param {string} videoUrl - YouTube video URL or ID
   * @param {string} title - Optional title
   * @returns {Promise<string>} Source ID
   */
  async addYoutubeSource(notebookId, videoUrl, title) {
    await this.ensureInitialized();
    return await this.client.sources.add.youtube(notebookId, { urlOrId: videoUrl, title });
  }

  /**
   * Add Google Drive source
   * @param {string} notebookId - Notebook ID
   * @param {string} fileId - Google Drive file ID
   * @param {string} title - Optional title
   * @returns {Promise<string>} Source ID
   */
  async addGoogleDriveSource(notebookId, fileId, title) {
    await this.ensureInitialized();
    return await this.client.sources.add.drive(notebookId, { fileId, title });
  }

  /**
   * Batch add sources
   * @param {string} notebookId - Notebook ID
   * @param {Array} sources - Array of sources to add
   * @returns {Promise<Array>} Array of source IDs
   */
  async batchAddSources(notebookId, sources) {
    await this.ensureInitialized();
    return await this.client.sources.add.batch(notebookId, { sources });
  }

  /**
   * Web search and add sources
   * @param {string} notebookId - Notebook ID
   * @param {string} query - Search query
   * @param {Object} options - Search options
   * @returns {Promise<Object>} Search results
   */
  async webSearchAndAdd(notebookId, query, options = {}) {
    await this.ensureInitialized();
    return await this.client.sources.add.web.searchAndWait(notebookId, { query, ...options });
  }

  /**
   * List sources in notebook
   * @param {string} notebookId - Notebook ID
   * @returns {Promise<Array>} List of sources
   */
  async listSources(notebookId) {
    await this.ensureInitialized();
    return await this.client.sources.list(notebookId);
  }

  /**
   * Get source details
   * @param {string} notebookId - Notebook ID
   * @param {string} sourceId - Source ID
   * @returns {Promise<Object>} Source details
   */
  async getSource(notebookId, sourceId) {
    await this.ensureInitialized();
    return await this.client.sources.get(notebookId, sourceId);
  }

  /**
   * Update source
   * @param {string} notebookId - Notebook ID
   * @param {string} sourceId - Source ID
   * @param {Object} updates - Updates to apply
   * @returns {Promise<void>}
   */
  async updateSource(notebookId, sourceId, updates) {
    await this.ensureInitialized();
    return await this.client.sources.update(notebookId, sourceId, updates);
  }

  /**
   * Delete source
   * @param {string} notebookId - Notebook ID
   * @param {string} sourceId - Source ID
   * @returns {Promise<void>}
   */
  async deleteSource(notebookId, sourceId) {
    await this.ensureInitialized();
    return await this.client.sources.delete(notebookId, sourceId);
  }

  /**
   * Check source processing status
   * @param {string} notebookId - Notebook ID
   * @returns {Promise<Object>} Processing status
   */
  async checkSourceStatus(notebookId) {
    await this.ensureInitialized();
    return await this.client.sources.status(notebookId);
  }

  // ============================================
  // ARTIFACT OPERATIONS
  // ============================================

  /**
   * Create quiz
   * @param {string} notebookId - Notebook ID
   * @param {Object} options - Quiz options
   * @returns {Promise<Object>} Created quiz
   */
  async createQuiz(notebookId, options = {}) {
    await this.ensureInitialized();
    return await this.client.artifacts.quiz.create(notebookId, options);
  }

  /**
   * Create flashcards
   * @param {string} notebookId - Notebook ID
   * @param {Object} options - Flashcard options
   * @returns {Promise<Object>} Created flashcards
   */
  async createFlashcards(notebookId, options = {}) {
    await this.ensureInitialized();
    return await this.client.artifacts.flashcard.create(notebookId, options);
  }

  /**
   * Create report
   * @param {string} notebookId - Notebook ID
   * @returns {Promise<Object>} Created report
   */
  async createReport(notebookId) {
    await this.ensureInitialized();
    return await this.client.artifacts.report.create(notebookId);
  }

  /**
   * Create mind map
   * @param {string} notebookId - Notebook ID
   * @returns {Promise<Object>} Created mind map
   */
  async createMindMap(notebookId) {
    await this.ensureInitialized();
    return await this.client.artifacts.mindmap.create(notebookId);
  }

  /**
   * Create infographic
   * @param {string} notebookId - Notebook ID
   * @param {Object} options - Infographic options
   * @returns {Promise<Object>} Created infographic
   */
  async createInfographic(notebookId, options = {}) {
    await this.ensureInitialized();
    return await this.client.artifacts.infographic.create(notebookId, options);
  }

  /**
   * Create slide deck
   * @param {string} notebookId - Notebook ID
   * @param {Object} options - Slide deck options
   * @returns {Promise<Object>} Created slide deck
   */
  async createSlideDeck(notebookId, options = {}) {
    await this.ensureInitialized();
    return await this.client.artifacts.slide.create(notebookId, options);
  }

  /**
   * Create audio overview
   * @param {string} notebookId - Notebook ID
   * @param {Object} options - Audio options
   * @returns {Promise<Object>} Created audio
   */
  async createAudio(notebookId, options = {}) {
    await this.ensureInitialized();
    return await this.client.artifacts.audio.create(notebookId, options);
  }

  /**
   * Create video
   * @param {string} notebookId - Notebook ID
   * @param {Object} options - Video options
   * @returns {Promise<Object>} Created video
   */
  async createVideo(notebookId, options = {}) {
    await this.ensureInitialized();
    return await this.client.artifacts.video.create(notebookId, options);
  }

  /**
   * List artifacts
   * @param {string} notebookId - Notebook ID
   * @param {Object} filters - Optional filters
   * @returns {Promise<Array>} List of artifacts
   */
  async listArtifacts(notebookId, filters = {}) {
    await this.ensureInitialized();
    return await this.client.artifacts.list(notebookId, filters);
  }

  /**
   * Get artifact details
   * @param {string} notebookId - Notebook ID
   * @param {string} artifactId - Artifact ID
   * @returns {Promise<Object>} Artifact details
   */
  async getArtifact(notebookId, artifactId) {
    await this.ensureInitialized();
    return await this.client.artifacts.get(artifactId, notebookId);
  }

  /**
   * Download artifact
   * @param {string} notebookId - Notebook ID
   * @param {string} artifactId - Artifact ID
   * @param {string} outputPath - Output path
   * @returns {Promise<Object>} Download result
   */
  async downloadArtifact(notebookId, artifactId, outputPath = './downloads') {
    await this.ensureInitialized();
    return await this.client.artifacts.download(artifactId, outputPath, notebookId);
  }

  /**
   * Rename artifact
   * @param {string} notebookId - Notebook ID
   * @param {string} artifactId - Artifact ID
   * @param {string} newName - New name
   * @returns {Promise<Object>} Updated artifact
   */
  async renameArtifact(notebookId, artifactId, newName) {
    await this.ensureInitialized();
    return await this.client.artifacts.rename(artifactId, newName);
  }

  /**
   * Delete artifact
   * @param {string} notebookId - Notebook ID
   * @param {string} artifactId - Artifact ID
   * @returns {Promise<void>}
   */
  async deleteArtifact(notebookId, artifactId) {
    await this.ensureInitialized();
    return await this.client.artifacts.delete(artifactId, notebookId);
  }

  /**
   * Share artifact
   * @param {string} notebookId - Notebook ID
   * @param {Object} options - Sharing options
   * @returns {Promise<Object>} Sharing result
   */
  async shareArtifact(notebookId, options) {
    await this.ensureInitialized();
    return await this.client.artifacts.share(notebookId, options);
  }

  // ============================================
  // CHAT OPERATIONS
  // ============================================

  /**
   * Chat with notebook (non-streaming)
   * @param {string} notebookId - Notebook ID
   * @param {string} message - Chat message
   * @param {Array} conversationHistory - Previous messages
   * @returns {Promise<Object>} Chat response
   */
  async chat(notebookId, message, conversationHistory = []) {
    await this.ensureInitialized();
    return await this.client.generation.chat(notebookId, message, { conversationHistory });
  }

  /**
   * Chat with notebook (streaming)
   * @param {string} notebookId - Notebook ID
   * @param {string} message - Chat message
   * @param {Array} conversationHistory - Previous messages
   * @returns {Promise<AsyncGenerator>} Stream of chat chunks
   */
  async chatStream(notebookId, message, conversationHistory = []) {
    await this.ensureInitialized();
    return await this.client.generation.chatStream(notebookId, message, { conversationHistory });
  }

  /**
   * Set chat configuration
   * @param {string} notebookId - Notebook ID
   * @param {Object} config - Chat configuration
   * @returns {Promise<Object>} Configuration result
   */
  async setChatConfig(notebookId, config) {
    await this.ensureInitialized();
    return await this.client.generation.setChatConfig(notebookId, config);
  }

  // ============================================
  // NOTE OPERATIONS
  // ============================================

  /**
   * Create note
   * @param {string} notebookId - Notebook ID
   * @param {string} content - Note content
   * @returns {Promise<Object>} Created note
   */
  async createNote(notebookId, content) {
    await this.ensureInitialized();
    return await this.client.notes.create(notebookId, { content });
  }

  /**
   * List notes
   * @param {string} notebookId - Notebook ID
   * @returns {Promise<Array>} List of notes
   */
  async listNotes(notebookId) {
    await this.ensureInitialized();
    return await this.client.notes.list(notebookId);
  }

  /**
   * Update note
   * @param {string} notebookId - Notebook ID
   * @param {string} noteId - Note ID
   * @param {string} content - New content
   * @returns {Promise<Object>} Updated note
   */
  async updateNote(notebookId, noteId, content) {
    await this.ensureInitialized();
    return await this.client.notes.update(notebookId, noteId, { content });
  }

  /**
   * Delete note
   * @param {string} notebookId - Notebook ID
   * @param {string} noteId - Note ID
   * @returns {Promise<void>}
   */
  async deleteNote(notebookId, noteId) {
    await this.ensureInitialized();
    return await this.client.notes.delete(notebookId, noteId);
  }

  /**
   * Disconnect client
   * @returns {Promise<void>}
   */
  async disconnect() {
    if (this.client) {
      await this.client.dispose();
      this.initialized = false;
      console.log('[NotebookLMClient] Disconnected');
    }
  }
}
