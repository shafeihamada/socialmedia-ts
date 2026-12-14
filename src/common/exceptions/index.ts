export abstract class ApplicationException extends Error {
  constructor(message: string, public status: number, cause?: any) {
    super(message, { cause });
  }
}

export class NotFoundException extends ApplicationException {
  constructor(message?: string, cause?: any) {
    super(message ?? "NotFound", 404, cause);
  }
}

export class UnauthorizedException extends ApplicationException {
  constructor(message?: string, cause?: any) {
    super(message ?? "Unauthorized", 401, cause);
  }
}

export class ConflictException extends ApplicationException {
  constructor(message?: string, cause?: any) {
    super(message ?? "Conflict", 409, cause);
  }
}

export class ForbiddenException extends ApplicationException {
  constructor(message?: string, cause?: any) {
    super(message ?? "Forbidden", 403, cause);
  }
}

export class BadRequestException extends ApplicationException {
  constructor(message?: string, cause?: any) {
    super(message ?? "BadRequest", 400, cause);
  }
}

export class TooManyRequests extends ApplicationException {
  constructor(message?: string, cause?: any) {
    super(message ?? "Too Many Requests", 429, cause);
  }
}