/**
 * 🔹 Standardized API Response Formatter
 */
export const sendSuccess = (
  res,
  data,
  message = "Success",
  statusCode = 200,
) => {
  res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

export const sendError = (
  res,
  message = "Error",
  statusCode = 500,
  data = null,
) => {
  res.status(statusCode).json({
    success: false,
    message,
    ...(data && { data }),
  });
};

export const sendPaginatedResponse = (
  res,
  data,
  pagination,
  message = "Success",
  statusCode = 200,
) => {
  res.status(statusCode).json({
    success: true,
    message,
    data,
    pagination,
  });
};
