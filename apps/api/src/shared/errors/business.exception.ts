import { HttpException, HttpStatus } from '@nestjs/common';
import { ErrorCode } from './error-codes';

export class BusinessException extends HttpException {
  constructor(
    message: string,
    public readonly errorCode: ErrorCode,
    statusCode: HttpStatus = HttpStatus.BAD_REQUEST,
  ) {
    super(message, statusCode);
  }

  getResponse() {
    return {
      statusCode: this.getStatus(),
      message: this.message,
      errorCode: this.errorCode,
      timestamp: new Date().toISOString(),
    };
  }
}
