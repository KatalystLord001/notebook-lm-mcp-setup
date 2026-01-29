#!/usr/bin/env node
/**
 * NotebookLM MCP Server
 * Main entry point for the MCP server
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { AuthenticationManager } from './authManager.js';
import { NotebookLMClientWrapper } from './notebooklmClient.js';
import { handleError } from './errorHandler.js';

/**
 * Validate required environment variables
 */
function validateEnvironment() {
  const hasAutoLogin = process.env.GOOGLE_EMAIL && process.env.GOOGLE_PASSWORD;
  const hasManualAuth = process.env.NOTEBOOKLM_AUTH_TOKEN && process.env.NOTEBOOKLM_COOKIES;
  
  if (!hasAutoLogin && !hasManualAuth) {
    throw new Error(
      'Missing authentication credentials. Please set either:\n' +
      '  - GOOGLE_EMAIL and GOOGLE_PASSWORD (for auto-login), or\n' +
      '  - NOTEBOOKLM_AUTH_TOKEN and NOTEBOOKLM_COOKIES (for manual auth)'
    );
  }
}

/**
 * Main server initialization
 */
async function main() {
  try {
    // Validate environment
    validateEnvironment();

    // Initialize authentication manager
    const credentialsPath = process.env.NOTEBOOKLM_CREDENTIALS_PATH || './credentials.json';
    const authManager = new AuthenticationManager(credentialsPath);

    // Initialize NotebookLM client wrapper
    const notebooklmClient = new NotebookLMClientWrapper(authManager);

    // Create MCP server
    const server = new Server(
      {
        name: 'notebooklm-mcp-server',
        version: '1.0.0',
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    // Register ListToolsRequest handler
    server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: [
          // Notebook tools
          {
            name: 'notebooklm_list_notebooks',
            description: 'List all NotebookLM notebooks with pagination',
            inputSchema: {
              type: 'object',
              properties: {
                limit: { type: 'number', description: 'Maximum number of notebooks to return (default: 100)' },
                offset: { type: 'number', description: 'Number of notebooks to skip (default: 0)' },
              },
            },
          },
          {
            name: 'notebooklm_create_notebook',
            description: 'Create a new NotebookLM notebook',
            inputSchema: {
              type: 'object',
              properties: {
                title: { type: 'string', description: 'Notebook title' },
                emoji: { type: 'string', description: 'Notebook emoji (default: 📚)' },
              },
              required: ['title'],
            },
          },
          {
            name: 'notebooklm_get_notebook',
            description: 'Get details of a specific notebook',
            inputSchema: {
              type: 'object',
              properties: {
                notebookId: { type: 'string', description: 'Notebook ID' },
              },
              required: ['notebookId'],
            },
          },
          {
            name: 'notebooklm_update_notebook',
            description: 'Update notebook title or emoji',
            inputSchema: {
              type: 'object',
              properties: {
                notebookId: { type: 'string', description: 'Notebook ID' },
                title: { type: 'string', description: 'New title' },
                emoji: { type: 'string', description: 'New emoji' },
              },
              required: ['notebookId'],
            },
          },
          {
            name: 'notebooklm_delete_notebook',
            description: 'Delete a notebook permanently',
            inputSchema: {
              type: 'object',
              properties: {
                notebookId: { type: 'string', description: 'Notebook ID' },
              },
              required: ['notebookId'],
            },
          },
          {
            name: 'notebooklm_share_notebook',
            description: 'Share notebook with users or enable link sharing',
            inputSchema: {
              type: 'object',
              properties: {
                notebookId: { type: 'string', description: 'Notebook ID' },
                users: { type: 'array', description: 'Array of user objects with email and role' },
                accessType: { type: 'number', description: '1=anyone with link, 2=restricted' },
                notify: { type: 'boolean', description: 'Send notification to users' },
              },
              required: ['notebookId'],
            },
          },

          // Source tools
          {
            name: 'notebooklm_add_url_source',
            description: 'Add a web page URL as a source',
            inputSchema: {
              type: 'object',
              properties: {
                notebookId: { type: 'string', description: 'Notebook ID' },
                url: { type: 'string', description: 'Web page URL' },
                title: { type: 'string', description: 'Optional title' },
              },
              required: ['notebookId', 'url'],
            },
          },
          {
            name: 'notebooklm_add_text_source',
            description: 'Add text content as a source',
            inputSchema: {
              type: 'object',
              properties: {
                notebookId: { type: 'string', description: 'Notebook ID' },
                text: { type: 'string', description: 'Text content' },
                title: { type: 'string', description: 'Source title' },
              },
              required: ['notebookId', 'text', 'title'],
            },
          },
          {
            name: 'notebooklm_add_file_source',
            description: 'Add a file as a source',
            inputSchema: {
              type: 'object',
              properties: {
                notebookId: { type: 'string', description: 'Notebook ID' },
                filePath: { type: 'string', description: 'Path to file' },
              },
              required: ['notebookId', 'filePath'],
            },
          },
          {
            name: 'notebooklm_add_youtube_source',
            description: 'Add a YouTube video as a source',
            inputSchema: {
              type: 'object',
              properties: {
                notebookId: { type: 'string', description: 'Notebook ID' },
                videoUrl: { type: 'string', description: 'YouTube video URL or ID' },
                title: { type: 'string', description: 'Optional title' },
              },
              required: ['notebookId', 'videoUrl'],
            },
          },
          {
            name: 'notebooklm_list_sources',
            description: 'List all sources in a notebook',
            inputSchema: {
              type: 'object',
              properties: {
                notebookId: { type: 'string', description: 'Notebook ID' },
              },
              required: ['notebookId'],
            },
          },
          {
            name: 'notebooklm_delete_source',
            description: 'Delete a source from a notebook',
            inputSchema: {
              type: 'object',
              properties: {
                notebookId: { type: 'string', description: 'Notebook ID' },
                sourceId: { type: 'string', description: 'Source ID' },
              },
              required: ['notebookId', 'sourceId'],
            },
          },

          // Artifact tools
          {
            name: 'notebooklm_create_quiz',
            description: 'Generate a quiz from notebook content',
            inputSchema: {
              type: 'object',
              properties: {
                notebookId: { type: 'string', description: 'Notebook ID' },
                numberOfQuestions: { type: 'number', description: '1=fewer, 2=standard, 3=more' },
                difficulty: { type: 'number', description: '1=easy, 2=medium, 3=hard' },
                language: { type: 'string', description: 'Language code (e.g., en, es, fr)' },
              },
              required: ['notebookId'],
            },
          },
          {
            name: 'notebooklm_create_flashcards',
            description: 'Generate flashcards from notebook content',
            inputSchema: {
              type: 'object',
              properties: {
                notebookId: { type: 'string', description: 'Notebook ID' },
                numberOfCards: { type: 'number', description: '1=fewer, 2=standard, 3=more' },
                difficulty: { type: 'number', description: '1=easy, 2=medium, 3=hard' },
                language: { type: 'string', description: 'Language code (e.g., en, es, fr)' },
              },
              required: ['notebookId'],
            },
          },
          {
            name: 'notebooklm_create_audio',
            description: 'Generate an audio overview from notebook content',
            inputSchema: {
              type: 'object',
              properties: {
                notebookId: { type: 'string', description: 'Notebook ID' },
                format: { type: 'number', description: '0=deep dive, 1=brief, 2=critique, 3=debate' },
                length: { type: 'number', description: '1=short, 2=default, 3=long' },
                language: { type: 'string', description: 'Language code (e.g., en, es, fr)' },
              },
              required: ['notebookId'],
            },
          },
          {
            name: 'notebooklm_list_artifacts',
            description: 'List all artifacts in a notebook',
            inputSchema: {
              type: 'object',
              properties: {
                notebookId: { type: 'string', description: 'Notebook ID' },
              },
              required: ['notebookId'],
            },
          },
          {
            name: 'notebooklm_get_artifact',
            description: 'Get artifact details and content',
            inputSchema: {
              type: 'object',
              properties: {
                notebookId: { type: 'string', description: 'Notebook ID' },
                artifactId: { type: 'string', description: 'Artifact ID' },
              },
              required: ['notebookId', 'artifactId'],
            },
          },
          {
            name: 'notebooklm_delete_artifact',
            description: 'Delete an artifact',
            inputSchema: {
              type: 'object',
              properties: {
                notebookId: { type: 'string', description: 'Notebook ID' },
                artifactId: { type: 'string', description: 'Artifact ID' },
              },
              required: ['notebookId', 'artifactId'],
            },
          },

          // Chat tools
          {
            name: 'notebooklm_chat',
            description: 'Chat with notebook content (non-streaming)',
            inputSchema: {
              type: 'object',
              properties: {
                notebookId: { type: 'string', description: 'Notebook ID' },
                message: { type: 'string', description: 'Chat message' },
                conversationHistory: { type: 'array', description: 'Previous messages' },
              },
              required: ['notebookId', 'message'],
            },
          },
          // Note tools
          {
            name: 'notebooklm_create_note',
            description: 'Create a note in a notebook',
            inputSchema: {
              type: 'object',
              properties: {
                notebookId: { type: 'string', description: 'Notebook ID' },
                content: { type: 'string', description: 'Note content' },
              },
              required: ['notebookId', 'content'],
            },
          },
          {
            name: 'notebooklm_list_notes',
            description: 'List all notes in a notebook',
            inputSchema: {
              type: 'object',
              properties: {
                notebookId: { type: 'string', description: 'Notebook ID' },
              },
              required: ['notebookId'],
            },
          },
          {
            name: 'notebooklm_delete_note',
            description: 'Delete a note from a notebook',
            inputSchema: {
              type: 'object',
              properties: {
                notebookId: { type: 'string', description: 'Notebook ID' },
                noteId: { type: 'string', description: 'Note ID' },
              },
              required: ['notebookId', 'noteId'],
            },
          },
        ],
      };
    });

    // Register CallToolRequest handler
    server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      try {
        let result;

        switch (name) {
          // Notebook operations
          case 'notebooklm_list_notebooks':
            result = await notebooklmClient.listNotebooks(args.limit, args.offset);
            break;
          case 'notebooklm_create_notebook':
            result = await notebooklmClient.createNotebook(args.title, args.emoji);
            break;
          case 'notebooklm_get_notebook':
            result = await notebooklmClient.getNotebook(args.notebookId);
            break;
          case 'notebooklm_update_notebook':
            result = await notebooklmClient.updateNotebook(args.notebookId, {
              title: args.title,
              emoji: args.emoji,
            });
            break;
          case 'notebooklm_delete_notebook':
            result = await notebooklmClient.deleteNotebook(args.notebookId);
            result = { success: true, message: 'Notebook deleted successfully' };
            break;
          case 'notebooklm_share_notebook':
            result = await notebooklmClient.shareNotebook(args.notebookId, {
              users: args.users,
              accessType: args.accessType,
              notify: args.notify,
            });
            break;

          // Source operations
          case 'notebooklm_add_url_source':
            result = await notebooklmClient.addUrlSource(args.notebookId, args.url, args.title);
            result = { sourceId: result, message: 'URL source added successfully' };
            break;
          case 'notebooklm_add_text_source':
            result = await notebooklmClient.addTextSource(args.notebookId, args.text, args.title);
            result = { sourceId: result, message: 'Text source added successfully' };
            break;
          case 'notebooklm_add_file_source':
            result = await notebooklmClient.addFileSource(args.notebookId, args.filePath);
            result = { sourceId: result, message: 'File source added successfully' };
            break;
          case 'notebooklm_add_youtube_source':
            result = await notebooklmClient.addYoutubeSource(args.notebookId, args.videoUrl, args.title);
            result = { sourceId: result, message: 'YouTube source added successfully' };
            break;
          case 'notebooklm_list_sources':
            result = await notebooklmClient.listSources(args.notebookId);
            break;
          case 'notebooklm_delete_source':
            result = await notebooklmClient.deleteSource(args.notebookId, args.sourceId);
            result = { success: true, message: 'Source deleted successfully' };
            break;

          // Artifact operations
          case 'notebooklm_create_quiz':
            result = await notebooklmClient.createQuiz(args.notebookId, {
              customization: {
                numberOfQuestions: args.numberOfQuestions || 2,
                difficulty: args.difficulty || 2,
                language: args.language || 'en',
              },
            });
            break;
          case 'notebooklm_create_flashcards':
            result = await notebooklmClient.createFlashcards(args.notebookId, {
              customization: {
                numberOfCards: args.numberOfCards || 2,
                difficulty: args.difficulty || 2,
                language: args.language || 'en',
              },
            });
            break;
          case 'notebooklm_create_audio':
            result = await notebooklmClient.createAudio(args.notebookId, {
              customization: {
                format: args.format || 0,
                length: args.length || 2,
                language: args.language || 'en',
              },
            });
            break;
          case 'notebooklm_list_artifacts':
            result = await notebooklmClient.listArtifacts(args.notebookId);
            break;
          case 'notebooklm_get_artifact':
            result = await notebooklmClient.getArtifact(args.notebookId, args.artifactId);
            break;
          case 'notebooklm_delete_artifact':
            result = await notebooklmClient.deleteArtifact(args.notebookId, args.artifactId);
            result = { success: true, message: 'Artifact deleted successfully' };
            break;

          // Chat operations
          case 'notebooklm_chat':
            result = await notebooklmClient.chat(
              args.notebookId,
              args.message,
              args.conversationHistory || []
            );
            break;

          // Note operations
          case 'notebooklm_create_note':
            result = await notebooklmClient.createNote(args.notebookId, args.content);
            break;
          case 'notebooklm_list_notes':
            result = await notebooklmClient.listNotes(args.notebookId);
            break;
          case 'notebooklm_delete_note':
            result = await notebooklmClient.deleteNote(args.notebookId, args.noteId);
            result = { success: true, message: 'Note deleted successfully' };
            break;

          default:
            throw new Error(`Unknown tool: ${name}`);
        }

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      } catch (error) {
        return handleError(error);
      }
    });

    // Set up transport
    const transport = new StdioServerTransport();
    await server.connect(transport);

    console.error('[NotebookLM MCP Server] Started successfully');

    // Graceful shutdown handlers
    const shutdown = async () => {
      console.error('[NotebookLM MCP Server] Shutting down...');
      await notebooklmClient.disconnect();
      process.exit(0);
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  } catch (error) {
    console.error('[NotebookLM MCP Server] Fatal error:', error);
    process.exit(1);
  }
}

// Start the server
main();
