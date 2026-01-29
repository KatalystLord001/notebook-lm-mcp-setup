# NotebookLM MCP Server - Setup Guide (Windows 10 Pro)

## Overview

This MCP server provides programmatic access to Google NotebookLM through Kiro, enabling you to manage notebooks, add sources, generate study materials (quizzes, flashcards, audio), chat with content, and manage notes.

## Prerequisites

- Node.js >= 18.0.0
- A Google account with access to NotebookLM
- Kiro IDE
- Windows 10 Pro

## Installation

1. Navigate to the server directory:
```cmd
cd Kiro-MCP-Servers-Windows\notebooklm-mcp\notebooklm-mcp-server
```

2. Install dependencies:
```cmd
npm install
```

## Authentication Setup

Choose one of two authentication methods:

### Method 1: Auto-Login (Recommended)

Create a `.env` file in the server directory:

```cmd
copy .env.example .env
notepad .env
```

Add to `.env`:
```
GOOGLE_EMAIL=your-email@gmail.com
GOOGLE_PASSWORD=your-password
```

**Note:** This method does NOT work with 2FA-enabled accounts.

### Method 2: Manual Authentication

1. Open https://notebooklm.google.com in your browser and log in
2. Open DevTools (F12)
3. Get Auth Token:
   - Go to Console tab
   - Type: `allow pasting` and press Enter
   - Run: `window.WIZ_global_data.SNlM0e`
   - Copy the output
4. Get Cookies:
   - Go to Network tab
   - Refresh the page (F5)
   - Click any request
   - Find "Cookie" in Request Headers
   - Copy the entire cookie string

Create a `.env` file:

```cmd
copy .env.example .env
notepad .env
```

Add to `.env`:
```
NOTEBOOKLM_AUTH_TOKEN=your-auth-token
NOTEBOOKLM_COOKIES=your-cookies-string
```

## Kiro Configuration

Add this to your Kiro `mcp.json` configuration file (usually at `C:\Users\YourUsername\.kiro\settings\mcp.json`):

```json
{
  "mcpServers": {
    "notebooklm": {
      "command": "node",
      "args": [
        "C:\\absolute\\path\\to\\Kiro-MCP-Servers-Windows\\notebooklm-mcp\\notebooklm-mcp-server\\index.js"
      ],
      "env": {
        "NOTEBOOKLM_AUTH_TOKEN": "your-auth-token",
        "NOTEBOOKLM_COOKIES": "your-cookies-string"
      },
      "disabled": false
    }
  }
}
```

**Important:** 
- Use double backslashes (`\\`) in Windows paths
- Replace `C:\\absolute\\path\\to\\` with your actual path
- Add your auth token and cookies in the `env` section

## Available Tools

### Notebook Management (6 tools)

- `notebooklm_list_notebooks` - List all notebooks
- `notebooklm_create_notebook` - Create new notebook
- `notebooklm_get_notebook` - Get notebook details
- `notebooklm_update_notebook` - Update notebook title/emoji
- `notebooklm_delete_notebook` - Delete notebook
- `notebooklm_share_notebook` - Share notebook with users

### Source Management (6 tools)

- `notebooklm_add_url_source` - Add web page as source
- `notebooklm_add_text_source` - Add text content as source
- `notebooklm_add_file_source` - Add file as source
- `notebooklm_add_youtube_source` - Add YouTube video as source
- `notebooklm_list_sources` - List all sources in notebook
- `notebooklm_delete_source` - Delete source

### Artifact Generation (6 tools)

- `notebooklm_create_quiz` - Generate quiz from content
- `notebooklm_create_flashcards` - Generate flashcards
- `notebooklm_create_audio` - Generate audio overview
- `notebooklm_list_artifacts` - List all artifacts
- `notebooklm_get_artifact` - Get artifact details
- `notebooklm_delete_artifact` - Delete artifact

### Chat & Notes (4 tools)

- `notebooklm_chat` - Chat with notebook content
- `notebooklm_create_note` - Create note in notebook
- `notebooklm_list_notes` - List all notes
- `notebooklm_delete_note` - Delete note

## Usage Examples

### Create a Notebook
```
Ask Kiro: "Create a NotebookLM notebook called 'Research Project' with emoji 📚"
```

### Add Sources
```
Ask Kiro: "Add this URL to my NotebookLM notebook: https://example.com/article"
```

### Generate Study Materials
```
Ask Kiro: "Create a quiz from my NotebookLM notebook with 10 questions at medium difficulty"
```

### Chat with Content
```
Ask Kiro: "Ask my NotebookLM notebook: What are the main findings?"
```

## Quota Limits

| Feature | Standard | Plus | Pro | Ultra |
|---------|----------|------|-----|-------|
| Notebooks | 100 | 200 | 500 | 500 |
| Sources/Notebook | 50 | 100 | 300 | 600 |
| Chats/Day | 50 | 200 | 500 | 5,000 |
| Audio/Video/Day | 3 | 6 | 20 | 200 |

## Troubleshooting

### Authentication Errors

**Problem:** "No authentication credentials found"
**Solution:** Ensure your credentials are in the `env` section of `mcp.json`

**Problem:** "Authentication failed"
**Solution:** 
- For auto-login: Verify email/password are correct and 2FA is disabled
- For manual auth: Refresh your auth token and cookies from the browser

### Connection Issues

**Problem:** "Network error" or "Connection timeout"
**Solution:** Check your internet connection and try again

### Quota Exceeded

**Problem:** "Daily quota exceeded"
**Solution:** Wait until the next day or upgrade your NotebookLM account tier

### Server Not Appearing in Kiro

**Problem:** NotebookLM server doesn't show up in Kiro
**Solution:**
1. Check that the path in `mcp.json` uses double backslashes (`\\`)
2. Verify `npm install` completed successfully
3. Restart Kiro
4. Check Kiro logs for error messages

### Path Issues on Windows

**Problem:** "Cannot find module" or path errors
**Solution:**
- Use absolute paths with double backslashes: `C:\\Users\\...`
- Avoid spaces in folder names or use quotes
- Example: `"C:\\Program Files\\Kiro\\..."`

## Debug Mode

Enable debug logging by adding to your `mcp.json` env section:

```json
"env": {
  "NOTEBOOKLM_AUTH_TOKEN": "your-token",
  "NOTEBOOKLM_COOKIES": "your-cookies",
  "NOTEBOOKLM_DEBUG": "true"
}
```

## Support

For issues or questions:
- Check the NotebookLM SDK documentation: https://github.com/photon-hq/notebooklm-kit
- Review Kiro MCP documentation
- Check server logs in Kiro's MCP panel

## Security Notes

- Never commit your `.env` file to version control
- Keep your authentication credentials secure
- The `credentials.json` file is automatically created to cache tokens - keep it private
- Credentials are saved locally and never transmitted except to Google's NotebookLM API

## Windows-Specific Notes

- Use Command Prompt or PowerShell for commands
- Paths must use double backslashes (`\\`) in JSON configuration
- Node.js must be in your PATH environment variable
- If using Git Bash, paths work with forward slashes (`/`)
