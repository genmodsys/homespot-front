import { HttpInterceptorFn, HttpRequest, HttpHandlerFn, HttpEvent } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

export const loggingInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn
): Observable<HttpEvent<unknown>> => {
  const startTime = performance.now();
  console.log(`[HTTP] → ${req.method} ${req.url}`);

  return next(req).pipe(
    tap({
      next: (event) => {
        const duration = Math.round(performance.now() - startTime);
        console.log(`[HTTP] ← ${req.method} ${req.url} (${duration}ms)`);
      },
      error: (err) => {
        console.error(`[HTTP] ✗ ${req.method} ${req.url} failed:`, err.message);
      },
    })
  );
};   