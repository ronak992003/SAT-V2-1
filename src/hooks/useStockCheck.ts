import { useState, useCallback } from 'react';
import type { StockDetail, PalletBoxData } from '@/types';
import { apiRequest } from '@/app/apiClient';
import { API_ENDPOINTS } from '@/config/constants';
import { toast } from 'sonner';

export function useStockCheck() {
    const [stockCheckOrderId, setStockCheckOrderId] = useState('');
    const [stockCheckWdrNo, setStockCheckWdrNo] = useState('');
    const [stockCheckDocType, setStockCheckDocType] = useState('delivery_note'); // Default to delivery_note
    const [showStockCheckDropdown, setShowStockCheckDropdown] = useState(false);
    const [showStockDetails, setShowStockDetails] = useState(false);
    const [referenceNo, setReferenceNo] = useState('');
    const [stockDetailsData, setStockDetailsData] = useState<StockDetail[]>([]);
    const [expandedRows, setExpandedRows] = useState<Set<number>>(new Set());
    const [palletBoxData, setPalletBoxData] = useState<{ [key: number]: PalletBoxData[] }>({});
    const [poItemOptions, setPoItemOptions] = useState<string[]>(['Default']);
    const [isLoading, setIsLoading] = useState(false);

    const handleStockCheckOrderChange = useCallback((value: string) => {
        setStockCheckOrderId(value);

        // if (value === 'J3838') {
        //     setStockCheckWdrNo('2308C');
        // } else if (value === 'T2782') {
        //     setStockCheckWdrNo('42332');
        // } else {
        //     setStockCheckWdrNo('');
        // }
    }, []);

    const handleStockCheckSubmit = useCallback(async () => {
        if (!stockCheckOrderId || !stockCheckWdrNo) {
            toast.error('Order ID and W/D/R No are required');
            return;
        }

        setIsLoading(true);
        try {
            const qs = new URLSearchParams();
            qs.set('order_id', stockCheckOrderId);
            qs.set('doc_type', stockCheckDocType);
            if (stockCheckWdrNo) qs.set('wdr_no', stockCheckWdrNo);

            const response = await apiRequest<any>(`${API_ENDPOINTS.STOCK.FETCH_EXTRACTED_DN}?${qs.toString()}`, {
                method: 'GET'
            });

            // Mapping the response data to StockDetail structure
            const items = response?.files ||
                response?.['Added Data'] ||
                response?.doc ||
                response?.data ||
                response?.results ||
                response?.items ||
                response?.stock_details ||
                (Array.isArray(response) ? response : []);

            if (items.length === 0 && response?.Status !== 'Success') {
                const errorMsg = response?.Reason || response?.message || response?.error || response?.msg;
                if (errorMsg) throw new Error(errorMsg);
            }

            if (items.length === 0 && response?.Status === 'Success' && !response.files && !response.data) {
                // If success but no items found in known keys, maybe show a warning
                toast.info('No items found for this Order/WDR.');
            }

            // Auto-fill reference number if provided in the response
            const responseRefNo = response.REFERENCE_NO || response.reference_no || response.referenceNo || '';
            if (responseRefNo) {
                setReferenceNo(String(responseRefNo));
            }

            const mappedData: StockDetail[] = items.map((r: any, idx: number) => ({
                id: r.ID || r.id || r.FILE_ID || r.fileId || idx + 1,
                line_id: r.LINE_ID || r.line_id || r.lineId || '',
                file_id: String(r.FILE_ID || r.file_id || r.fileId || ''),
                productDescription: r.PRODUCT_DESCRIPTION || r.product_description || r.productDescription || r.PRODUCT || r.product || '',
                quantity: Number(r.QUANTITY || r.quantity || r.qty || r.PO_QTY || r.po_qty || 0),
                batch: r.BATCH || r.batch || '',
                packSize: r.PACK_SIZE || r.pack_size || r.packSize || '',
                expiryDate: r.EXPIRY_DATE || r.expiry_date || r.expiryDate || '',
                mappedPo: r.MAPPED_PO || r.mapped_po || r.mappedPo || '',
                poItemName: r.PO_ITEM_NAME || r.po_item_name || r.poItemName || 'Default',
                missing: Number(r.MISSING || r.missing || 0),
                damaged: Number(r.DAMAGED || r.damaged || 0),
                surplus: Number(r.SURPLUS || r.surplus || 0),
                others: Number(r.OTHERS || r.others || 0),
                remark: r.REMARK || r.remark || '',
                confirmed: !!(r.CONFIRMED || r.confirmed)
            }));

            // Initialize pallet/box data if provided
            const newPalletBoxData: { [key: number]: PalletBoxData[] } = {};
            items.forEach((r: any, idx: number) => {
                const itemId = r.ID || r.id || r.FILE_ID || r.fileId || idx + 1;
                const pbData = r.PALLET_BOX_DATA || r.pallet_box_data || r.palletBoxData;
                if (pbData && Array.isArray(pbData)) {
                    newPalletBoxData[itemId] = pbData.map((pb: any) => ({
                        id: pb.ID || pb.id || 1,
                        boxes: Number(pb.BOXES || pb.boxes || 0),
                        boxCount: Number(pb.BOX_COUNT || pb.box_count || pb.boxCount || 0),
                        pallets: Number(pb.PALLETS || pb.pallets || 0),
                        palletCount: Number(pb.PALLET_COUNT || pb.pallet_count || pb.palletCount || 0)
                    }));
                }
            });

            setPalletBoxData(newPalletBoxData);
            setStockDetailsData(mappedData);
            setShowStockDetails(true);

            // Fetch PO items dynamically
            try {
                const poResponse = await apiRequest<any>(API_ENDPOINTS.STOCK.FETCH_PO_ITEMS, {
                    method: 'POST',
                    body: JSON.stringify({
                        order_id: stockCheckOrderId,
                        wdr_no: stockCheckWdrNo
                    })
                });

                const poData = poResponse.data ||
                    poResponse.items ||
                    poResponse.po_items ||
                    poResponse.products ||
                    poResponse.files ||
                    poResponse.doc ||
                    poResponse.message_data ||
                    poResponse;

                if (Array.isArray(poData)) {
                    const options = poData.map((choice: any) => {
                        if (typeof choice === 'string') return choice;
                        if (!choice) return '';
                        return choice.PRODUCT_DESCRIPTION ||
                            choice.product_description ||
                            choice.ITEM_NAME ||
                            choice.itemName ||
                            choice.product ||
                            choice.PRODUCT ||
                            choice.productDescription ||
                            choice.item_name ||
                            choice.name ||
                            choice.ITEM ||
                            choice.item || '';
                    }).filter(Boolean);

                    const uniqueOptions = Array.from(new Set(options));
                    setPoItemOptions(['Default', ...uniqueOptions]);

                    if (uniqueOptions.length > 0) {
                        toast.success(`Loaded ${uniqueOptions.length} product options`);
                    } else {
                        toast.info('No product names found in the PO items response.');
                    }
                } else {
                    toast.info('PO items response received but it is not a list.');
                }
            } catch (poErr) {
                console.error('Failed to fetch PO items:', poErr);
            }

            toast.success('Stock details fetched successfully');
        } catch (err: any) {
            toast.error(err.message || 'Failed to fetch stock details');
        } finally {
            setIsLoading(false);
        }
    }, [stockCheckOrderId, stockCheckWdrNo, stockCheckDocType]);

    const handleStockDetailChange = useCallback((id: number, field: string, value: string | number) => {
        setStockDetailsData(prev =>
            prev.map(item =>
                item.id === id ? { ...item, [field]: value } : item
            )
        );
    }, []);

    const handleVerifyItem = useCallback(async (id: number) => {
        if (!referenceNo.trim()) {
            toast.error('Please enter a Reference Number before validating the item.');
            return;
        }

        const item = stockDetailsData.find(i => i.id === id);
        if (!item) return;

        setIsLoading(true);
        try {
            const manualInput = [{
                line_id: item.line_id || '',
                file_id: item.file_id || '',
                order_id: stockCheckOrderId,
                wdr_no: stockCheckWdrNo,
                batch: item.batch,
                box_pallet: palletBoxData[item.id] || [],
                damaged: item.damaged,
                expected_quantity: item.quantity,
                expiry_date: item.expiryDate,
                flag: 'Confirmed',
                mapped_description: item.productDescription,
                mapped_lax_code: '',
                mapped_po_products: item.mappedPo || '',
                missing: item.missing,
                others: item.others,
                pack_size: item.packSize,
                po_item_name: item.poItemName,
                product_description: item.productDescription,
                quantity: item.quantity,
                received_quantity: item.quantity,
                remark: item.remark,
                surplus: item.surplus
            }];

            const response = await apiRequest<any>(API_ENDPOINTS.STOCK.STOCK_CHECK_SUBMIT, {
                method: 'POST',
                body: JSON.stringify({
                    doc_type: stockCheckDocType,
                    order_id: stockCheckOrderId,
                    reference_no: referenceNo,
                    wdr_no: stockCheckWdrNo,
                    manual_input: manualInput
                })
            });

            toast.success(response.msg || response.message || 'Item verified successfully!');

            // Remove item from the list
            setStockDetailsData(prev => prev.filter(i => i.id !== id));
            // Also clean up pallet box data and expanded rows
            setExpandedRows(prev => {
                const next = new Set(prev);
                next.delete(id);
                return next;
            });
            setPalletBoxData(prev => {
                const next = { ...prev };
                delete next[id];
                return next;
            });

        } catch (err: any) {
            toast.error(err.message || 'Failed to verify item');
        } finally {
            setIsLoading(false);
        }
    }, [referenceNo, stockDetailsData, stockCheckOrderId, stockCheckWdrNo, stockCheckDocType, palletBoxData]);

    const handleConfirmRow = useCallback((id: number) => {
        // Toggle the confirmed state locally first
        setStockDetailsData(prev =>
            prev.map(item =>
                item.id === id ? { ...item, confirmed: !item.confirmed } : item
            )
        );

        // If we have a reference number, also try to move it immediately
        // Note: the confirmed flag in stockDetailsData used by handleVerifyItem 
        // will be the old one, but handleVerifyItem sets 'Confirmed' explicitly in its payload anyway.
        if (referenceNo.trim()) {
            handleVerifyItem(id);
        }
    }, [handleVerifyItem, referenceNo]);

    const handleCompleteCheck = useCallback(async () => {
        if (!referenceNo.trim()) {
            toast.error('Please enter a Reference Number before completing the check.');
            return;
        }

        const verifiedItems = stockDetailsData.filter(i => i.confirmed);
        if (verifiedItems.length === 0) {
            toast.error('No verified items to submit. Please tick items first.');
            return;
        }

        setIsLoading(true);
        try {
            const manualInput = verifiedItems.map(item => ({
                line_id: item.line_id || '',
                file_id: item.file_id || '',
                order_id: stockCheckOrderId,
                wdr_no: stockCheckWdrNo,
                batch: item.batch,
                box_pallet: palletBoxData[item.id] || [],
                damaged: item.damaged,
                expected_quantity: item.quantity,
                expiry_date: item.expiryDate,
                flag: 'Confirmed',
                mapped_description: item.productDescription,
                mapped_lax_code: '',
                mapped_po_products: item.mappedPo || '',
                missing: item.missing,
                others: item.others,
                pack_size: item.packSize,
                po_item_name: item.poItemName,
                product_description: item.productDescription,
                quantity: item.quantity,
                received_quantity: item.quantity,
                remark: item.remark,
                surplus: item.surplus
            }));

            const response = await apiRequest<any>(API_ENDPOINTS.STOCK.STOCK_CHECK_SUBMIT, {
                method: 'POST',
                body: JSON.stringify({
                    doc_type: stockCheckDocType,
                    order_id: stockCheckOrderId,
                    reference_no: referenceNo,
                    wdr_no: stockCheckWdrNo,
                    manual_input: manualInput
                })
            });

            toast.success(response.msg || response.message || 'Stock check completed successfully!');

            // Remove verified items from the list
            const verifiedIds = new Set(verifiedItems.map(i => i.id));
            setStockDetailsData(prev => prev.filter(i => !verifiedIds.has(i.id)));
            // Clean up pallet data
            setPalletBoxData(prev => {
                const next = { ...prev };
                verifiedIds.forEach(id => delete next[id]);
                return next;
            });
            setExpandedRows(prev => {
                const next = new Set(prev);
                verifiedIds.forEach(id => next.delete(id));
                return next;
            });

        } catch (err: any) {
            toast.error(err.message || 'Failed to complete stock check');
        } finally {
            setIsLoading(false);
        }
    }, [referenceNo, stockCheckOrderId, stockCheckWdrNo, stockDetailsData, palletBoxData, stockCheckDocType]);

    const toggleRowExpansion = useCallback((id: number) => {
        setExpandedRows(prev => {
            const newSet = new Set(prev);
            if (newSet.has(id)) {
                newSet.delete(id);
            } else {
                newSet.add(id);
            }
            return newSet;
        });

        if (!palletBoxData[id]) {
            setPalletBoxData(prev => ({
                ...prev,
                [id]: [{ id: 1, boxes: 0, boxCount: 0, pallets: 0, palletCount: 0 }]
            }));
        }
    }, [palletBoxData]);

    const addPalletBoxRow = useCallback((stockId: number) => {
        setPalletBoxData(prev => {
            const currentRows = prev[stockId] || [];
            const newId = currentRows.length > 0 ? Math.max(...currentRows.map(r => r.id)) + 1 : 1;
            return {
                ...prev,
                [stockId]: [...currentRows, { id: newId, boxes: 0, boxCount: 0, pallets: 0, palletCount: 0 }]
            };
        });
    }, []);

    const updatePalletBoxData = useCallback((stockId: number, rowId: number, field: string, value: number) => {
        setPalletBoxData(prev => ({
            ...prev,
            [stockId]: (prev[stockId] || []).map(row =>
                row.id === rowId ? { ...row, [field]: value } : row
            )
        }));
    }, []);

    const deletePalletBoxRow = useCallback((stockId: number, rowId: number) => {
        setPalletBoxData(prev => ({
            ...prev,
            [stockId]: (prev[stockId] || []).filter(row => row.id !== rowId)
        }));
    }, []);

    return {
        stockCheckOrderId,
        setStockCheckOrderId,
        stockCheckWdrNo,
        setStockCheckWdrNo,
        stockCheckDocType,
        setStockCheckDocType,
        showStockCheckDropdown,
        setShowStockCheckDropdown,
        showStockDetails,
        setShowStockDetails,
        referenceNo,
        setReferenceNo,
        stockDetailsData,
        setStockDetailsData,
        expandedRows,
        setExpandedRows,
        palletBoxData,
        setPalletBoxData,
        poItemOptions,
        isLoading,
        handleStockCheckOrderChange,
        handleStockCheckSubmit,
        handleStockDetailChange,
        handleConfirmRow,
        handleCompleteCheck,
        handleVerifyItem,
        toggleRowExpansion,
        addPalletBoxRow,
        updatePalletBoxData,
        deletePalletBoxRow,
    };
}
