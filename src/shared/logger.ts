type LogLevel = 'info' | 'warn' | 'error' | 'debug';

interface LoggerOptions {
    level?: LogLevel;
    prefix?: string;
}

export class Logger {
    private level: LogLevel;
    private prefix: string;

    constructor(options: LoggerOptions = {}) {
        this.level = options.level || 'info';
        this.prefix = options.prefix ? `[${options.prefix}]` : '';
    }

    private formatMessage(level: LogLevel, message: string) {
        const timestamp = new Date().toISOString();
        return `${timestamp} ${this.prefix} [${level.toUpperCase()}] ${message}`;
    }

    info(message: string) {
        if (['info', 'debug'].includes(this.level)) {
            console.info(this.formatMessage('info', message));
        }
    }

    warn(message: string) {
        if (['warn', 'info', 'debug'].includes(this.level)) {
            console.warn(this.formatMessage('warn', message));
        }
    }

    error(message: string) {
        console.error(this.formatMessage('error', message));
    }

    debug(message: string) {
        if (this.level === 'debug') {
            console.debug(this.formatMessage('debug', message));
        }
    }

    setLevel(level: LogLevel) {
        this.level = level;
    }
}
