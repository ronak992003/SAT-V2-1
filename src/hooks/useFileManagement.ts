import { useState, useCallback } from 'react';
import type { DocumentLine } from '@/types';

export function useFileUpload() {
    const [uploadOrderId, setUploadOrderId] = useState('');
    const [uploadWdrNo, setUploadWdrNo] = useState('');
    const [currentOrderId, setCurrentOrderId] = useState('');
    const [showResults, setShowResults] = useState(false);

    const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const name = file.name;
        const dotIndex = name.lastIndexOf('.');
        const base = dotIndex > 0 ? name.substring(0, dotIndex) : name;
        const parts = base.split('_');
        const orderPart = parts[parts.length - 1] || '';

        setCurrentOrderId(orderPart);
        setUploadOrderId(orderPart);

        // if (orderPart === 'J3838') {
        //     setUploadWdrNo('2308C');
        // } else if (orderPart === 'T2782') {
        //     setUploadWdrNo('42332');
        // } else {
        //     setUploadWdrNo('');
        // }
    }, []);

    const handleSubmit = useCallback(() => {
        setShowResults(true);
    }, []);

    return {
        uploadOrderId,
        setUploadOrderId,
        uploadWdrNo,
        setUploadWdrNo,
        currentOrderId,
        setCurrentOrderId,
        showResults,
        setShowResults,
        handleFileChange,
        handleSubmit,
    };
}

export function useManualEntry() {
    const [manualOrderId, setManualOrderId] = useState('');
    const [manualWdrNo, setManualWdrNo] = useState('');
    const [showManualDropdown, setShowManualDropdown] = useState(false);
    const [showDocumentDetails, setShowDocumentDetails] = useState(false);
    const [showFileDetails, setShowFileDetails] = useState(false);
    const [isFileDetailsCollapsed, setIsFileDetailsCollapsed] = useState(true);
    const [originalDocumentLines, setOriginalDocumentLines] = useState<DocumentLine[]>([]);
    const [documentLines, setDocumentLines] = useState<DocumentLine[]>([]);

    const handleManualOrderChange = useCallback((value: string) => {
        setManualOrderId(value);

        // if (value === 'J3838') {
        //     setManualWdrNo('2308C');
        // } else if (value === 'T2782') {
        //     setManualWdrNo('42332');
        // } else {
        //     setManualWdrNo('');
        // }
    }, []);

    const handleAddDetails = useCallback(() => {
        const mockData: DocumentLine[] = [
            // { id: '1', productDescription: 'RANEXA (375MG)', packSize: '60', quantity: '445', batch: '49013', expiryDate: '31/Dec/2028' },
            // { id: '2', productDescription: 'RANEXA (375MG)', packSize: '60', quantity: '327', batch: '49021', expiryDate: '31/Dec/2028' },
            // { id: '3', productDescription: 'RANEXA (500MG)', packSize: '60', quantity: '1152', batch: '58013', expiryDate: '31/Dec/2028' },
            // { id: '4', productDescription: 'RANEXA (1000MG)', packSize: '60', quantity: '1152', batch: '59011', expiryDate: '31/Dec/2028' },
            // { id: '5', productDescription: 'RANEXA (375MG)', packSize: '60', quantity: '864', batch: '49021', expiryDate: '31/Dec/2028' },
        ];
        setOriginalDocumentLines(mockData);
        setDocumentLines(mockData);
        setShowFileDetails(true);
        setShowDocumentDetails(true);
    }, []);

    const handleAddLine = useCallback(() => {
        const newLine: DocumentLine = {
            id: `manual_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            productDescription: '',
            packSize: '',
            quantity: '',
            batch: '',
            expiryDate: '',
            reason: ''
        };
        setDocumentLines(prev => [...prev, newLine]);
    }, []);

    const handleDeleteLine = useCallback((id: string) => {
        setDocumentLines(prev => prev.filter(line => line.id !== id));
    }, []);

    const handleLineChange = useCallback((id: string, field: keyof DocumentLine, value: string) => {
        setDocumentLines(prev => prev.map(line =>
            line.id === id ? { ...line, [field]: value } : line
        ));
    }, []);

    const handleSaveDocuments = useCallback(() => {
        alert('Documents saved successfully!');
    }, []);

    const handleCancelDocuments = useCallback(() => {
        setShowDocumentDetails(false);
        setDocumentLines([]);
    }, []);

    return {
        manualOrderId,
        setManualOrderId,
        manualWdrNo,
        setManualWdrNo,
        showManualDropdown,
        setShowManualDropdown,
        showDocumentDetails,
        setShowDocumentDetails,
        showFileDetails,
        setShowFileDetails,
        isFileDetailsCollapsed,
        setIsFileDetailsCollapsed,
        originalDocumentLines,
        documentLines,
        setDocumentLines,
        handleManualOrderChange,
        handleAddDetails,
        handleAddLine,
        handleDeleteLine,
        handleLineChange,
        handleSaveDocuments,
        handleCancelDocuments,
    };
}
