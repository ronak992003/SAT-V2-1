import { useState, useEffect } from 'react';
import { Edit, FileText, Search, Check, Plus, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import { apiRequest } from '../apiClient';
import { API_BASE } from '../../config/constants';
import { toast } from 'sonner';

interface DocumentLine {
  id: string;
  productDescription: string;
  packSize: string;
  quantity: string;
  batch: string;
  expiryDate: string;
}

interface EditViewFilesProps {
  manualOrderId: string;
  setManualOrderId: (value: string) => void;
  manualWdrNo: string;
  setManualWdrNo: (value: string) => void;
  showManualDropdown: boolean;
  setShowManualDropdown: (value: boolean) => void;
  showDocumentDetails: boolean;
  setShowDocumentDetails: (value: boolean) => void;
  showFileDetails: boolean;
  setShowFileDetails: (value: boolean) => void;
  isFileDetailsCollapsed: boolean;
  setIsFileDetailsCollapsed: (value: boolean) => void;
  documentLines: DocumentLine[];
  setDocumentLines: (value: DocumentLine[]) => void;
  originalDocumentLines: DocumentLine[];
  handleManualOrderChange: (value: string) => void;
  handleAddDetails: () => void;
  handleAddLine: () => void;
  handleDeleteLine: (id: string) => void;
  handleLineChange: (id: string, field: keyof DocumentLine, value: string) => void;
  handleSaveDocuments: () => void;
  handleCancelDocuments: () => void;
}

import { useConfirmDialog } from '../../shared/components/ConfirmDialog';



export function EditViewFiles({
  manualOrderId,
  // setManualOrderId,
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
  documentLines,
  setDocumentLines,
  // originalDocumentLines,
  handleManualOrderChange,
  handleAddLine,
  // handleDeleteLine,
  handleLineChange,
  // handleSaveDocuments,
  handleCancelDocuments,
}: EditViewFilesProps) {
  // Use handleLineChange from props (App) to update only the edited row
  const orderOptions: string[] = []; // Define orderOptions array - populate with actual order IDs
  const filteredOptions = orderOptions.filter(opt =>
    opt.toLowerCase().includes(manualOrderId.toLowerCase())
  );

  // local fallback for showing document details when parent prop isn't updated
  const [localShowDocumentDetails, setLocalShowDocumentDetails] = useState(false);
  const [fileDetails, setFileDetails] = useState<any[]>([]);
  const { confirm, ConfirmDialogComponent } = useConfirmDialog();

  const confirmDeleteFile = (idx: number) => {
    confirm(
      'Confirmation',
      'Are you sure want to delete this row?',
      async () => {
        const file = fileDetails[idx];
        const payload = {
          id: file.ID || file.id,
          order_id: file.ORDER_ID || file.orderId || manualOrderId,
        };
        try {
          await apiRequest('/delete_delivery_note/', {
            method: 'POST',
            body: JSON.stringify(payload),
          });
          setFileDetails(prev => prev.filter((_, i) => i !== idx));
        } catch {
          alert('Failed to delete. Please try again.');
        }
      },
      'destructive'
    );
  };

  const confirmDeleteLine = (idx: number) => {
    confirm(
      'Confirmation',
      'Are you sure want to delete this row?',
      async () => {
        const line = documentLines[idx];
        // If the ID is a temporary client-side ID (e.g. from handleAddLine), just remove locally
        if (line.id.startsWith('manual_')) {
          setDocumentLines(documentLines.filter((_, i) => i !== idx));
          return;
        }

        const url = `/delete_view_filedetails/?order_id=${encodeURIComponent(manualOrderId)}&wdr_no=${encodeURIComponent(manualWdrNo)}&line_id=${encodeURIComponent(line.id)}`;
        try {
          await apiRequest(url, { method: 'GET' });
          setDocumentLines(documentLines.filter((_, i) => i !== idx));
        } catch {
          alert('Failed to delete. Please try again.');
        }
      },
      'destructive'
    );
  };

  // keep local state in sync when parent toggles
  useEffect(() => {
    if (!showDocumentDetails) setLocalShowDocumentDetails(false);
  }, [showDocumentDetails]);

  // Save details handler (for Save Changes button)
  const handleAddDetails = async () => {
    // Prepare payload for API
    const payload = {
      doc_type: "delivery_note",
      manual_input: documentLines.map(line => ({
        product_description: line.productDescription,
        pack_size: line.packSize,
        quantity: line.quantity,
        batch: line.batch,
        expiry_date: line.expiryDate,
      })),
      order_id: manualOrderId,
      wdr_no: manualWdrNo,
    };
    let success = false;
    let errorMsg = '';
    try {
      // '/add_manually/' is not in API_ENDPOINTS, so add it to constants.ts first if not present
      const { API_ENDPOINTS } = await import('../../config/constants');
      await apiRequest<any>(
        API_ENDPOINTS.STOCK.ADD_MANUALLY,
        {
          method: 'POST',
          body: JSON.stringify(payload),
        }
      );
      success = true;
    } catch (err) {
      errorMsg = 'Unknown error';
    }
    // Show popup
    if (success) {
      toast.success('Saved successfully!');
    } else {
      toast.error('Failed to save: ' + errorMsg);
    }
  };
  // Remove runtime ID fix; rely on parent to provide unique IDs
  return (
    <div className="space-y-6">
      {ConfirmDialogComponent}


      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center shadow-lg">
          <Edit className="w-6 h-6 text-white" />
        </div>
        <div>
          <h3 className="mb-0">Edit/View Files</h3>
          <p className="text-sm text-slate-600 mt-1">Manage and edit delivery note details</p>
        </div>
      </div>



      <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex flex-col">
            <label className="text-sm mb-2 text-slate-700" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 500 }}>File Type</label>
            <div className="relative">
              <select disabled className="w-full px-4 py-3 border border-slate-300 rounded-xl bg-slate-100 text-slate-500 appearance-none cursor-not-allowed shadow-sm">
                <option>Delivery Note</option>
              </select>
              <FileText className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
            </div>
          </div>

          <div className="flex flex-col">
            <label className="text-sm mb-2 text-slate-700" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 500 }}>Order ID</label>
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
              <input
                value={manualOrderId}
                onChange={(e) => handleManualOrderChange(e.target.value)}
                onFocus={() => setShowManualDropdown(true)}
                placeholder="Search Order ID"
                className="w-full pl-12 pr-12 py-3 border border-slate-300 rounded-xl cursor-pointer bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
              {manualOrderId && (
                <div className="absolute right-4 top-1/2 -translate-y-1/2 w-6 h-6 bg-green-100 rounded-full flex items-center justify-center">
                  <Check className="w-4 h-4 text-green-600" />
                </div>
              )}
              {showManualDropdown && (
                <ul className="absolute top-full left-0 right-0 bg-white border border-slate-300 rounded-xl max-h-[200px] overflow-y-auto shadow-xl z-20 mt-2">
                  {filteredOptions.map((option) => (
                    <li
                      key={option}
                      onClick={() => {
                        handleManualOrderChange(option);
                        setShowManualDropdown(false);
                      }}
                      className="list-none px-4 py-3 cursor-pointer text-sm hover:bg-blue-50 transition-colors border-b border-slate-100 last:border-b-0"
                    >
                      {option}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>


          <div className="flex flex-col">
            <label className="text-sm mb-2 text-slate-700" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 500 }}>W/D/R No</label>
            <div className="relative">
              <input
                value={manualWdrNo}
                onChange={(e) => setManualWdrNo(e.target.value)}
                placeholder="Auto-filled"
                className="w-full px-4 py-3 border border-slate-300 rounded-xl bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
              {manualWdrNo && (
                <div className="absolute right-4 top-1/2 -translate-y-1/2 w-6 h-6 bg-green-100 rounded-full flex items-center justify-center">
                  <Check className="w-4 h-4 text-green-600" />
                </div>
              )}
            </div>
          </div>



        </div>

        <button
          onClick={async () => {
            // fetch file details for the entered manualOrderId
            if (!manualOrderId) return;

            // Aggressive sanitization: remove ANY non-ASCII if present as a fallback
            const cleanOrderId = manualOrderId.replace(/[^\x20-\x7E]/g, '').trim();
            const cleanWdrNo = manualWdrNo.replace(/[^\x20-\x7E]/g, '').trim();

            const bodyObj = {
              order_id: cleanOrderId,
              file_type: 'delivery_note',
              wdr_no: cleanWdrNo || undefined
            };
            const bodyString = JSON.stringify(bodyObj);

            console.log('--- SUBMIT DEBUG ---');
            console.log('Order ID:', cleanOrderId);
            console.log('WDR No:', cleanWdrNo);
            console.log('Full Body String:', bodyString);
            console.log('Body Hex:', Array.from(bodyString).map(c => c.charCodeAt(0).toString(16).padStart(2, '0')).join(' '));
            console.log('Body Length:', bodyString.length);

            try {
              const data = await apiRequest('/view_files/', {
                method: 'POST',
                body: bodyString,
              });
              const items = data?.files || data?.['Added Data'] || data?.data || data?.results || data?.items || (Array.isArray(data) ? data : []);
              setFileDetails(items || []);
              const mapped: DocumentLine[] = (items || []).map((r: any, i: number) => ({
                id: String(r.FILE_ID || r.fileId || r.id || `file_${i}_${Date.now()}`),
                productDescription: r.PRODUCT_DESCRIPTION || r.productDescription || r.PRODUCT || r.product || '',
                packSize: r.PACK_SIZE || r.packSize || r.PACK || r.pack || '',
                quantity: r.QUANTITY || r.quantity || String(r.qty || '') || '',
                batch: r.BATCH || r.batch || '',
                expiryDate: r.EXPIRY_DATE || r.expiryDate || r.EXPIRY || '',
              }));
              let docFetched = false;
              const maybeWdr = data?.WDR_NO || data?.wdrNo || items?.[0]?.WDR_NO || items?.[0]?.wdrNo;
              if (maybeWdr) setManualWdrNo(maybeWdr);
              try {
                const qs = new URLSearchParams();
                qs.set('order_id', cleanOrderId);
                qs.set('doc_type', 'delivery_note');
                const wdrToSend = maybeWdr || cleanWdrNo;
                if (wdrToSend) qs.set('wdr_no', wdrToSend);
                const docData = await apiRequest(`/view_doc/?${qs.toString()}`, { method: 'GET' });
                let docItems = docData?.doc || docData?.['Added Data'] || docData?.data || docData?.results || docData?.items || [];
                if (!docItems || !Array.isArray(docItems)) {
                  docItems = Array.isArray(docData) ? docData : [];
                }
                if (docItems && docItems.length) {
                  const mappedDoc: DocumentLine[] = docItems.map((r: any, i: number) => ({
                    id: String(r.FILE_ID || r.fileId || r.id || `doc_${i}_${Date.now()}`),
                    productDescription: r.PRODUCT_DESCRIPTION || r.productDescription || r.PRODUCT || r.product || '',
                    packSize: r.PACK_SIZE || r.packSize || r.PACK || r.pack || '',
                    quantity: r.QUANTITY || r.quantity || String(r.qty || '') || '',
                    batch: r.BATCH || r.batch || '',
                    expiryDate: r.EXPIRY_DATE || r.expiryDate || r.EXPIRY || '',
                  }));
                  setDocumentLines(mappedDoc);
                  docFetched = true;
                }
              } catch {
                // fallback to /view_files items when view_doc did not return details
              }
              if (!docFetched) {
                setDocumentLines(mapped);
              }
              if (typeof setShowDocumentDetails === 'function') setShowDocumentDetails(true);
              setLocalShowDocumentDetails(true);
              if (typeof setShowFileDetails === 'function') setShowFileDetails(true);
              if (typeof setIsFileDetailsCollapsed === 'function') setIsFileDetailsCollapsed(false);
            } catch (err) {
              console.error('Failed to fetch file details', err);
            }
          }}
          className="mt-8 px-8 py-3.5 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-200 shadow-lg hover:shadow-xl"
          style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 500 }}
        >
          Submit
        </button>
      </div>

      {/* Success Message */}
      {(showDocumentDetails || localShowDocumentDetails) && (
        <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 text-green-800 px-6 py-4 rounded-xl flex items-center gap-3 shadow-sm animate-in fade-in slide-in-from-top-2 duration-300">
          <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center flex-shrink-0">
            <Check className="w-5 h-5 text-white" />
          </div>
          <span style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 500 }}>Data Fetched Successfully</span>
        </div>
      )}

      {/* File Details Table */}
      {showFileDetails && (
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl border border-blue-200 shadow-sm overflow-hidden">
          {/* Delete Confirmation Popup Removed */}
          <div className="px-6 py-4 flex justify-between items-center bg-white/50 backdrop-blur-sm border-b border-blue-200">
            <h4 className="mb-0 text-sm" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600 }}>
              File Details <span className="text-blue-600">({fileDetails.length})</span>
            </h4>
            <button
              onClick={() => setIsFileDetailsCollapsed(!isFileDetailsCollapsed)}
              className="p-2 hover:bg-white rounded-lg transition-all duration-200"
            >
              {isFileDetailsCollapsed ? <ChevronDown className="w-5 h-5" /> : <ChevronUp className="w-5 h-5" />}
            </button>
          </div>

          {!isFileDetailsCollapsed && (
            <div className="p-6">
              <div className="bg-white rounded-xl overflow-hidden shadow-sm border border-slate-200">
                <table className="w-full text-sm">
                  <thead className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
                    <tr>
                      <th className="px-4 py-3.5 text-left" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600 }}>ORDER ID</th>
                      <th className="px-4 py-3.5 text-left" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600 }}>UPLOAD_DATE</th>
                      <th className="px-4 py-3.5 text-left" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600 }}>DOCUMENT_TYPE</th>
                      <th className="px-4 py-3.5 text-left" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600 }}>FILE_NAME</th>
                      <th className="px-4 py-3.5 text-left" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600 }}>WDR_NO</th>
                      <th className="px-4 py-3.5 text-center w-20" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600 }}>ACTION</th>
                    </tr>
                  </thead>
                  <tbody>
                    {fileDetails.length > 0 ? (
                      fileDetails.map((file: any, idx: number) => (
                        <tr key={idx} className="bg-white hover:bg-slate-50 transition-colors border-b border-slate-100">
                          <td className="px-4 py-4">
                            <span className="px-3 py-1.5 bg-blue-100 text-blue-700 rounded-lg text-xs" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600 }}>
                              {file.ORDER_ID || file.orderId || manualOrderId}
                            </span>
                          </td>
                          <td className="px-4 py-4">{file.FILE_ID || file.UPLOAD_DATE || '-'}</td>
                          <td className="px-4 py-4">{file.DOCUMENT_TYPE || file.DOCUMENT_TYPE || '-'}</td>
                          <td className="px-4 py-4">
                            <a
                              href={`${API_BASE.replace('/api', '')}/luxsh-sat/${file.FILE_NAME || file.fileName || file.product || ''}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-600 hover:text-blue-800 hover:underline font-medium transition-colors"
                            >
                              {file.FILE_NAME || file.fileName || file.PRODUCT || file.product || '-'}
                            </a>
                          </td>
                          <td className="px-4 py-4">{file.WDR_NO || file.wdrNo || manualWdrNo || '-'}</td>
                          <td className="px-4 py-4 text-center">
                            <button
                              className="p-2.5 border border-red-300 rounded-lg hover:bg-red-50 transition-all duration-200 group"
                              onClick={() => confirmDeleteFile(idx)}
                            >
                              <Trash2 className="w-4 h-4 text-red-500 group-hover:scale-110 transition-transform" />
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr className="bg-white">
                        <td colSpan={6} className="px-4 py-4 text-center text-slate-500">No file details available</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Document Details */}
      {(showDocumentDetails || localShowDocumentDetails) && (
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
          {/* Delete Confirmation Popup for Document Line Removed */}
          <div className="px-6 py-5 bg-gradient-to-r from-slate-50 to-blue-50 border-b border-slate-200 flex justify-between items-center">
            <div className="flex items-center gap-4">
              <h3 className="mb-0">Document Details</h3>
              <div className="px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl shadow-md" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 500 }}>
                Total Items: <span style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 700 }}>{documentLines.length}</span>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleAddLine}
                className="p-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl hover:from-green-600 hover:to-emerald-600 transition-all duration-200 shadow-md hover:shadow-lg"
                title="Add Row"
              >
                <Plus className="w-5 h-5" />
              </button>

              {/* <button 
                onClick={() => setDocumentLines(originalDocumentLines)}
                className="p-3 bg-slate-200 text-slate-700 rounded-xl hover:bg-slate-300 transition-all duration-200"
                title="Refresh"
              >
                <RefreshCw className="w-5 h-5" />
              </button> */}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gradient-to-r from-slate-700 to-slate-800 text-white">
                <tr>
                  <th className="px-4 py-3.5 text-left" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600 }}>PRODUCT DESCRIPTION</th>
                  <th className="px-4 py-3.5 text-left" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600 }}>PACK SIZE</th>
                  <th className="px-4 py-3.5 text-left" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600 }}>QUANTITY</th>
                  <th className="px-4 py-3.5 text-left" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600 }}>BATCH</th>
                  <th className="px-4 py-3.5 text-left" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600 }}>EXPIRY DATE</th>
                  <th className="px-4 py-3.5 text-center" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600 }}>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {documentLines.map((line, idx) => (
                  <tr key={line.id} className={`${idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'} hover:bg-blue-50 transition-colors`}>
                    <td className="px-4 py-3">
                      <div className="relative">
                        <input
                          value={line.productDescription}
                          onChange={(e) => handleLineChange(line.id, 'productDescription', e.target.value)}
                          placeholder="PRODUCT DESCRIPTION*"
                          className={`w-full px-3 py-2.5 pr-10 border rounded-lg text-sm transition-all focus:outline-none focus:ring-2 ${line.productDescription
                            ? 'border-emerald-300 bg-emerald-50/50 focus:ring-emerald-500'
                            : 'border-slate-300 focus:ring-blue-500'
                            }`}
                        />
                        {line.productDescription && (
                          <div className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 bg-green-100 rounded-full flex items-center justify-center">
                            <Check className="w-3 h-3 text-green-600" />
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="relative">
                        <input
                          value={line.packSize}
                          onChange={(e) => handleLineChange(line.id, 'packSize', e.target.value)}
                          placeholder="PACK SIZE*"
                          className="w-full px-3 py-2.5 pr-10 border border-emerald-300 rounded-lg text-sm bg-emerald-50/50 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                        />
                        {line.packSize && (
                          <div className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 bg-green-100 rounded-full flex items-center justify-center">
                            <Check className="w-3 h-3 text-green-600" />
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="relative">
                        <input
                          value={line.quantity}
                          onChange={(e) => handleLineChange(line.id, 'quantity', e.target.value)}
                          placeholder="QUANTITY*"
                          className="w-full px-3 py-2.5 pr-10 border border-emerald-300 rounded-lg text-sm bg-emerald-50/50 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                        />
                        {line.quantity && (
                          <div className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 bg-green-100 rounded-full flex items-center justify-center">
                            <Check className="w-3 h-3 text-green-600" />
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="relative">
                        <input
                          value={line.batch}
                          onChange={(e) => handleLineChange(line.id, 'batch', e.target.value)}
                          placeholder="BATCH*"
                          className="w-full px-3 py-2.5 pr-10 border border-emerald-300 rounded-lg text-sm bg-emerald-50/50 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                        />
                        {line.batch && (
                          <div className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 bg-green-100 rounded-full flex items-center justify-center">
                            <Check className="w-3 h-3 text-green-600" />
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="relative">
                        <input
                          value={line.expiryDate}
                          onChange={(e) => handleLineChange(line.id, 'expiryDate', e.target.value)}
                          placeholder="dd/MM/yyyy"
                          className={`w-full px-3 py-2.5 pr-10 border rounded-lg text-sm transition-all focus:outline-none focus:ring-2 ${line.expiryDate
                            ? 'border-emerald-300 bg-emerald-50/50 focus:ring-emerald-500'
                            : 'border-slate-300 focus:ring-blue-500'
                            }`}
                        />
                        {line.expiryDate && (
                          <div className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 bg-green-100 rounded-full flex items-center justify-center">
                            <Check className="w-3 h-3 text-green-600" />
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        className="p-2.5 border border-red-300 rounded-lg hover:bg-red-50 transition-all duration-200 group"
                        onClick={() => confirmDeleteLine(idx)}
                      >
                        <Trash2 className="w-4 h-4 text-red-500 group-hover:scale-110 transition-transform" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="px-6 py-5 bg-slate-50 border-t border-slate-200 flex justify-end gap-4">
            <button
              onClick={handleAddDetails}
              className="px-8 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl hover:from-green-600 hover:to-emerald-600 transition-all duration-200 shadow-lg hover:shadow-xl flex items-center gap-2"
              style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 500 }}
            >
              <Check className="w-5 h-5" />
              Save Changes
            </button>
            <button
              onClick={handleCancelDocuments}
              className="px-8 py-3 bg-slate-200 text-slate-700 rounded-xl hover:bg-slate-300 transition-all duration-200"
              style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 500 }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
// ...existing code...
