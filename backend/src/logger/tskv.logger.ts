import { Injectable } from '@nestjs/common';
import { FormattedLogger, LogLevel } from './formatted.logger';

@Injectable()
export class TskvLogger extends FormattedLogger {
  protected format(
    level: LogLevel,
    message: unknown,
    optionalParams: unknown[],
  ): string {
    const fields: Record<string, string> = {
      level,
      message: this.stringify(message),
    };
    optionalParams.forEach((param, index) => {
      fields[`param${index}`] = this.stringify(param);
    });

    return Object.entries(fields)
      .map(
        ([key, value]) => `${this.escapeKey(key)}=${this.escapeValue(value)}`,
      )
      .join('\t');
  }

  private stringify(value: unknown): string {
    if (typeof value === 'string') return value;
    if (value instanceof Error) return value.stack ?? value.message;
    return JSON.stringify(value) ?? String(value);
  }

  private escapeValue(value: string): string {
    return value
      .replace(/\\/g, '\\\\')
      .replace(/\t/g, '\\t')
      .replace(/\n/g, '\\n')
      .replace(/\r/g, '\\r');
  }

  private escapeKey(key: string): string {
    return this.escapeValue(key).replace(/=/g, '\\=');
  }
}
