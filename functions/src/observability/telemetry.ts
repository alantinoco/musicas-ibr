import { SpanStatusCode, trace, type Span, type Tracer } from '@opentelemetry/api';

const SERVICE_TRACER_NAME = 'musicas-ibr-admin-api';

// Centralizes OpenTelemetry span lifecycle so UseCases and Controllers remain free of boilerplate try/catch telemetry wiring.
export async function withTelemetrySpan<T>(
  spanName: string,
  attributes: Record<string, string | number | boolean>,
  operation: (span: Span) => Promise<T>,
): Promise<T> {
  const tracer: Tracer = trace.getTracer(SERVICE_TRACER_NAME);

  return tracer.startActiveSpan(spanName, async (span: Span): Promise<T> => {
    for (const [key, value] of Object.entries(attributes)) {
      span.setAttribute(key, value);
    }

    try {
      const result: T = await operation(span);
      span.setStatus({ code: SpanStatusCode.OK });
      return result;
    } catch (error: unknown) {
      const err: Error = error instanceof Error ? error : new Error(String(error));
      span.recordException(err);
      span.setStatus({ code: SpanStatusCode.ERROR, message: err.message });
      throw error;
    } finally {
      span.end();
    }
  });
}
