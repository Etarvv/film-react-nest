import { Injectable } from '@nestjs/common';
import { FormattedLogger, LogLevel } from './formatted.logger';

@Injectable()
export class JsonLogger extends FormattedLogger {
  protected format(
    level: LogLevel,
    message: unknown,
    optionalParams: unknown[],
  ): string {
    return JSON.stringify({ level, message, optionalParams });
  }
}
