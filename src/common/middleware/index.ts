import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { RequestContext, requestContextManager } from '@common/logger';

const generateRequestId = (): string =>
  Date.now().toString(36) + Math.random().toString(36).substr(2);

// Format timestamp like NestJS: MM/DD/YYYY, HH:MM:SS AM/PM
const formatTimestamp = (date: Date): string => {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const year = date.getFullYear();
  let hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours || 12; // 0 should be 12
  const hoursStr = String(hours).padStart(2, '0');
  return `${month}/${day}/${year}, ${hoursStr}:${minutes}:${seconds} ${ampm}`;
};

// Get status code color (green for 2xx, yellow for 3xx, red for 4xx/5xx)
const getStatusColor = (statusCode: number): string => {
  if (statusCode >= 200 && statusCode < 300) return '\x1b[32m'; // green
  if (statusCode >= 300 && statusCode < 400) return '\x1b[33m'; // yellow
  if (statusCode >= 400) return '\x1b[31m'; // red
  return '\x1b[0m'; // reset
};

// Get HTTP method color
const getMethodColor = (method: string): string => {
  const methodColors: Record<string, string> = {
    GET: '\x1b[32m', // green
    POST: '\x1b[36m', // cyan
    PUT: '\x1b[33m', // yellow
    PATCH: '\x1b[35m', // magenta
    DELETE: '\x1b[31m', // red
  };
  return methodColors[method.toUpperCase()] || '\x1b[0m';
};

// API request logging middleware (NestJS style)
const apiLoggingMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  const startTime = Date.now();
  const timestamp = formatTimestamp(new Date());
  const method = req.method.toUpperCase();
  const url = req.originalUrl || req.url;

  // Log request
  const methodColor = getMethodColor(method);
  const resetColor = '\x1b[0m';
  const dimColor = '\x1b[2m';
  const yellowColor = '\x1b[33m';
  const greenColor = '\x1b[32m';
  const pid = process.pid.toString();

  // Format: [Nest] PID  - TIMESTAMP HTTP [NestFactory] METHOD /path
  const requestLog = `${greenColor}[Express] ${pid}${resetColor}  - ${dimColor}${timestamp}${resetColor}     ${methodColor}${method}${resetColor} ${yellowColor}[NestFactory]${resetColor} ${url}`;
  console.log(requestLog);

  // Override res.end to log response
  const originalEnd = res.end;
  (res as any).end = function (chunk?: any, encoding?: any) {
    const duration = Date.now() - startTime;
    const statusCode = res.statusCode;
    const statusColor = getStatusColor(statusCode);

    // Format: [Nest] PID  - TIMESTAMP HTTP [NestFactory] METHOD /path STATUS_CODE TIME
    const responseLog = `${greenColor}[Express] ${pid}${resetColor}  - ${dimColor}${timestamp}${resetColor}     ${methodColor}${method}${resetColor} ${yellowColor}[NestFactory]${resetColor} ${url} ${statusColor}${statusCode}${resetColor} ${dimColor}${duration}ms${resetColor}`;
    console.log(responseLog);

    // Call original end
    originalEnd.call(this, chunk, encoding);
  };

  next();
};

export const setupMiddleware = (app: express.Application): void => {
  // Configure Helmet with CSP that allows Apollo Server landing page
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: [
            "'self'",
            "'unsafe-inline'", // Required for Apollo Server landing page inline scripts
            'https://apollo-server-landing-page.cdn.apollographql.com',
          ],
          scriptSrcElem: [
            "'self'",
            "'unsafe-inline'",
            'https://apollo-server-landing-page.cdn.apollographql.com',
          ],
          styleSrc: [
            "'self'",
            "'unsafe-inline'", // Required for Apollo Server landing page inline styles
            'https://apollo-server-landing-page.cdn.apollographql.com',
          ],
          imgSrc: ["'self'", 'data:', 'https://apollo-server-landing-page.cdn.apollographql.com'],
          connectSrc: ["'self'", 'https://apollo-server-landing-page.cdn.apollographql.com'],
          fontSrc: ["'self'", 'https://apollo-server-landing-page.cdn.apollographql.com'],
          manifestSrc: ["'self'", 'https://apollo-server-landing-page.cdn.apollographql.com'],
        },
      },
    })
  );
  app.use(cors());
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true }));

  app.use(
    rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 100,
    })
  );

  // Request context middleware (must be before API logging)
  app.use((req: Request, _: Response, next: NextFunction) => {
    const context: RequestContext = {
      requestId: generateRequestId(),
      protocol: 'http',
      ip: req.ip || '',
      userAgent: req.get('User-Agent') || '',
      url: req.url,
      method: req.method,
      timestamp: new Date(),
    };
    requestContextManager.run(context, () => next());
  });

  // API logging middleware (must be after request context)
  app.use(apiLoggingMiddleware);
};
