export class AppError extends Error {
    constructor(
        public message: string,
        public statusCode: number, 
        public isOperation = true
    ) {
        super(message);
        Error.captureStackTrace(this, this.constructor);
    }
}

export class conflictError extends AppError {
    constructor(message = 'already exists') {
        super(message, 401)
    }
}