/**
 * Standardized success response
 * @param {object} res - Express response object
 * @param {object} data - Response data
 * @param {string} message - Success message
 * @param {number} statusCode - HTTP status code
 */
const successResponse = (res, data = null, message = 'Success', statusCode = 200) => {
    return res.status(statusCode).json({
      success: true,
      message,
      data,
      timestamp: new Date().toISOString(),
    });
  };
  
  /**
   * Standardized error response
   * @param {object} res - Express response object
   * @param {string} message - Error message
   * @param {number} statusCode - HTTP status code
   * @param {object} errors - Validation errors or additional error details
   */
  const errorResponse = (res, message = 'An error occurred', statusCode = 500, errors = null) => {
    const response = {
      success: false,
      message,
      timestamp: new Date().toISOString(),
    };
  
    if (errors) {
      response.errors = errors;
    }
  
    return res.status(statusCode).json(response);
  };
  
  /**
   * Paginated response
   * @param {object} res - Express response object
   * @param {array} data - Array of items
   * @param {number} page - Current page
   * @param {number} limit - Items per page
   * @param {number} total - Total items
   * @param {string} message - Success message
   */
  const paginatedResponse = (
    res,
    data = [],
    page = 1,
    limit = 10,
    total = 0,
    message = 'Success'
  ) => {
    const totalPages = Math.ceil(total / limit);
    
    return res.status(200).json({
      success: true,
      message,
      data,
      pagination: {
        currentPage: page,
        totalPages,
        itemsPerPage: limit,
        totalItems: total,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
      timestamp: new Date().toISOString(),
    });
  };
  
  /**
   * Not found response
   * @param {object} res - Express response object
   * @param {string} resource - Resource name
   */
  const notFoundResponse = (res, resource = 'Resource') => {
    return errorResponse(res, `${resource} not found`, 404);
  };
  
  /**
   * Unauthorized response
   * @param {object} res - Express response object
   * @param {string} message - Error message
   */
  const unauthorizedResponse = (res, message = 'Unauthorized access') => {
    return errorResponse(res, message, 401);
  };
  
  /**
   * Forbidden response
   * @param {object} res - Express response object
   * @param {string} message - Error message
   */
  const forbiddenResponse = (res, message = 'Access forbidden') => {
    return errorResponse(res, message, 403);
  };
  
  /**
   * Validation error response
   * @param {object} res - Express response object
   * @param {object} errors - Validation errors
   */
  const validationErrorResponse = (res, errors) => {
    return errorResponse(res, 'Validation failed', 400, errors);
  };
  
  /**
   * Conflict response
   * @param {object} res - Express response object
   * @param {string} message - Conflict message
   */
  const conflictResponse = (res, message = 'Resource already exists') => {
    return errorResponse(res, message, 409);
  };
  
  module.exports = {
    successResponse,
    errorResponse,
    paginatedResponse,
    notFoundResponse,
    unauthorizedResponse,
    forbiddenResponse,
    validationErrorResponse,
    conflictResponse,
  };