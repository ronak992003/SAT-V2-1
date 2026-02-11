
import { BarChart3, Search, Check, FileText, Send } from 'lucide-react';

interface ComparisonReportProps {
  compareOrderId: string;
  setCompareOrderId: (value: string) => void;
  compareWdrNo: string;
  setCompareWdrNo: (value: string) => void;
  showCompareDropdown: boolean;
  setShowCompareDropdown: (value: boolean) => void;
  showComparisonReport: boolean;
  setShowComparisonReport: (value: boolean) => void;
  activeReportTab: 'comparison' | 'review' | 'discrepancy';
  setActiveReportTab: (value: 'comparison' | 'review' | 'discrepancy') => void;
  showWscSuccessMessage: boolean;
  setShowWscSuccessMessage: (value: boolean) => void;
  comparisonReportData: any[];
  reviewData: any[];
  discrepancyData: any[];
  handleCompareOrderChange: (value: string) => void;
  handleGenerateReport: () => void;
  handleSendToWsc: () => void;
  handleDownloadExcel: () => void;
}

export function ComparisonReport({
  compareOrderId,
  // setCompareOrderId,
  compareWdrNo,
  setCompareWdrNo,
  showCompareDropdown,
  setShowCompareDropdown,
  showComparisonReport,
  // setShowComparisonReport,
  activeReportTab,
  setActiveReportTab,
  showWscSuccessMessage,
  // setShowWscSuccessMessage,
  comparisonReportData,
  reviewData,
  discrepancyData,
  handleCompareOrderChange,
  handleGenerateReport,
  handleSendToWsc,
  handleDownloadExcel,
}: ComparisonReportProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center shadow-lg">
          <BarChart3 className="w-6 h-6 text-white" />
        </div>
        <div>
          <h3 className="mb-0">Comparison Report</h3>
          <p className="text-sm text-slate-600 mt-1">Generate and analyze comparison reports</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex flex-col">
            <label className="text-sm mb-2 text-slate-700" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 500 }}>Comparison Type</label>
            <select disabled className="w-full px-4 py-3 border border-slate-300 rounded-xl bg-slate-100 text-slate-500 appearance-none cursor-not-allowed shadow-sm">
              <option>Purchase Order/Delivery Note</option>
            </select>
          </div>

          <div className="flex flex-col">
            <label className="text-sm mb-2 text-slate-700" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 500 }}>Order ID</label>
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
              <input
                value={compareOrderId}
                onChange={(e) => handleCompareOrderChange(e.target.value)}
                onFocus={() => setShowCompareDropdown(true)}
                placeholder="Search Order ID"
                className="w-full pl-12 pr-12 py-3 border border-slate-300 rounded-xl cursor-pointer bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
              {compareOrderId && (
                <div className="absolute right-4 top-1/2 -translate-y-1/2 w-6 h-6 bg-green-100 rounded-full flex items-center justify-center">
                  <Check className="w-4 h-4 text-green-600" />
                </div>
              )}
              {showCompareDropdown && (
                <ul className="absolute top-full left-0 right-0 bg-white border border-slate-300 rounded-xl max-h-[200px] overflow-y-auto shadow-xl z-20 mt-2">
                  {/* No static dropdown options. Pass options as props if needed. */}
                </ul>
              )}
            </div>
          </div>

          <div className="flex flex-col">
            <label className="text-sm mb-2 text-slate-700" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 500 }}>W/D/R No</label>
            <div className="relative">
              <input
                value={compareWdrNo}
                onChange={(e) => setCompareWdrNo(e.target.value)}
                placeholder="Auto-filled"
                className="w-full px-4 py-3 border border-slate-300 rounded-xl bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
              {compareWdrNo && (
                <div className="absolute right-4 top-1/2 -translate-y-1/2 w-6 h-6 bg-green-100 rounded-full flex items-center justify-center">
                  <Check className="w-4 h-4 text-green-600" />
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex gap-4 justify-start">
          <button
            onClick={handleGenerateReport}
            className="mt-8 px-8 py-3.5 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-200 shadow-lg hover:shadow-xl"
            style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 500 }}
          >
            Generate Report
          </button>
        </div>
      </div>

      {/* Comparison Report Display - Tabbed Interface */}
      {showComparisonReport && (
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden mt-6">
          {/* Header with Buttons */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4 flex justify-between items-center">
            <h3 className="mb-0 text-white">Report Analysis</h3>
            <div className="flex items-center gap-4">
              <div className="px-4 py-2 bg-white/20 backdrop-blur-sm rounded-lg border border-white/30">
                <span className="text-sm text-white" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 500 }}>
                  Total Items: <span style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 700 }}>
                    {activeReportTab === 'comparison' ? comparisonReportData.length :
                      activeReportTab === 'review' ? reviewData.length :
                        discrepancyData.length}
                  </span>
                </span>
              </div>
              <button
                onClick={handleSendToWsc}
                className="flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-sm text-white border border-white/30 rounded-lg hover:bg-white/20 transition-colors shadow-md"
              >
                <Send className="w-4 h-4" />
                <span style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600, fontSize: '13px' }}>SEND TO WSC</span>
              </button>
              <button
                onClick={handleDownloadExcel}
                className="flex items-center gap-2 px-4 py-2 bg-white text-blue-600 rounded-lg hover:bg-blue-50 transition-colors shadow-md"
              >
                <FileText className="w-4 h-4" />
                <span style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600, fontSize: '13px' }}>Download Excel</span>
              </button>
            </div>
          </div>

          {/* Success Message */}
          {showWscSuccessMessage && (
            <div className="bg-green-50 border-l-4 border-green-500 px-6 py-4 flex items-center gap-3">
              <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                <Check className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1">
                <p className="text-green-800 mb-0" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600 }}>
                  Success!
                </p>
                <p className="text-green-700 text-sm mt-0.5" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
                  Data successfully sent to WSC

                </p>
              </div>
            </div>
          )}

          {/* Tabs */}
          <div className="flex border-b border-slate-200 bg-slate-50">
            <button
              onClick={() => setActiveReportTab('comparison')}
              className={`px-8 py-4 text-sm transition-all duration-200 relative ${activeReportTab === 'comparison'
                ? 'text-blue-600'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: activeReportTab === 'comparison' ? 600 : 500 }}
            >
              Comparison Report ({comparisonReportData.length})
              {activeReportTab === 'comparison' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600"></div>
              )}
            </button>
            <button
              onClick={() => setActiveReportTab('review')}
              className={`px-8 py-4 text-sm transition-all duration-200 relative ${activeReportTab === 'review'
                ? 'text-blue-600'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: activeReportTab === 'review' ? 600 : 500 }}
            >
              Review Data ({reviewData.length})
              {activeReportTab === 'review' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600"></div>
              )}
            </button>
            <button
              onClick={() => setActiveReportTab('discrepancy')}
              className={`px-8 py-4 text-sm transition-all duration-200 relative ${activeReportTab === 'discrepancy'
                ? 'text-blue-600'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: activeReportTab === 'discrepancy' ? 600 : 500 }}
            >
              Discrepancy Report ({discrepancyData.length})
              {activeReportTab === 'discrepancy' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600"></div>
              )}
            </button>
          </div>

          {/* Tab Content */}
          <div className="overflow-x-auto">
            {/* Comparison Report Tab */}
            {activeReportTab === 'comparison' && (
              <table className="w-full">
                <thead>
                  <tr className="bg-blue-600">
                    <th className="px-6 py-4 text-left text-white text-sm uppercase tracking-wider" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600 }}>ORDER ID</th>
                    <th className="px-6 py-4 text-left text-white text-sm uppercase tracking-wider" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600 }}>PO PRODUCT DESC</th>
                    <th className="px-6 py-4 text-left text-white text-sm uppercase tracking-wider" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600 }}>PO QTY</th>
                    <th className="px-6 py-4 text-left text-white text-sm uppercase tracking-wider" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600 }}>DN PRODUCT DESC</th>
                    <th className="px-6 py-4 text-left text-white text-sm uppercase tracking-wider" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600 }}>DN QTY</th>
                    <th className="px-6 py-4 text-left text-white text-sm uppercase tracking-wider" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600 }}>QTY DIFF</th>
                    <th className="px-6 py-4 text-left text-white text-sm uppercase tracking-wider" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600 }}>WDR NO</th>
                    <th className="px-6 py-4 text-left text-white text-sm uppercase tracking-wider" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600 }}>REFERENCE NO</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-200">
                  {comparisonReportData.map((row, index) => (
                    <tr key={index} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 text-sm text-slate-900">{row.order_id || row.ORDER_ID || row.orderId || '-'}</td>
                      <td className="px-6 py-4 text-sm text-slate-900">{row.po_product_desc || row.PO_PRODUCT_DESC || row.poProductDesc || '-'}</td>
                      <td className="px-6 py-4 text-sm text-slate-900">{row.po_qty || row.PO_QTY || row.poQty || '-'}</td>
                      <td className="px-6 py-4 text-sm text-slate-900">{row.dn_product_desc || row.DN_PRODUCT_DESC || row.dnProductDesc || '-'}</td>
                      <td className="px-6 py-4 text-sm text-slate-900">{row.dn_qty || row.DN_QTY || row.dnQty || '-'}</td>
                      <td className="px-6 py-4 text-sm text-slate-900">{row.qty_diff || row.QTY_DIFF || row.qtyDiff || '-'}</td>
                      <td className="px-6 py-4 text-sm text-slate-900">{row.wdr_no || row.WDR_NO || row.wdrNo || '-'}</td>
                      <td className="px-6 py-4 text-sm text-slate-900">{row.reference_no || row.REFERENCE_NO || row.referenceNo || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {/* Review Data Tab */}
            {activeReportTab === 'review' && (
              <table className="w-full">
                <thead>
                  <tr className="bg-blue-600">
                    <th className="px-6 py-4 text-left text-white text-sm uppercase tracking-wider" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600 }}>ORDER ID</th>
                    <th className="px-6 py-4 text-left text-white text-sm uppercase tracking-wider" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600 }}>PRODUCT DESCRIPTION</th>
                    <th className="px-6 py-4 text-left text-white text-sm uppercase tracking-wider" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600 }}>QUANTITY</th>
                    <th className="px-6 py-4 text-left text-white text-sm uppercase tracking-wider" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600 }}>BATCH</th>
                    <th className="px-6 py-4 text-left text-white text-sm uppercase tracking-wider" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600 }}>EXPIRY DATE</th>
                    <th className="px-6 py-4 text-left text-white text-sm uppercase tracking-wider" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600 }}>WDR NO</th>
                    <th className="px-6 py-4 text-left text-white text-sm uppercase tracking-wider" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600 }}>REFERENCE NO</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-200">
                  {reviewData.map((row, index) => (
                    <tr key={index} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 text-sm text-slate-900">{row.order_id || row.ORDER_ID || row.orderId || '-'}</td>
                      <td className="px-6 py-4 text-sm text-slate-900">{row.product_description || row.PRODUCT_DESCRIPTION || row.productDescription || '-'}</td>
                      <td className="px-6 py-4 text-sm text-slate-900">{row.quantity || row.QUANTITY || row.qty || '-'}</td>
                      <td className="px-6 py-4 text-sm text-slate-900">{row.batch || row.BATCH || '-'}</td>
                      <td className="px-6 py-4 text-sm text-slate-900">{row.expiry_date || row.EXPIRY_DATE || row.expiryDate || '-'}</td>
                      <td className="px-6 py-4 text-sm text-slate-900">{row.wdr_no || row.WDR_NO || row.wdrNo || '-'}</td>
                      <td className="px-6 py-4 text-sm text-slate-900">{row.reference_no || row.REFERENCE_NO || row.referenceNo || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {/* Discrepancy Report Tab */}
            {activeReportTab === 'discrepancy' && (
              <table className="w-full">
                <thead>
                  <tr className="bg-blue-600">
                    <th className="px-6 py-4 text-left text-white text-sm uppercase tracking-wider" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600 }}>ORDER ID</th>
                    <th className="px-6 py-4 text-left text-white text-sm uppercase tracking-wider" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600 }}>PO PRODUCT DESC</th>
                    <th className="px-6 py-4 text-left text-white text-sm uppercase tracking-wider" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600 }}>PO QTY</th>
                    <th className="px-6 py-4 text-left text-white text-sm uppercase tracking-wider" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600 }}>DN PRODUCT DESC</th>
                    <th className="px-6 py-4 text-left text-white text-sm uppercase tracking-wider" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600 }}>DN QTY</th>
                    <th className="px-6 py-4 text-left text-white text-sm uppercase tracking-wider" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600 }}>QTY DIFF</th>
                    <th className="px-6 py-4 text-left text-white text-sm uppercase tracking-wider" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600 }}>WDR NO</th>
                    <th className="px-6 py-4 text-left text-white text-sm uppercase tracking-wider" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600 }}>REFERENCE NO</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-200">
                  {discrepancyData.map((row, index) => (
                    <tr key={index} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 text-sm text-slate-900">{row.order_id || row.ORDER_ID || row.orderId || '-'}</td>
                      <td className="px-6 py-4 text-sm text-slate-900">{row.po_product_desc || row.PO_PRODUCT_DESC || row.poProductDesc || '-'}</td>
                      <td className="px-6 py-4 text-sm text-slate-900">{row.po_qty || row.PO_QTY || row.poQty || '-'}</td>
                      <td className="px-6 py-4 text-sm text-slate-900">{row.dn_product_desc || row.DN_PRODUCT_DESC || row.dnProductDesc || '-'}</td>
                      <td className="px-6 py-4 text-sm text-slate-900">{row.dn_qty || row.DN_QTY || row.dnQty || '-'}</td>
                      <td className="px-6 py-4 text-sm text-slate-900">{row.qty_diff || row.QTY_DIFF || row.qtyDiff || '-'}</td>
                      <td className="px-6 py-4 text-sm text-slate-900">{row.wdr_no || row.WDR_NO || row.wdrNo || '-'}</td>
                      <td className="px-6 py-4 text-sm text-slate-900">{row.reference_no || row.REFERENCE_NO || row.referenceNo || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
