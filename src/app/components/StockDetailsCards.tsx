import React from 'react';
import { Check, ChevronDown, ChevronUp, Plus, Trash2 } from 'lucide-react';

interface StockDetail {
  id: number;
  productDescription: string;
  quantity: number;
  batch: string;
  packSize: string;
  expiryDate: string;
  mappedPo: string;
  poItemName: string;
  missing: number;
  damaged: number;
  others: number;
  surplus: number;
  remark: string;
  confirmed: boolean;
}

interface PalletBoxRow {
  id: string;
  palletNo: string;
  boxNo: string;
  quantity: number;
}

interface StockDetailsCardsProps {
  stockDetailsData: StockDetail[];
  expandedRows: Set<number>;
  palletBoxData: { [key: number]: PalletBoxRow[] };
  poItemOptions: string[];
  handleStockDetailChange: (id: number, field: string, value: string | number) => void;
  handleConfirmRow: (id: number) => void;
  toggleRowExpansion: (id: number) => void;
  addPalletBoxRow: (rowId: number) => void;
  updatePalletBoxData: (rowId: number, boxId: string, field: string, value: string | number) => void;
  calculateRowTotal: (rowId: number) => number;
  deletePalletBoxRow: (rowId: number, boxId: string) => void;
}

export function StockDetailsCards({
  stockDetailsData,
  expandedRows,
  palletBoxData,
  poItemOptions,
  handleStockDetailChange,
  handleConfirmRow,
  toggleRowExpansion,
  addPalletBoxRow,
  updatePalletBoxData,
  calculateRowTotal,
  deletePalletBoxRow
}: StockDetailsCardsProps) {
  return (
    <div className="space-y-4">
      {stockDetailsData.map((row) => (
        <div
          key={row.id}
          className={`bg-white rounded-2xl shadow-lg border-2 transition-all duration-200 overflow-hidden ${
            row.confirmed
              ? 'border-green-400 bg-green-50/30'
              : 'border-slate-200 hover:border-blue-300 hover:shadow-xl'
          }`}
        >
          {/* Card Header */}
          <div className={`px-6 py-4 ${row.confirmed ? 'bg-green-100/50' : 'bg-slate-50'}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                  row.confirmed ? 'bg-green-500' : 'bg-blue-500'
                }`}>
                  <span className="text-white font-bold">#{row.id}</span>
                </div>
                <div>
                  <h4 className="font-semibold text-slate-900 mb-0.5">{row.productDescription}</h4>
                  <p className="text-sm text-slate-600">Batch: {row.batch} | Pack Size: {row.packSize}</p>
                </div>
              </div>
              <button
                onClick={() => handleConfirmRow(row.id)}
                className={`px-4 py-2 rounded-lg flex items-center gap-2 transition-all ${
                  row.confirmed
                    ? 'bg-green-500 text-white'
                    : 'bg-slate-200 text-slate-700 hover:bg-blue-500 hover:text-white'
                }`}
              >
                <Check className="w-4 h-4" />
                {row.confirmed ? 'Confirmed' : 'Confirm'}
              </button>
            </div>
          </div>

          {/* Card Body */}
          <div className="px-6 py-5">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
              <div>
                <label className="text-xs text-slate-600 mb-1 block">Quantity</label>
                <input
                  type="number"
                  value={row.quantity}
                  onChange={(e) => handleStockDetailChange(row.id, 'quantity', parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="text-xs text-slate-600 mb-1 block">Expiry Date</label>
                <input
                  type="text"
                  value={row.expiryDate}
                  onChange={(e) => handleStockDetailChange(row.id, 'expiryDate', e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="text-xs text-slate-600 mb-1 block">Mapped PO</label>
                <input
                  type="text"
                  value={row.mappedPo}
                  onChange={(e) => handleStockDetailChange(row.id, 'mappedPo', e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="text-xs text-slate-600 mb-1 block">PO Item Name</label>
                <select
                  value={row.poItemName}
                  onChange={(e) => handleStockDetailChange(row.id, 'poItemName', e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                >
                  {poItemOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Missing/Damaged/Others/Surplus */}
            <div className="grid grid-cols-4 gap-4 mb-4">
              <div>
                <label className="text-xs text-slate-600 mb-1 block">Missing</label>
                <input
                  type="number"
                  value={row.missing}
                  onChange={(e) => handleStockDetailChange(row.id, 'missing', parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="text-xs text-slate-600 mb-1 block">Damaged</label>
                <input
                  type="number"
                  value={row.damaged}
                  onChange={(e) => handleStockDetailChange(row.id, 'damaged', parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="text-xs text-slate-600 mb-1 block">Others</label>
                <input
                  type="number"
                  value={row.others}
                  onChange={(e) => handleStockDetailChange(row.id, 'others', parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="text-xs text-slate-600 mb-1 block">Surplus</label>
                <input
                  type="number"
                  value={row.surplus}
                  onChange={(e) => handleStockDetailChange(row.id, 'surplus', parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>
            </div>

            {/* Remark */}
            <div className="mb-4">
              <label className="text-xs text-slate-600 mb-1 block">Remark</label>
              <textarea
                value={row.remark}
                onChange={(e) => handleStockDetailChange(row.id, 'remark', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                rows={2}
              />
            </div>

            {/* Pallet/Box Expansion */}
            <button
              onClick={() => toggleRowExpansion(row.id)}
              className="w-full px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg flex items-center justify-between transition-colors text-sm font-medium text-slate-700"
            >
              <span>Pallet/Box Details</span>
              {expandedRows.has(row.id) ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>

            {/* Expanded Pallet/Box Section */}
            {expandedRows.has(row.id) && (
              <div className="mt-4 p-4 bg-slate-50 rounded-lg border border-slate-200">
                <div className="flex justify-between items-center mb-3">
                  <h5 className="font-medium text-slate-900">Pallet/Box Information</h5>
                  <button
                    onClick={() => addPalletBoxRow(row.id)}
                    className="px-3 py-1.5 bg-blue-500 text-white rounded-lg hover:bg-blue-600 flex items-center gap-1 text-sm"
                  >
                    <Plus className="w-4 h-4" />
                    Add Row
                  </button>
                </div>

                {palletBoxData[row.id]?.map((box) => (
                  <div key={box.id} className="grid grid-cols-4 gap-3 mb-2">
                    <input
                      type="text"
                      value={box.palletNo}
                      onChange={(e) => updatePalletBoxData(row.id, box.id, 'palletNo', e.target.value)}
                      placeholder="Pallet No"
                      className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
                    />
                    <input
                      type="text"
                      value={box.boxNo}
                      onChange={(e) => updatePalletBoxData(row.id, box.id, 'boxNo', e.target.value)}
                      placeholder="Box No"
                      className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
                    />
                    <input
                      type="number"
                      value={box.quantity}
                      onChange={(e) => updatePalletBoxData(row.id, box.id, 'quantity', parseInt(e.target.value) || 0)}
                      placeholder="Quantity"
                      className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
                    />
                    <button
                      onClick={() => deletePalletBoxRow(row.id, box.id)}
                      className="px-3 py-2 bg-red-100 text-red-600 hover:bg-red-200 rounded-lg flex items-center justify-center"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}

                <div className="mt-3 pt-3 border-t border-slate-300">
                  <div className="flex justify-between items-center">
                    <span className="font-medium text-slate-700">Total Quantity:</span>
                    <span className="font-bold text-blue-600">{calculateRowTotal(row.id)}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
