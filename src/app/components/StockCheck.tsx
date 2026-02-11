import React, { useState } from 'react';
import { ClipboardCheck, FileText, Search, Check, Plus, Trash2 } from 'lucide-react';

import { StockDetail, PalletBoxData as PalletBoxRow } from '../../types';

interface StockCheckProps {
  stockCheckOrderId: string;
  setStockCheckOrderId: (value: string) => void;
  stockCheckWdrNo: string;
  setStockCheckWdrNo: (value: string) => void;
  stockCheckDocType: string;
  setStockCheckDocType: (value: string) => void;
  showStockCheckDropdown: boolean;
  setShowStockCheckDropdown: (value: boolean) => void;
  showStockDetails: boolean;
  setShowStockDetails: (value: boolean) => void;
  stockDetailsData: StockDetail[];
  setStockDetailsData: (value: StockDetail[]) => void;
  expandedRows: Set<number>;
  setExpandedRows: (value: Set<number>) => void;
  palletBoxData: { [key: number]: PalletBoxRow[] };
  setPalletBoxData: (value: { [key: number]: PalletBoxRow[] }) => void;
  referenceNo: string;
  setReferenceNo: (value: string) => void;
  handleStockCheckOrderChange: (value: string) => void;
  handleStockCheckSubmit: () => void;
  handleStockDetailChange: (id: number, field: string, value: string | number) => void;
  handleConfirmRow: (id: number) => void;
  handleCompleteCheck: () => void;
  poItemOptions: string[];
  isLoading?: boolean;
}

// const orderOptions = ['J3838', 'T2782'];
// Static options removed in favor of dynamic fetch

