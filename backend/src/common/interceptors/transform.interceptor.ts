import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Request, Response as ExpressResponse } from 'express';

export interface Response<T> {
  data: T;
  statusCode: number;
  timestamp: string;
}

/**
 * Transform interceptor for wrapping responses in consistent format
 * Skips transformation for specific endpoints (e.g., health checks, OGC API)
 */
@Injectable()
export class TransformInterceptor<T>
  implements NestInterceptor<T, Response<T> | T>
{
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<Response<T> | T> {
    const ctx = context.switchToHttp();
    const request = ctx.getRequest<Request>();
    const response = ctx.getResponse<ExpressResponse>();

    // Skip transformation for specific paths
    const skipPaths = ['/health', '/api', '/collections'];

    const shouldSkip: boolean = skipPaths.some((path) =>
      request.url.startsWith(path),
    );

    if (shouldSkip) {
      return next.handle() as Observable<T>;
    }

    return next.handle().pipe(
      map((data: T) => {
        const timestamp: string = new Date().toISOString();
        return {
          data,
          statusCode: response.statusCode,
          timestamp,
        };
      }),
    );
  }
}
