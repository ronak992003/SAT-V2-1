import { useState, useCallback } from 'react';
import { apiRequest } from '@/app/apiClient';
import { API_ENDPOINTS } from '@/config/constants';
import type { ComparisonReportItem, ReviewDataItem, DiscrepancyReportItem } from '@/types';
import { toast } from 'sonner';
import * as XLSX from 'xlsx';

export function useComparison() {
    const [compareOrderId, setCompareOrderId] = useState('');
    const [compareWdrNo, setCompareWdrNo] = useState('');
    const [showCompareDropdown, setShowCompareDropdown] = useState(false);
    const [showComparisonReport, setShowComparisonReport] = useState(false);
    const [activeReportTab, setActiveReportTab] = useState<'comparison' | 'review' | 'discrepancy'>('comparison');
    const [showWscSuccessMessage, setShowWscSuccessMessage] = useState(false);
    const [comparisonReportData, setComparisonReportData] = useState<ComparisonReportItem[]>([]);
    const [reviewData, setReviewData] = useState<ReviewDataItem[]>([]);
    const [discrepancyData, setDiscrepancyData] = useState<DiscrepancyReportItem[]>([]);
    const [isLoading, setIsLoading] = useState(false);

    const handleCompareOrderChange = useCallback((value: string) => {
        setCompareOrderId(value);

        // if (value === 'J3838') {
        //     setCompareWdrNo('2308C');
        // } else if (value === 'T2782') {
        //     setCompareWdrNo('42332');
        // } else {
        //     setCompareWdrNo('');
        // }
    }, []);

    const handleGenerateReport = useCallback(async () => {
        if (!compareOrderId || !compareWdrNo) {
            toast.error('Order ID and W/D/R No are required');
            return;
        }

        setShowComparisonReport(false);
        setIsLoading(true);

        try {
            const choice = 'PODN';
            const endpoint = choice === 'PODN'
                ? API_ENDPOINTS.COMPARISON.COMPARE_PO_DN
                : API_ENDPOINTS.COMPARISON.COMPARE_PO_IN;

            const payload = {
                order_id: compareOrderId,
                choice,
                wdr_no: compareWdrNo,
            };

            const response = await apiRequest<any>(endpoint, {
                method: 'POST',
                body: JSON.stringify(payload),
            });

            setReviewData(response.review_data || []);
            setComparisonReportData(response.comparison_report || []);
            setDiscrepancyData(response.Discrepancy_report || []);
            setShowComparisonReport(true);
            toast.success('Comparison report generated successfully');
        } catch (err: any) {
            toast.error(err.message || 'Failed to fetch comparison report');
            console.error('Comparison report error:', err);
        } finally {
            setIsLoading(false);
        }
    }, [compareOrderId, compareWdrNo]);

    const handleSendToWsc = useCallback(async () => {
        if (!compareOrderId || !compareWdrNo) {
            toast.error('Order ID and W/D/R No are required');
            return;
        }

        try {
            const payload = {
                order_id: compareOrderId,
                wdr_no: compareWdrNo,
            };

            const response = await apiRequest<any>(API_ENDPOINTS.COMPARISON.SEND_TO_WSC, {
                method: 'POST',
                body: JSON.stringify(payload),
            });

            setShowWscSuccessMessage(true);
            toast.success(response.msg || 'Data sent to WSC successfully');

            setTimeout(() => {
                setShowWscSuccessMessage(false);
            }, 3000);
        } catch (err: any) {
            toast.error(err.message || 'Failed to send data to WSC');
            console.error('Send to WSC error:', err);
        }
    }, [compareOrderId, compareWdrNo]);

    const handleDownloadExcel = useCallback(() => {
        let dataToExport: any[] = [];
        let sheetName = '';
        let filename = '';
        const date = new Date().toISOString().split('T')[0];

        if (activeReportTab === 'comparison') {
            dataToExport = comparisonReportData.map((row: any) => ({
                'Order ID': row.order_id || row.ORDER_ID || row.orderId,
                'PO Product Desc': row.po_product_desc || row.PO_PRODUCT_DESC || row.poProductDesc,
                'PO Qty': row.po_qty || row.PO_QTY || row.poQty,
                'DN Product Desc': row.dn_product_desc || row.DN_PRODUCT_DESC || row.dnProductDesc,
                'DN Qty': row.dn_qty || row.DN_QTY || row.dnQty,
                'Qty Diff': row.qty_diff || row.QTY_DIFF || row.qtyDiff,
                'WDR No': row.wdr_no || row.WDR_NO || row.wdrNo,
                'Reference No': row.reference_no || row.REFERENCE_NO || row.referenceNo
            }));
            sheetName = 'Comparison Report';
            filename = `comparison_report_${date}.xlsx`;
        } else if (activeReportTab === 'review') {
            dataToExport = reviewData.map((row: any) => ({
                'Order ID': row.order_id || row.ORDER_ID || row.orderId,
                'Product Description': row.product_description || row.PRODUCT_DESCRIPTION || row.productDescription,
                'Quantity': row.quantity || row.QUANTITY || row.qty,
                'Batch': row.batch || row.BATCH,
                'Expiry Date': row.expiry_date || row.EXPIRY_DATE || row.expiryDate,
                'WDR No': row.wdr_no || row.WDR_NO || row.wdrNo,
                'Reference No': row.reference_no || row.REFERENCE_NO || row.referenceNo
            }));
            sheetName = 'Review Data';
            filename = `review_data_${date}.xlsx`;
        } else if (activeReportTab === 'discrepancy') {
            dataToExport = discrepancyData.map((row: any) => ({
                'Order ID': row.order_id || row.ORDER_ID || row.orderId,
                'PO Product Desc': row.po_product_desc || row.PO_PRODUCT_DESC || row.poProductDesc,
                'PO Qty': row.po_qty || row.PO_QTY || row.poQty,
                'DN Product Desc': row.dn_product_desc || row.DN_PRODUCT_DESC || row.dnProductDesc,
                'DN Qty': row.dn_qty || row.DN_QTY || row.dnQty,
                'Qty Diff': row.qty_diff || row.QTY_DIFF || row.qtyDiff,
                'WDR No': row.wdr_no || row.WDR_NO || row.wdrNo,
                'Reference No': row.reference_no || row.REFERENCE_NO || row.referenceNo
            }));
            sheetName = 'Discrepancy Report';
            filename = `discrepancy_report_${date}.xlsx`;
        }

        if (dataToExport.length === 0) {
            toast.error('No data available to export');
            return;
        }

        const worksheet = XLSX.utils.json_to_sheet(dataToExport);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
        XLSX.writeFile(workbook, filename);
        toast.success(`${sheetName} downloaded successfully`);
    }, [activeReportTab, comparisonReportData, reviewData, discrepancyData]);

    return {
        compareOrderId,
        setCompareOrderId,
        compareWdrNo,
        setCompareWdrNo,
        showCompareDropdown,
        setShowCompareDropdown,
        showComparisonReport,
        setShowComparisonReport,
        activeReportTab,
        setActiveReportTab,
        showWscSuccessMessage,
        setShowWscSuccessMessage,
        comparisonReportData,
        reviewData,
        discrepancyData,
        isLoading,
        handleCompareOrderChange,
        handleGenerateReport,
        handleSendToWsc,
        handleDownloadExcel,
    };
}
