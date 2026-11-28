import rateLimit from 'express-rate-limit';

export function createApiRateLimiter(maxRequests = 120) {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    max: maxRequests,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      message: 'Too many requests. Please try again later.',
    },
  });
}

export function createEnquiryRateLimiter(maxSubmissions = 15) {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    max: maxSubmissions,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      message: 'Too many enquiry submissions from this address. Please wait a few minutes and try again.',
    },
  });
}
