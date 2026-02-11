import { toast } from 'sonner';

export class AppError extends Error {
    constructor(
        message: string,
        public code?: string,
        public statusCode?: number,
        public details?: any
    ) {
        super(message);
        this.name = 'AppError';
        Object.setPrototypeOf(this, AppError.prototype);
    }
}

export class ValidationError extends AppError {
    constructor(message: string, details?: any) {
        super(message, 'VALIDATION_ERROR', 400, details);
        this.name = 'ValidationError';
    }
}

export class NetworkError extends AppError {
    constructor(message: string = 'Network request failed') {
        super(message, 'NETWORK_ERROR', 0);
        this.name = 'NetworkError';
    }
}

export class AuthenticationError extends AppError {
    constructor(message: string = 'Authentication failed') {
        super(message, 'AUTH_ERROR', 401);
        this.name = 'AuthenticationError';
    }
}

export function handleError(error: unknown, showToast: boolean = true): void {
    console.error('Error occurred:', error);

    if (error instanceof AppError) {
        if (showToast) {
            toast.error(error.message);
        }

        // Log to error tracking service (e.g., Sentry)
        if (process.env.NODE_ENV === 'production') {
            // window.Sentry?.captureException(error);
        }
    } else if (error instanceof Error) {
        if (showToast) {
            toast.error('An unexpected error occurred. Please try again.');
        }

        if (process.env.NODE_ENV === 'production') {
            // window.Sentry?.captureException(error);
        }
    } else {
        if (showToast) {
            toast.error('Something went wrong. Please try again.');
        }

        console.error('Unknown error type:', error);
    }
}

export function getErrorMessage(error: unknown): string {
    if (error instanceof AppError) {
        return error.message;
    } else if (error instanceof Error) {
        return error.message;
    } else if (typeof error === 'string') {
        return error;
    } else {
        return 'An unknown error occurred';
    }
}

export function isNetworkError(error: unknown): boolean {
    return error instanceof NetworkError ||
        (error instanceof Error && error.message.includes('network'));
}

export function isAuthError(error: unknown): boolean {
    return error instanceof AuthenticationError ||
        (error instanceof AppError && error.statusCode === 401);
}
