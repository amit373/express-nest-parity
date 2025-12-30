import { format } from 'winston';
import { requestContextManager } from './request-context';

// ANSI color codes matching NestJS/nest-winston
const clc = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  dim: '\x1b[2m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  white: '\x1b[37m',
};

// Color mapping for log levels (exact match with NestJS)
const levelColorMap: Record<string, string> = {
  error: clc.red,
  warn: clc.yellow,
  info: clc.green,
  http: clc.magenta,
  verbose: clc.cyan,
  debug: clc.blue,
};

export interface NestLikeFormatOptions {
  colors?: boolean;
  prettyPrint?: boolean;
  processId?: boolean;
  appName?: boolean;
}

/**
 * Creates a NestJS-like console formatter
 * Based on nest-winston's nestLike formatter
 * @see https://github.com/gremo/nest-winston
 */
export const nestLike = (appName: string = 'Application', options: NestLikeFormatOptions = {}) => {
  const {
    colors: enableColors = true,
    prettyPrint = true,
    processId = true,
    appName: showAppName = true,
  } = options;

  return format.printf((info: any) => {
    const { level, message, context, timestamp, ...meta } = info;

    // Get request ID from context if available
    const reqId = requestContextManager.get('requestId');

    // Normalize level (remove any existing ANSI codes)
    // eslint-disable-next-line no-control-regex
    const levelClean = String(level)
      .replace(/\x1b\[[0-9;]*m/g, '')
      .toLowerCase();
    const levelUpper = levelClean.toUpperCase();

    // Get context (label or provided context)
    const contextName = context || info.label || appName;

    // Format timestamp like NestJS: MM/DD/YYYY, HH:MM:SS AM/PM
    let formattedTimestamp = '';
    if (timestamp) {
      try {
        const date = new Date(timestamp);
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
        formattedTimestamp = `${month}/${day}/${year}, ${hoursStr}:${minutes}:${seconds} ${ampm}`;
      } catch (e) {
        formattedTimestamp = timestamp;
        console.error('Invalid timestamp format:', timestamp);
      }
    }

    // Build the log message parts - NestJS format: [Nest] PID  - TIMESTAMP LEVEL [Context] Message
    const parts: string[] = [];

    // 1. [Nest] PID (green)
    if (processId) {
      const pid = process.pid.toString();
      parts.push(enableColors ? `${clc.green}[Express] ${pid}${clc.reset}` : `[Express] ${pid}`);
    }

    // 2. Separator "  - "
    parts.push('  - ');

    // 3. Timestamp (dim)
    if (formattedTimestamp) {
      parts.push(enableColors ? `${clc.dim}${formattedTimestamp}${clc.reset}` : formattedTimestamp);
    }

    // 4. Spacing before level
    parts.push('     ');

    // 5. Log Level (colored based on level)
    const levelColor = enableColors ? levelColorMap[levelClean] || clc.reset : '';
    const levelPart = levelUpper;
    parts.push(enableColors ? `${levelColor}${levelPart}${clc.reset}` : levelPart);

    // 6. Context/App Name (yellow) - format: [Context]
    if (showAppName && contextName) {
      const contextPart = ` [${contextName}]`;
      parts.push(enableColors ? `${clc.yellow}${contextPart}${clc.reset}` : contextPart);
    }

    // 7. Request ID (optional, dim) - only show if exists
    if (reqId) {
      parts.push(enableColors ? ` ${clc.dim}[ReqId:${reqId}]${clc.reset}` : ` [ReqId:${reqId}]`);
    }

    // 8. Message
    parts.push(` ${String(message)}`);

    // Pretty print metadata if enabled and exists (excluding empty objects)
    const metaKeys = Object.keys(meta).filter(
      key => key !== 'contextId' && meta[key] !== undefined
    );
    if (prettyPrint && metaKeys.length > 0) {
      const metaObj: any = {};
      metaKeys.forEach(key => {
        if (meta[key] !== undefined) metaObj[key] = meta[key];
      });
      if (Object.keys(metaObj).length > 0) {
        const metaStr = JSON.stringify(metaObj, null, 2);
        parts.push(enableColors ? ` ${clc.dim}${metaStr}${clc.reset}` : ` ${metaStr}`);
      }
    }

    return parts.join('');
  });
};
