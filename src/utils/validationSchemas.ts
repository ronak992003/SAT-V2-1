import { z } from 'zod';

// User Registration Schema
export const userRegistrationSchema = z.object({
    username: z.string()
        .min(3, 'Username must be at least 3 characters')
        .max(50, 'Username must not exceed 50 characters')
        .regex(/^[a-zA-Z0-9_-]+$/, 'Username can only contain letters, numbers, underscores, and hyphens'),

    email: z.string()
        .email('Invalid email address')
        .min(1, 'Email is required'),

    password: z.string()
        .min(8, 'Password must be at least 8 characters')
        .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
        .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
        .regex(/[0-9]/, 'Password must contain at least one number'),

    confirmPassword: z.string(),

    user_type: z.enum(['admin', 'goods_in', 'stock_control'], {
        errorMap: () => ({ message: 'Please select a valid user type' })
    }),
}).refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
});

// Login Schema
export const loginSchema = z.object({
    email: z.string()
        .email('Invalid email address')
        .min(1, 'Email is required'),

    password: z.string()
        .min(1, 'Password is required'),
});

// File Upload Schema
export const fileUploadSchema = z.object({
    orderId: z.string()
        .min(1, 'Order ID is required')
        .max(50, 'Order ID must not exceed 50 characters'),

    wdrNo: z.string()
        .min(1, 'W/D/R No is required')
        .max(50, 'W/D/R No must not exceed 50 characters'),

    fileType: z.enum(['invoice', 'delivery_note', 'purchase_order']),
});

// Stock Check Schema
export const stockCheckSchema = z.object({
    orderId: z.string().min(1, 'Order ID is required'),
    wdrNo: z.string().min(1, 'W/D/R No is required'),
    referenceNo: z.string().min(1, 'Reference number is required'),
});

// Document Line Schema
export const documentLineSchema = z.object({
    productDescription: z.string().min(1, 'Product description is required'),
    packSize: z.string().min(1, 'Pack size is required'),
    quantity: z.string().min(1, 'Quantity is required'),
    batch: z.string().min(1, 'Batch is required'),
    expiryDate: z.string().min(1, 'Expiry date is required'),
});

// Type exports for use with react-hook-form
export type UserRegistrationFormData = z.infer<typeof userRegistrationSchema>;
export type LoginFormData = z.infer<typeof loginSchema>;
export type FileUploadFormData = z.infer<typeof fileUploadSchema>;
export type StockCheckFormData = z.infer<typeof stockCheckSchema>;
export type DocumentLineFormData = z.infer<typeof documentLineSchema>;
