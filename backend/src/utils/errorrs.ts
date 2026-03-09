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

export class authError extends AppError {
    constructor(message = 'authentication failed') {
        super(message, 401)
    }
}

export class notFoundError extends AppError {
    constructor(message = 'not found') {
        super(message, 400)
    }
}

export class doestNotMatchError extends AppError {
    constructor(message = 'Does not match') {
        super(message, 401)
    }
}

export class validationError extends AppError {
    constructor(message = 'Validation has failed') {
        super(message, 403)
    }
 }