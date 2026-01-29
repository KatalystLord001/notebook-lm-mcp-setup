/**
 * Error Handler Module
 * Categorizes and formats errors for MCP protocol responses
 */

/**
 * Error categories for NotebookLM MCP Server
 */
export const ErrorType = {
  AUTHENTICATION_ERROR: 'AUTHENTICATION_ERROR',
  QUOTA_ERROR: 'QUOTA_ERROR',
  NETWORK_ERROR: 'NETWORK_ERROR',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  PROCESSING_ERROR: 'PROCESSING_ERROR',
  UNKNOWN_ERROR: 'UNKNOWN_ERROR',
};

/**
 * Categorize an error based on its message and properties
 * @param {Error} error - The error to categorize
 * @returns {string} The error category
 */
export function categorizeError(error) {
  const message = error.message?.toLowerCase() || '';
  
  // Authentication errors
  if (
    message.includes('authentication') ||
    message.includes('auth') ||
    message.includes('login') ||
    message.includes('credential') ||
    message.includes('unauthorized') ||
    message.includes('token')
  ) {
    return ErrorType.AUTHENTICATION_ERROR;
  }
  
  // Quota errors
  if (
    message.includes('quota') ||
    message.includes('limit') ||
    message.includes('exceeded') ||
    message.includes('rate limit')
  ) {
    return ErrorType.QUOTA_ERROR;
  }
  
  // Network errors
  if (
    message.includes('network') ||
    message.includes('timeout') ||
    message.includes('connection') ||
    message.includes('econnrefused') ||
    message.includes('enotfound')
  ) {
    return ErrorType.NETWORK_ERROR;
  }
  
  // Validation errors
  if (
    message.includes('validation') ||
    message.includes('invalid') ||
    message.includes('required') ||
    message.includes('missing') ||
    message.includes('parameter')
  ) {
    return ErrorType.VALIDATION_ERROR;
  }
  
  // Processing errors
  if (
    message.includes('processing') ||
    message.includes('pending') ||
    message.includes('not ready')
  ) {
    return ErrorType.PROCESSING_ERROR;
  }
  
  return ErrorType.UNKNOWN_ERROR;
}

/**
 * Format an error for MCP protocol response
 * @param {Error} error - The error to format
 * @returns {Object} MCP-formatted error response
 */
export function handleError(error) {
  const errorType = categorizeError(error);
  
  const errorResponse = {
    error: true,
    type: errorType,
    message: error.message || 'An unknown error occurred',
    details: {
      code: error.code || 'UNKNOWN',
      retryable: isRetryable(errorType),
    },
  };
  
  // Add retry timing for quota errors
  if (errorType === ErrorType.QUOTA_ERROR) {
    errorResponse.details.retryAfter = 3600; // 1 hour in seconds
  }
  
  // Add retry timing for network errors
  if (errorType === ErrorType.NETWORK_ERROR) {
    errorResponse.details.retryAfter = 30; // 30 seconds
  }
  
  // Log error to stderr for debugging
  console.error('[NotebookLM MCP Error]', {
    type: errorType,
    message: error.message,
    stack: error.stack,
  });
  
  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify(errorResponse, null, 2),
      },
    ],
    isError: true,
  };
}

/**
 * Determine if an error type is retryable
 * @param {string} errorType - The error type
 * @returns {boolean} Whether the error is retryable
 */
function isRetryable(errorType) {
  return (
    errorType === ErrorType.NETWORK_ERROR ||
    errorType === ErrorType.QUOTA_ERROR ||
    errorType === ErrorType.PROCESSING_ERROR
  );
}
