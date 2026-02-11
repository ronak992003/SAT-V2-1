// User Types
export interface User {
    id: string;
    email: string;
    username: string;
    user_type: 'admin' | 'goods_in' | 'stock_control';
    created_at?: string;
    updated_at?: string;
}

// Document & File Types
export interface DocumentLine {
    id: string;
    productDescription: string;
    packSize: string;
    quantity: string;
    batch: string;
    expiryDate: string;
    reason?: string;
}

export interface FileUploadData {
    file: File;
    orderId: string;
    wdrNo: string;
    fileType: 'invoice' | 'delivery_note' | 'purchase_order';
}

// Stock Types
export interface StockDetail {
    id: number;
    line_id?: string;
    file_id?: string;
    productDescription: string;
    packSize: string;
    quantity: number;
    batch: string;
    expiryDate: string;
    mappedPo?: string;
    poItemName?: string;
    missing: number;
    damaged: number;
    surplus: number;
    others: number;
    remark: string;
    confirmed: boolean;
}

export interface CorrectedStockItem {
    id: number;
    lineId?: string;
    fileId?: string;
    orderId: string;
    productDescription: string;
    batch: string;
    expiryDate: string;
    missing: number;
    damaged: number;
    others: number;
    surplus: number;
    expectedQuantity: number;
    receivedQuantity: number;
    remark: string;
    referenceNo: string;
    wgrNo: string;
    referenceNo2: string;
}

export interface PalletBoxData {
    id: number;
    boxes: number;
    boxCount: number;
    pallets: number;
    palletCount: number;
}

// Comparison Report Types
export interface ComparisonReportItem {
    id: string;
    orderId: string;
    productDescription: string;
    packSize: string;
    batch: string;
    poQuantity: number;
    dnQuantity: number;
    discrepancy: number;
    status?: 'match' | 'mismatch' | 'missing';
}

export interface ReviewDataItem {
    id: string;
    productDescription: string;
    packSize: string;
    quantity: number;
    batch: string;
    expiryDate: string;
    reviewStatus: 'pending' | 'approved' | 'rejected';
}

export interface DiscrepancyReportItem {
    id: string;
    orderId: string;
    productDescription: string;
    expectedQuantity: number;
    actualQuantity: number;
    difference: number;
    reason?: string;
}

// Admin Dashboard Types
export interface DashboardData {
    ACTIVE_PO: number;
    ADMIN_USERS: number;
    DN_UPLOADED: number;
    GOODS_IN_USERS: number;
    ORDERS_PUSHED_TO_WSC: number;
    STOCK_CONTROL_USERS: number;
    TOTAL_USERS: number;
}

// API Response Types
export interface ApiResponse<T = any> {
    data?: T;
    message?: string;
    error?: string;
    status?: string;
    Status?: string;
}

export interface LoginResponse {
    token?: {
        access: string;
        refresh: string;
    };
    accessToken?: string;
    refreshToken?: string;
    user?: User;
    user_info?: User;
}

// Screen Types
export type Screen = 'upload' | 'manual' | 'stockCheck' | 'corrected' | 'compare';
export type AdminTab = 'dashboard' | 'user-list' | 'add-user';
export type ReportTab = 'comparison' | 'review' | 'discrepancy';

// Common Types
export interface SelectOption {
    value: string;
    label: string;
}

export interface TableColumn<T = any> {
    key: keyof T;
    label: string;
    sortable?: boolean;
    render?: (value: any, row: T) => React.ReactNode;
}