export function StockCheck({
  stockCheckOrderId,
  // setStockCheckOrderId,
  stockCheckWdrNo,
  setStockCheckWdrNo,
  stockCheckDocType,
  setStockCheckDocType,
  showStockCheckDropdown,
  setShowStockCheckDropdown,
  showStockDetails,
  // setShowStockDetails,
  stockDetailsData,
  // setStockDetailsData,
  expandedRows,
  setExpandedRows,
  palletBoxData,
  setPalletBoxData,
  referenceNo,
  setReferenceNo,
  handleStockCheckOrderChange,
  handleStockCheckSubmit,
  handleStockDetailChange,
  handleConfirmRow,
  handleCompleteCheck,
  poItemOptions,
  isLoading,
}: StockCheckProps) {
  // orderOptions should be provided via props or API, not static
  const filteredStockCheckOptions: any[] = [];

  const toggleRowExpansion = (id: number) => {
    const newSet = new Set(expandedRows);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setExpandedRows(newSet);
    if (!palletBoxData[id]) {
      setPalletBoxData({
        ...palletBoxData,
        [id]: [{ id: 1, boxes: 0, boxCount: 0, pallets: 0, palletCount: 0 }]
      });
    }
  };

  const addPalletBoxRow = (stockId: number) => {
    const currentRows = palletBoxData[stockId] || [];
    const newId = currentRows.length > 0 ? Math.max(...currentRows.map(r => r.id)) + 1 : 1;
    setPalletBoxData({
      ...palletBoxData,
      [stockId]: [...currentRows, { id: newId, boxes: 0, boxCount: 0, pallets: 0, palletCount: 0 }]
    });
  };

  const calculateRowTotal = (row: PalletBoxRow) => {
    const boxTotal = (row.boxes || 0) * (row.boxCount || 0);
    const palletTotal = (row.pallets || 0) * (row.palletCount || 0);
    return boxTotal + palletTotal;
  };

  const deletePalletBoxRow = (stockId: number, rowId: number) => {
    setPalletBoxData({
      ...palletBoxData,
      [stockId]: (palletBoxData[stockId] || []).filter(row => row.id !== rowId)
    });
  };

  const updatePalletBoxData = (stockId: number, rowId: number, field: string, value: number) => {
    setPalletBoxData({
      ...palletBoxData,
      [stockId]: (palletBoxData[stockId] || []).map(row =>
        row.id === rowId ? { ...row, [field]: value } : row
      )
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}

      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center shadow-lg">
          <ClipboardCheck className="w-6 h-6 text-white" />
        </div>
        <div>
          <h3 className="mb-0">Stock Check</h3>
          <p className="text-sm text-slate-600 mt-1">Verify inventory and record discrepancies</p>
        </div>
      </div>



      {/* Stock Check Form */}
      <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-8">
        {/* Form Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex-1">
            <label className="block text-sm mb-2 text-slate-700" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 500 }}>File Type</label>
            <div className="relative">
              <select
                value={stockCheckDocType}
                onChange={(e) => setStockCheckDocType(e.target.value)}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg bg-white text-slate-700 appearance-none cursor-pointer shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
              >
                <option value="delivery_note">Delivery Note</option>
                {/* <option value="invoice">Invoice</option>
                <option value="purchase_order">Purchase Order</option> */}
              </select>
              <FileText className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
            </div>
          </div>

          <div className="flex-1">
            <label className="block text-sm mb-2 text-slate-700" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 500 }}>Order Id</label>
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
              <input
                value={stockCheckOrderId}
                onChange={(e) => handleStockCheckOrderChange(e.target.value)}
                onFocus={() => setShowStockCheckDropdown(true)}
                placeholder="Search Order ID"
                className="w-full pl-12 pr-12 py-3 border border-slate-300 rounded-lg cursor-pointer bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
              />
              {stockCheckOrderId && (
                <div className="absolute right-4 top-1/2 -translate-y-1/2 w-6 h-6 bg-green-100 rounded-full flex items-center justify-center">
                  <Check className="w-4 h-4 text-green-600" />
                </div>
              )}
              {showStockCheckDropdown && (
                <ul className="absolute top-full left-0 right-0 bg-white border border-slate-300 rounded-lg max-h-[200px] overflow-y-auto shadow-xl z-20 mt-2">
                  {filteredStockCheckOptions.map((option) => (
                    <li
                      key={option}
                      onClick={() => {
                        handleStockCheckOrderChange(option);
                        setShowStockCheckDropdown(false);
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

          <div className="flex-1">
            <label className="block text-sm mb-2 text-slate-700" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 500 }}>W/D/R No</label>
            <div className="relative">
              <input
                value={stockCheckWdrNo}
                onChange={(e) => setStockCheckWdrNo(e.target.value)}
                placeholder="Auto-filled"
                className="w-full px-4 py-3 border border-slate-300 rounded-lg bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
              />
              {stockCheckWdrNo && (
                <div className="absolute right-4 top-1/2 -translate-y-1/2 w-6 h-6 bg-green-100 rounded-full flex items-center justify-center">
                  <Check className="w-4 h-4 text-green-600" />
                </div>
              )}
            </div>
          </div>


        </div>
        <button
          onClick={handleStockCheckSubmit}
          disabled={isLoading}
          className={`mt-8 px-8 py-3.5 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-60 ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
          style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600 }}
        >
          {isLoading ? 'Fetching...' : 'Stock Check'}
        </button>
      </div>

      {/* Stock Details Table */}
      {showStockDetails && (
        <div className="bg-white rounded-xl shadow-md border border-slate-200 overflow-hidden">
          {/* Header */}
          <div className="px-6 py-4 border-b border-indigo-100 flex justify-between items-center bg-gradient-to-r from-indigo-50 to-blue-50">
            <h4 className="mb-0 text-indigo-900" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 700, fontSize: '16px', letterSpacing: '-0.01em' }}>Stock Details</h4>
            <div className="flex items-center gap-2 px-3 py-1.5 bg-white rounded-lg border border-indigo-200 shadow-sm">
              <span className="text-indigo-600" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 500, fontSize: '13px' }}>Total Items:</span>
              <span className="text-indigo-900" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 700, fontSize: '14px' }}>{stockDetailsData.length}</span>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full" style={{ borderCollapse: 'separate', borderSpacing: 0 }}>
              <thead>
                <tr className="bg-gradient-to-r from-indigo-600 to-indigo-700">
                  <th className="px-4 py-4 text-left border-r border-indigo-500/30" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600, fontSize: '11px', width: '50px', letterSpacing: '0.05em', color: '#ffffff' }}></th>
                  <th className="px-4 py-4 text-left border-r border-indigo-500/30" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600, fontSize: '11px', minWidth: '180px', letterSpacing: '0.05em', color: '#ffffff' }}>PRODUCT DESCRIPTION</th>
                  <th className="px-4 py-4 text-center border-r border-indigo-500/30" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600, fontSize: '11px', width: '100px', letterSpacing: '0.05em', color: '#ffffff' }}>QUANTITY</th>
                  <th className="px-4 py-4 text-center border-r border-indigo-500/30" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600, fontSize: '11px', width: '100px', letterSpacing: '0.05em', color: '#ffffff' }}>BATCH</th>
                  <th className="px-4 py-4 text-center border-r border-indigo-500/30" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600, fontSize: '11px', width: '100px', letterSpacing: '0.05em', color: '#ffffff' }}>PACK SIZE</th>
                  <th className="px-4 py-4 text-center border-r border-indigo-500/30" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600, fontSize: '11px', width: '200px', letterSpacing: '0.05em', color: '#ffffff' }}>EXPIRY DATE</th>
                  <th className="px-4 py-4 text-left border-r border-indigo-500/30" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600, fontSize: '11px', minWidth: '150px', letterSpacing: '0.05em', color: '#ffffff' }}>MAPPED PO PRODUCTS</th>
                  <th className="px-4 py-4 text-left border-r border-indigo-500/30" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600, fontSize: '11px', width: '240px', letterSpacing: '0.05em', color: '#ffffff' }}>PO ITEM NAME</th>
                  <th className="px-4 py-4 text-center border-r border-indigo-500/30" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600, fontSize: '11px', width: '150px', letterSpacing: '0.05em', color: '#ffffff' }}>MISSING</th>
                  <th className="px-4 py-4 text-center border-r border-indigo-500/30" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600, fontSize: '11px', width: '150px', letterSpacing: '0.05em', color: '#ffffff' }}>DAMAGED</th>
                  <th className="px-4 py-4 text-center border-r border-indigo-500/30" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600, fontSize: '11px', width: '180px', letterSpacing: '0.05em', color: '#ffffff' }}>OTHERS</th>
                  <th className="px-4 py-4 text-center border-r border-indigo-500/30" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600, fontSize: '11px', width: '150px', letterSpacing: '0.05em', color: '#ffffff' }}>SURPLUS</th>
                  <th className="px-4 py-4 text-left border-r border-indigo-500/30" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600, fontSize: '11px', width: '280px', letterSpacing: '0.05em', color: '#ffffff' }}>REMARK</th>
                  <th className="px-4 py-4 text-center" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600, fontSize: '11px', width: '60px', letterSpacing: '0.05em', color: '#ffffff' }}></th>
                </tr>
              </thead>
              <tbody>
                {stockDetailsData.map((item, idx) => [
                  <tr key={item.id} className={`${idx % 2 === 0 ? 'bg-white' : 'bg-indigo-50/30'} hover:bg-indigo-50 transition-all duration-150 border-b border-slate-100`} style={{ cursor: 'default' }}>
                    <td className="px-4 py-4 border-r border-slate-100">
                      <button
                        onClick={() => toggleRowExpansion(item.id)}
                        className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-200 ${expandedRows.has(item.id)
                          ? 'bg-indigo-600 hover:bg-indigo-700 shadow-md'
                          : 'bg-indigo-100 hover:bg-indigo-200 border border-indigo-300'
                          }`}
                      >
                        <Plus className={`w-4 h-4 transition-transform duration-200 ${expandedRows.has(item.id)
                          ? 'rotate-45 text-white'
                          : 'text-indigo-600'
                          }`} />
                      </button>
                    </td>
                    <td className="px-4 py-4 border-r border-slate-100 text-slate-800" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '13px', fontWeight: 500 }}>{item.productDescription}</td>
                    <td className="px-4 py-4 text-center border-r border-slate-100">
                      <span className="inline-flex px-2.5 py-1 bg-indigo-100 text-indigo-700 rounded-md" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '13px', fontWeight: 600 }}>{item.quantity}</span>
                    </td>
                    <td className="px-4 py-4 text-center border-r border-slate-100">
                      <span className="inline-flex px-2.5 py-1 bg-slate-100 text-slate-700 rounded-md font-mono" style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '12px', fontWeight: 500 }}>{item.batch}</span>
                    </td>
                    <td className="px-4 py-4 text-center border-r border-slate-100 text-slate-700" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '13px', fontWeight: 500 }}>{item.packSize}</td>
                    <td className="px-4 py-3 border-r border-slate-100" style={{ width: '200px' }}>
                      <input
                        type="text"
                        value={item.expiryDate}
                        onChange={(e) => handleStockDetailChange(item.id, 'expiryDate', e.target.value)}
                        placeholder="dd/MMM/yyyy"
                        className="w-full px-3 py-2 border-2 border-slate-200 rounded-lg text-center focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 bg-white hover:border-slate-300 transition-all text-slate-800"
                        style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '13px', fontWeight: 500, minWidth: '160px' }}
                      />
                    </td>
                    <td className="px-4 py-4 border-r border-slate-100 text-slate-700" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '13px', fontWeight: 500 }}>{item.mappedPo}</td>
                    <td className="px-4 py-3 border-r border-slate-100" style={{ width: '240px' }}>
                      <select
                        value={item.poItemName}
                        onChange={(e) => handleStockDetailChange(item.id, 'poItemName', e.target.value)}
                        className="w-full px-3 py-2 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 appearance-none bg-white hover:border-slate-300 transition-all text-slate-800 cursor-pointer"
                        style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '13px', fontWeight: 500, minWidth: '200px' }}
                      >
                        {poItemOptions.map((option) => (
                          <option key={option} value={option}>{option}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 border-r border-slate-100" style={{ width: '150px' }}>
                      <input
                        type="number"
                        value={item.missing}
                        onChange={(e) => handleStockDetailChange(item.id, 'missing', parseInt(e.target.value) || 0)}
                        className="w-full px-3 py-2 border-2 border-slate-200 rounded-lg text-center focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-200 bg-amber-50/50 hover:border-amber-300 transition-all text-slate-800"
                        style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '13px', fontWeight: 600 }}
                      />
                    </td>
                    <td className="px-4 py-3 border-r border-slate-100" style={{ width: '150px' }}>
                      <input
                        type="number"
                        value={item.damaged}
                        onChange={(e) => handleStockDetailChange(item.id, 'damaged', parseInt(e.target.value) || 0)}
                        className="w-full px-3 py-2 border-2 border-slate-200 rounded-lg text-center focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-200 bg-red-50/50 hover:border-red-300 transition-all text-slate-800"
                        style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '13px', fontWeight: 600 }}
                      />
                    </td>
                    <td className="px-4 py-3 border-r border-slate-100" style={{ width: '180px' }}>
                      <input
                        type="number"
                        value={item.others}
                        onChange={(e) => handleStockDetailChange(item.id, 'others', parseInt(e.target.value) || 0)}
                        className="w-full px-3 py-2 border-2 border-slate-200 rounded-lg text-center focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 bg-purple-50/50 hover:border-purple-300 transition-all text-slate-800"
                        style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '13px', fontWeight: 600 }}
                      />
                    </td>
                    <td className="px-4 py-3 border-r border-slate-100" style={{ width: '150px' }}>
                      <input
                        type="number"
                        value={item.surplus}
                        onChange={(e) => handleStockDetailChange(item.id, 'surplus', parseInt(e.target.value) || 0)}
                        className="w-full px-3 py-2 border-2 border-slate-200 rounded-lg text-center focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 bg-emerald-50/50 hover:border-emerald-300 transition-all text-slate-800"
                        style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '13px', fontWeight: 600 }}
                      />
                    </td>
                    <td className="px-4 py-3 border-r border-slate-100" style={{ width: '280px' }}>
                      <input
                        type="text"
                        value={item.remark}
                        onChange={(e) => handleStockDetailChange(item.id, 'remark', e.target.value)}
                        placeholder="Add remark..."
                        className="w-full px-3 py-2 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 bg-white hover:border-slate-300 transition-all text-slate-800"
                        style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '13px' }}
                      />
                    </td>
                    <td className="px-4 py-4 text-center">
                      <button
                        onClick={() => handleConfirmRow(item.id)}
                        className={`w-9 h-9 rounded-lg flex items-center justify-center transition-all duration-200 ${item.confirmed
                          ? 'bg-emerald-600 hover:bg-emerald-700 shadow-md'
                          : 'bg-slate-100 hover:bg-emerald-100 border-2 border-slate-300 hover:border-emerald-400'
                          }`}
                      >
                        <Check className={`w-5 h-5 transition-colors ${item.confirmed ? 'text-white' : 'text-slate-400'}`} />
                      </button>
                    </td>
                  </tr>,
                  expandedRows.has(item.id) && (
                    <tr key={`${item.id}-expanded`} className="bg-white">
                      <td colSpan={14} className="p-0">
                        <div className="bg-blue-50 p-4 border-b border-slate-200">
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
                                {(palletBoxData[item.id] || []).map((row) => (
                                  <tr key={row.id} className="border-b border-slate-200">
                                    <td className="px-4 py-2">
                                      <input
                                        type="number"
                                        value={row.boxes || ''}
                                        onChange={(e) => updatePalletBoxData(item.id, row.id, 'boxes', parseInt(e.target.value) || 0)}
                                        placeholder=""
                                        className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '14px', fontWeight: 500 }}
                                      />
                                    </td>
                                    <td className="px-4 py-2">
                                      <input
                                        type="number"
                                        value={row.boxCount || ''}
                                        onChange={(e) => updatePalletBoxData(item.id, row.id, 'boxCount', parseInt(e.target.value) || 0)}
                                        placeholder=""
                                        className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-center focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '14px', fontWeight: 500 }}
                                      />
                                    </td>
                                    <td className="px-4 py-2">
                                      <input
                                        type="number"
                                        value={row.pallets || ''}
                                        onChange={(e) => updatePalletBoxData(item.id, row.id, 'pallets', parseInt(e.target.value) || 0)}
                                        placeholder=""
                                        className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '14px', fontWeight: 500 }}
                                      />
                                    </td>
                                    <td className="px-4 py-2">
                                      <input
                                        type="number"
                                        value={row.palletCount || ''}
                                        onChange={(e) => updatePalletBoxData(item.id, row.id, 'palletCount', parseInt(e.target.value) || 0)}
                                        placeholder=""
                                        className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-center focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '14px', fontWeight: 500 }}
                                      />
                                    </td>
                                    <td className="px-4 py-2 text-right">
                                      <span style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600, fontSize: '14px' }}>
                                        {calculateRowTotal(row)}
                                      </span>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                              <tfoot>
                                <tr className="bg-slate-50">
                                  <td colSpan={4} className="px-4 py-3 text-right" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600, fontSize: '14px' }}>
                                    Total:
                                  </td>
                                  <td className="px-4 py-3 text-right" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 700, fontSize: '14px' }}>
                                    {(palletBoxData[item.id] || []).reduce((sum, row) => sum + calculateRowTotal(row), 0)}
                                  </td>
                                </tr>
                              </tfoot>
                            </table>

                            <div className="bg-slate-50 px-4 py-3 flex justify-end gap-2">
                              <button
                                onClick={() => addPalletBoxRow(item.id)}
                                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
                                style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 500, fontSize: '13px' }}
                              >
                                <Plus className="w-4 h-4" />
                                Add Row
                              </button>
                              {(palletBoxData[item.id] || []).length > 1 && (
                                <button
                                  onClick={() => {
                                    const lastRow = (palletBoxData[item.id] || []).slice(-1)[0];
                                    if (lastRow) deletePalletBoxRow(item.id, lastRow.id);
                                  }}
                                  className="px-4 py-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors flex items-center gap-2"
                                  style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 500, fontSize: '13px' }}
                                >
                                  <Trash2 className="w-4 h-4" />
                                  Delete Last Row
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )
                ])}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Reference Number and Complete Check Section */}
      {showStockDetails && (
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-4 flex-1">
              <label className="text-sm text-slate-700 whitespace-nowrap" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 500 }}>
                Reference No:
              </label>
              <input
                type="text"
                value={referenceNo}
                onChange={(e) => setReferenceNo(e.target.value)}
                placeholder="Enter Reference Number"
                className="flex-1 max-w-md px-4 py-3 border border-slate-300 rounded-lg bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
            </div>
            <button
              onClick={handleCompleteCheck}
              disabled={!referenceNo.trim() || isLoading}
              className={`px-8 py-3 rounded-lg transition-all shadow-md ${referenceNo.trim() && !isLoading
                ? 'bg-blue-500 hover:bg-blue-600 text-white'
                : 'bg-slate-300 text-slate-500 cursor-not-allowed'
                }`}
              style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600 }}
            >
              {isLoading ? 'Saving...' : 'Complete Check'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
