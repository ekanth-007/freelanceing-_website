export function sendSuccess(res, data = null, message = "OK", status = 200) {
  return res.status(status).json({
    success: true,
    message,
    data,
  });
}

export function sendError(
  res,
  status = 500,
  message = "Something went wrong.",
  errorCode = "INTERNAL_ERROR",
) {
  return res.status(status).json({
    success: false,
    message,
    errorCode,
  });
}

export function buildPage(content, totalElements, page, size) {
  const safeSize = Math.max(1, Number(size) || 25);
  const safePage = Math.max(0, Number(page) || 0);
  const totalPages = Math.max(1, Math.ceil(totalElements / safeSize));
  return {
    content,
    page: safePage,
    size: safeSize,
    totalElements,
    totalPages: totalElements === 0 ? 0 : totalPages,
    first: safePage === 0,
    last: safePage + 1 >= totalPages,
  };
}

export function parsePagination(query, defaultSize = 25, maxSize = 100) {
  const page = Math.max(0, Number.parseInt(query.page ?? "0", 10) || 0);
  const rawSize = Number.parseInt(query.size ?? String(defaultSize), 10) || defaultSize;
  const size = Math.min(maxSize, Math.max(1, rawSize));
  return { page, size, skip: page * size };
}

export class AppError extends Error {
  constructor(status, message, errorCode = "APP_ERROR") {
    super(message);
    this.status = status;
    this.errorCode = errorCode;
  }
}
