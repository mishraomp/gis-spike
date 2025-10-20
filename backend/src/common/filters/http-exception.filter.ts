import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

/**
 * Global exception filter for handling HTTP exceptions
 * Provides consistent error response format across the application
 */
@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: string | string[] = 'Internal server error';
    let error = 'Internal Server Error';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'string') {
        message = exceptionResponse;
      } else if (
        typeof exceptionResponse === 'object' &&
        exceptionResponse !== null
      ) {
        const responseObj = exceptionResponse as Record<string, unknown>;
        if (
          typeof responseObj.message === 'string' ||
          Array.isArray(responseObj.message)
        ) {
          message = responseObj.message as string | string[];
        }

        if (typeof responseObj.error === 'string') {
          error = responseObj.error;
        }
      }
    } else if (exception instanceof Error) {
      message = exception.message;

      error = exception.name;
    }

    // Log error details

    const messageStr = JSON.stringify(message);
    this.logger.error(
      `${request.method} ${request.url} - Status: ${status} - Message: ${messageStr}`,
      exception instanceof Error ? exception.stack : undefined,
    );

    // Send formatted error response

    const timestamp: string = new Date().toISOString();
    response.status(status).json({
      statusCode: status,
      timestamp,
      path: request.url,
      method: request.method,
      message,
      error,
    });
  }
}
