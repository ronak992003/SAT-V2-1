import { useState } from 'react';
import { toast } from 'sonner';
import { apiRequest } from '../apiClient';
import { FileCheck, Search, Check, FileText, Trash2, ChevronDown } from 'lucide-react';
import { useConfirmDialog } from '../../shared/components/ConfirmDialog';

import { CorrectedStockItem, PalletBoxData as PalletBoxRow } from '../../types';

interface ViewCorrectedStockProps {
  correctedOrderId: string;
  setCorrectedOrderId: (value: string) => void;
  correctedWdrNo: string;
  setCorrectedWdrNo: (value: string) => void;
  showCorrectedDropdown: boolean;
  setShowCorrectedDropdown: (value: boolean) => void;
  showCorrectedDetails: boolean;
  setShowCorrectedDetails: (value: boolean) => void;
  correctedStockData: CorrectedStockItem[];
  setCorrectedStockData: (value: CorrectedStockItem[]) => void;
  expandedCorrectedRows: number[];
  setExpandedCorrectedRows: (value: number[]) => void;
  correctedPalletBoxData: { [key: number]: PalletBoxRow[] };
  handleCorrectedOrderChange: (value: string) => void;
}

export function ViewCorrectedStock({
  correctedOrderId,
  // setCorrectedOrderId,
  correctedWdrNo,
  setCorrectedWdrNo,
  // showCorrectedDropdown,
  setShowCorrectedDropdown,
  showCorrectedDetails,
  setShowCorrectedDetails,
  correctedStockData,
  setCorrectedStockData,
  expandedCorrectedRows,
  setExpandedCorrectedRows,
  correctedPalletBoxData,
  handleCorrectedOrderChange,
}: ViewCorrectedStockProps) {

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { confirm, ConfirmDialogComponent } = useConfirmDialog();

  // If you want to support dynamic order options, fetch from API or parent props
  // const filteredCorrectedOptions: string[] = [];

  // API call for View Details
  const handleViewCorrectedDetails = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        order_id: correctedOrderId,
        wdr_no: correctedWdrNo,
      });
      const data = await apiRequest<any>(`/view_stock_check/?${params.toString()}`);

      const items = data?.files ||
        data?.['Added Data'] ||
        data?.doc ||
        data?.data ||
        data?.results ||
        data?.items ||
        data?.stock_details ||
        data?.['Corrected Stock Items'] ||
        (Array.isArray(data) ? data : []);

      const mappedData: CorrectedStockItem[] = items.map((r: any, idx: number) => ({
        id: idx + 1, // Keep a numeric ID for UI keying
        lineId: r.LINE_ID || r.line_id || r.id || r.ID || '',
        fileId: r.FILE_ID || r.file_id || '',
        orderId: r.ORDER_ID || r.order_id || r.orderId || correctedOrderId || '',
        productDescription: r.PRODUCT_DESCRIPTION || r.product_description || r.productDescription || r.PRODUCT || r.product || '',
        batch: r.BATCH || r.batch || '',
        expiryDate: r.EXPIRY_DATE || r.expiry_date || r.expiryDate || '',
        missing: Number(r.MISSING || r.missing || 0),
        damaged: Number(r.DAMAGED || r.damaged || 0),
        others: Number(r.OTHERS || r.others || 0),
        surplus: Number(r.SURPLUS || r.surplus || 0),
        expectedQuantity: Number(r.EXPECTED_QUANTITY || r.expected_quantity || r.expectedQuantity || r.QUANTITY || r.quantity || 0),
        receivedQuantity: Number(r.RECEIVED_QUANTITY || r.received_quantity || r.receivedQuantity || 0),
        remark: r.REMARK || r.remark || '',
        referenceNo: r.REFERENCE_NO || r.reference_no || r.referenceNo || '',
        wgrNo: r.WGR_NO || r.wgr_no || r.wgrNo || '',
        referenceNo2: r.REFERENCE_NO2 || r.reference_no2 || r.referenceNo2 || ''
      }));

      setCorrectedStockData(mappedData);
      setShowCorrectedDetails(true);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch corrected stock');
    } finally {
      setLoading(false);
    }
  };


  // API call for Delete
  const handleDeleteCorrectedRow = async (uiId: number) => {
    const itemToDelete = correctedStockData.find(item => item.id === uiId);
    if (!itemToDelete) return;

    setLoading(true);
    setError(null);
    try {
      const payload = {
        order_id: correctedOrderId,
        wdr_no: correctedWdrNo,
        manual_input: [{ line_id: itemToDelete.lineId }],
      };

      const response: any = await apiRequest('/delete_corrected_stock/', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      // If the API returns the updated list, use it.
      // Otherwise, filter the local state manually.
      const items = response?.files ||
        response?.['Added Data'] ||
        response?.doc ||
        response?.data ||
        response?.results ||
        response?.items ||
        response?.stock_details ||
        response?.['Corrected Stock Items'] ||
        (Array.isArray(response) ? response : null);

      if (items && Array.isArray(items) && items.length > 0) {
        const mappedData: CorrectedStockItem[] = items.map((r: any, idx: number) => ({
          id: idx + 1,
          lineId: r.LINE_ID || r.line_id || r.id || r.ID || '',
          fileId: r.FILE_ID || r.file_id || '',
          orderId: r.ORDER_ID || r.order_id || r.orderId || correctedOrderId || '',
          productDescription: r.PRODUCT_DESCRIPTION || r.product_description || r.productDescription || r.PRODUCT || r.product || '',
          batch: r.BATCH || r.batch || '',
          expiryDate: r.EXPIRY_DATE || r.expiry_date || r.expiryDate || '',
          missing: Number(r.MISSING || r.missing || 0),
          damaged: Number(r.DAMAGED || r.damaged || 0),
          others: Number(r.OTHERS || r.others || 0),
          surplus: Number(r.SURPLUS || r.surplus || 0),
          expectedQuantity: Number(r.EXPECTED_QUANTITY || r.expected_quantity || r.expectedQuantity || r.QUANTITY || r.quantity || 0),
          receivedQuantity: Number(r.RECEIVED_QUANTITY || r.received_quantity || r.receivedQuantity || 0),
          remark: r.REMARK || r.remark || '',
          referenceNo: r.REFERENCE_NO || r.reference_no || r.referenceNo || '',
          wgrNo: r.WGR_NO || r.wgr_no || r.wgrNo || '',
          referenceNo2: r.REFERENCE_NO2 || r.reference_no2 || r.referenceNo2 || ''
        }));
        setCorrectedStockData(mappedData);
      } else {
        // Fallback: manually filter out the deleted item from local state
        setCorrectedStockData(correctedStockData.filter(item => item.id !== uiId));
      }

      const successMsg = response?.msg || response?.message || 'Record deleted successfully';
      toast.success(successMsg);

    } catch (err: any) {
      setError(err.message || 'Failed to delete corrected stock row');
    } finally {
      setLoading(false);
    }
  };

  const confirmDeleteRow = (lineId: number) => {
    confirm(
      'Delete Record',
      'Are you sure you want to delete this corrected stock record? This action cannot be undone.',
      () => handleDeleteCorrectedRow(lineId),
      'destructive'
    );
  };

  const toggleCorrectedRowExpansion = (id: number) => {
    setExpandedCorrectedRows(
      expandedCorrectedRows.includes(id) ? expandedCorrectedRows.filter(rowId => rowId !== id) : [...expandedCorrectedRows, id]
    );
  };

  const calculateRowTotal = (row: PalletBoxRow) => {
    const boxTotal = (row.boxes || 0) * (row.boxCount || 0);
    const palletTotal = (row.pallets || 0) * (row.palletCount || 0);
    return boxTotal + palletTotal;
  };

  return (
    <div className="space-y-6">
      {ConfirmDialogComponent}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center shadow-lg">
          <FileCheck className="w-6 h-6 text-white" />
        </div>
        <div>
          <h3 className="mb-0">View Corrected Stock</h3>
          <p className="text-sm text-slate-600 mt-1">Review stock corrections and updates</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="flex flex-col">
            <label className="text-sm mb-2 text-slate-700" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 500 }}>Order ID</label>
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
              <input
                value={correctedOrderId}
                onChange={(e) => handleCorrectedOrderChange(e.target.value)}
                onFocus={() => setShowCorrectedDropdown(true)}
                placeholder="Search Order ID"
                className="w-full pl-12 pr-12 py-3 border border-slate-300 rounded-xl cursor-pointer bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
              {correctedOrderId && (
                <div className="absolute right-4 top-1/2 -translate-y-1/2 w-6 h-6 bg-green-100 rounded-full flex items-center justify-center">
                  <Check className="w-4 h-4 text-green-600" />
                </div>
              )}
            </div>
          </div>







          <div className="flex flex-col">
            <label className="text-sm mb-2 text-slate-700" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 500 }}>W/D/R No</label>
            <div className="relative">
              <input
                value={correctedWdrNo}
                onChange={(e) => setCorrectedWdrNo(e.target.value)}
                placeholder="Auto-filled"
                className="w-full px-4 py-3 border border-slate-300 rounded-xl bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
              {correctedWdrNo && (
                <div className="absolute right-4 top-1/2 -translate-y-1/2 w-6 h-6 bg-green-100 rounded-full flex items-center justify-center">
                  <Check className="w-4 h-4 text-green-600" />
                </div>
              )}
            </div>
          </div>

        </div>

        <button
          onClick={handleViewCorrectedDetails}
          className="mt-8 px-8 py-3.5 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-60"
          style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 500 }}
          disabled={loading}
        >
          {loading ? 'Loading...' : 'View Details'}
        </button>
        {error && <div className="text-red-600 mt-2">{error}</div>}
      </div>

      {/* Corrected Stock Details Table */}
      {showCorrectedDetails && (
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden mt-6">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4 flex justify-between items-center">
            <h3 className="mb-0 text-white">Corrected Stock Details</h3>
            <div className="flex items-center gap-4">
              <div className="px-4 py-2 bg-white/20 backdrop-blur-sm rounded-lg border border-white/30">
                <span className="text-sm text-white" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 500 }}>
                  Total Items: <span style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 700 }}>{correctedStockData.length}</span>
                </span>
              </div>
              <button className="flex items-center gap-2 px-4 py-2 bg-white text-blue-600 rounded-lg hover:bg-blue-50 transition-colors shadow-md">
                <FileText className="w-4 h-4" />
                <span style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600, fontSize: '13px' }}>Download Excel</span>
              </button>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full">
              {/* Table Header */}
              <thead>
                <tr className="bg-gradient-to-r from-blue-600 to-blue-700">
                  <th className="px-4 py-3 text-left text-white border-r border-blue-500" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600, fontSize: '13px', width: '40px' }}></th>
                  <th className="px-4 py-3 text-left text-white border-r border-blue-500" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600, fontSize: '13px', width: '120px' }}>ORDER ID</th>
                  <th className="px-4 py-3 text-left text-white border-r border-blue-500" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600, fontSize: '13px', minWidth: '200px' }}>PRODUCT DESCRIPTION</th>
                  <th className="px-4 py-3 text-center text-white border-r border-blue-500" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600, fontSize: '13px', width: '100px' }}>BATCH</th>
                  <th className="px-4 py-3 text-center text-white border-r border-blue-500" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600, fontSize: '13px', width: '120px' }}>EXPIRY DATE</th>
                  <th className="px-4 py-3 text-center text-white border-r border-blue-500" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600, fontSize: '13px', width: '90px' }}>MISSING</th>
                  <th className="px-4 py-3 text-center text-white border-r border-blue-500" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600, fontSize: '13px', width: '90px' }}>DAMAGED</th>
                  <th className="px-4 py-3 text-center text-white border-r border-blue-500" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600, fontSize: '13px', width: '90px' }}>OTHERS</th>
                  <th className="px-4 py-3 text-center text-white border-r border-blue-500" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600, fontSize: '13px', width: '90px' }}>SURPLUS</th>
                  <th className="px-4 py-3 text-center text-white border-r border-blue-500" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600, fontSize: '13px', width: '130px' }}>EXPECTED QUANTITY</th>
                  <th className="px-4 py-3 text-center text-white border-r border-blue-500" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600, fontSize: '13px', width: '130px' }}>RECEIVED QUANTITY</th>
                  <th className="px-4 py-3 text-left text-white border-r border-blue-500" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600, fontSize: '13px', width: '100px' }}>REMARK</th>
                  <th className="px-4 py-3 text-center text-white border-r border-blue-500" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600, fontSize: '13px', width: '120px' }}>REFERENCE NO</th>
                  <th className="px-4 py-3 text-center text-white border-r border-blue-500" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600, fontSize: '13px', width: '100px' }}>WGR NO</th>
                  <th className="px-4 py-3 text-center text-white border-r border-blue-500" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600, fontSize: '13px', width: '120px' }}>REFERENCE NO</th>
                  <th className="px-4 py-3 text-center text-white" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600, fontSize: '13px', width: '60px' }}></th>
                </tr>
              </thead>

              {/* Table Body */}
              <tbody>
                {correctedStockData.map((row) => {
                  const mainRow = (
                    <tr key={`row-${row.id}`} className="border-b border-slate-200 bg-white hover:bg-slate-50 transition-colors">
                      {/* Expand Icon */}
                      <td className="px-4 py-3 border-r border-slate-200 text-center">
                        <button
                          onClick={() => toggleCorrectedRowExpansion(row.id)}
                          className={`w-8 h-8 flex items-center justify-center rounded-lg transition-all ${expandedCorrectedRows.includes(row.id)
                            ? 'bg-blue-500 hover:bg-blue-600'
                            : 'bg-blue-100 hover:bg-blue-200'
                            }`}
                        >
                          <ChevronDown className={`w-4 h-4 transition-transform ${expandedCorrectedRows.includes(row.id)
                            ? 'rotate-180 text-white'
                            : 'text-blue-600'
                            }`} />
                        </button>
                      </td>

                      {/* Order ID */}
                      <td className="px-4 py-3 border-r border-slate-200">
                        <div style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600, fontSize: '14px' }}>
                          {row.orderId}
                        </div>
                      </td>

                      {/* Product Description */}
                      <td className="px-4 py-3 border-r border-slate-200">
                        <div style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600, fontSize: '14px' }}>
                          {row.productDescription}
                        </div>
                      </td>

                      {/* Batch */}
                      <td className="px-4 py-3 border-r border-slate-200 text-center">
                        <div style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600, fontSize: '14px' }}>
                          {row.batch}
                        </div>
                      </td>

                      {/* Expiry Date */}
                      <td className="px-4 py-3 border-r border-slate-200 text-center">
                        <div style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 500, fontSize: '14px' }}>
                          {row.expiryDate}
                        </div>
                      </td>

                      {/* Missing */}
                      <td className="px-4 py-3 border-r border-slate-200 text-center">
                        <div style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 500, fontSize: '14px' }}>
                          {row.missing}
                        </div>
                      </td>

                      {/* Damaged */}
                      <td className="px-4 py-3 border-r border-slate-200 text-center">
                        <div style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 500, fontSize: '14px' }}>
                          {row.damaged}
                        </div>
                      </td>

                      {/* Others */}
                      <td className="px-4 py-3 border-r border-slate-200 text-center">
                        <div style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 500, fontSize: '14px' }}>
                          {row.others}
                        </div>
                      </td>

                      {/* Surplus */}
                      <td className="px-4 py-3 border-r border-slate-200 text-center">
                        <div style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 500, fontSize: '14px' }}>
                          {row.surplus}
                        </div>
                      </td>

                      {/* Expected Quantity */}
                      <td className="px-4 py-3 border-r border-slate-200 text-center">
                        <div style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600, fontSize: '14px' }}>
                          {row.expectedQuantity}
                        </div>
                      </td>

                      {/* Received Quantity */}
                      <td className="px-4 py-3 border-r border-slate-200 text-center">
                        <div style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600, fontSize: '14px' }}>
                          {row.receivedQuantity}
                        </div>
                      </td>

                      {/* Remark */}
                      <td className="px-4 py-3 border-r border-slate-200">
                        <div style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 500, fontSize: '14px' }}>
                          {row.remark}
                        </div>
                      </td>

                      {/* Reference No */}
                      <td className="px-4 py-3 border-r border-slate-200 text-center">
                        <div style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 500, fontSize: '14px' }}>
                          {row.referenceNo}
                        </div>
                      </td>

                      {/* WGR No */}
                      <td className="px-4 py-3 border-r border-slate-200 text-center">
                        <div style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 500, fontSize: '14px' }}>
                          {row.wgrNo}
                        </div>
                      </td>

                      {/* Reference No 2 */}
                      <td className="px-4 py-3 border-r border-slate-200 text-center">
                        <div style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 500, fontSize: '14px' }}>
                          {row.referenceNo2}
                        </div>
                      </td>

                      {/* Delete Button */}
                      <td className="px-4 py-3 text-center">
                        <button
                          onClick={() => confirmDeleteRow(row.id)}
                          className="w-10 h-10 flex items-center justify-center rounded-lg bg-red-100 hover:bg-red-200 transition-colors mx-auto"
                        >
                          <Trash2 className="w-5 h-5 text-red-600" />
                        </button>
                      </td>
                    </tr>
                  );

                  const expandedRow = expandedCorrectedRows.includes(row.id) && (
                    <tr key={`expanded-${row.id}`}>
                      <td colSpan={16} className="p-0">
                        <div className="bg-blue-50 p-4 border-b border-slate-200">
                          {/* Pallet/Box Tracking Table */}
                          <div className="bg-white rounded-lg shadow-sm overflow-hidden">
                            <table className="w-full">
                              <thead>
                                <tr className="bg-gradient-to-r from-blue-500 to-blue-600">
                                  <th className="px-4 py-3 text-left text-white" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600, fontSize: '13px', width: '25%' }}>Boxes</th>
                                  <th className="px-4 py-3 text-center text-white" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600, fontSize: '13px', width: '20%' }}>Count</th>
                                  <th className="px-4 py-3 text-left text-white" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600, fontSize: '13px', width: '25%' }}>Pallets</th>
                                  <th className="px-4 py-3 text-center text-white" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600, fontSize: '13px', width: '20%' }}>Count</th>
                                  <th className="px-4 py-3 text-right text-white" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600, fontSize: '13px', width: '10%' }}>Total Per Pallet/Box</th>
                                </tr>
                              </thead>
                              <tbody>
                                {(correctedPalletBoxData[row.id] || []).map((pbRow) => (
                                  <tr key={pbRow.id} className="border-b border-slate-200">
                                    <td className="px-4 py-2">
                                      <div className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 500, fontSize: '14px' }}>
                                        {pbRow.boxes}
                                      </div>
                                    </td>
                                    <td className="px-4 py-2">
                                      <div className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-center" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 500, fontSize: '14px' }}>
                                        {pbRow.boxCount}
                                      </div>
                                    </td>
                                    <td className="px-4 py-2">
                                      <div className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 500, fontSize: '14px' }}>
                                        {pbRow.pallets}
                                      </div>
                                    </td>
                                    <td className="px-4 py-2">
                                      <div className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-center" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 500, fontSize: '14px' }}>
                                        {pbRow.palletCount}
                                      </div>
                                    </td>
                                    <td className="px-4 py-2 text-right">
                                      <span style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600, fontSize: '14px' }}>
                                        {calculateRowTotal(pbRow)}
                                      </span>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>

                          {/* Total Display */}
                          <div className="mt-3 text-right">
                            <span className="text-sm text-slate-600" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 500 }}>
                              Total:
                            </span>
                            <span className="ml-2 px-3 py-1 bg-blue-100 text-blue-700 rounded-lg" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 700, fontSize: '15px' }}>
                              {(correctedPalletBoxData[row.id] || []).reduce((sum, pbRow) => sum + calculateRowTotal(pbRow), 0)}
                            </span>
                          </div>
                        </div>
                      </td>
                    </tr>
                  );

                  return [mainRow, expandedRow].filter(Boolean);
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}


