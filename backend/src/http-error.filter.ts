import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';

interface ErrorWithStatus {
  status?: number;
  statusCode?: number;
  message?: string;
}

@Catch()
export class HttpErrorFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpErrorFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>();

    if (exception instanceof HttpException) {
      const body = exception.getResponse();
      const message =
        typeof body === 'string'
          ? body
          : (body as { message?: string | string[] }).message;
      return res.status(exception.getStatus()).json({
        error: Array.isArray(message) ? message.join('; ') : message,
      });
    }

    const { status, statusCode, message } = (exception ??
      {}) as ErrorWithStatus;
    const code = status ?? statusCode;
    if (typeof code === 'number' && code >= 400 && code < 500) {
      return res.status(code).json({ error: message });
    }

    this.logger.error(exception);
    res
      .status(HttpStatus.INTERNAL_SERVER_ERROR)
      .json({ error: 'Внутренняя ошибка сервера' });
  }
}
