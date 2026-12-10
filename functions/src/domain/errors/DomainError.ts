export type DomainErrorCode =
  | 'VALIDATION_ERROR'
  | 'UNAUTHORIZED'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'CRAWLER_BLOCKED'
  | 'EXTERNAL_SOURCE_ERROR';

export class DomainError extends Error {
  public readonly code: DomainErrorCode;
  public readonly httpStatus: number;

  public constructor(code: DomainErrorCode, message: string, httpStatus: number) {
    super(message);
    this.name = 'DomainError';
    this.code = code;
    this.httpStatus = httpStatus;
  }
}
