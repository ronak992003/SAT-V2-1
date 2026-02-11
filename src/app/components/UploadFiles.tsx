import React, { useState } from 'react';
import { Upload, FileText, Check, Camera, X, RefreshCw, AlertCircle, Loader } from 'lucide-react';

import { apiRequest } from '../apiClient';

const deliveryNotePlaceholder = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22400%22 height=%22600%22 viewBox=%220 0 400 600%22%3E%3Crect fill=%22%23f5f5f5%22 width=%22400%22 height=%22600%22/%3E%3Ctext x=%22200%22 y=%22300%22 font-family=%22Arial%22 font-size=%2224%22 fill=%22%23999%22 text-anchor=%22middle%22%3EDelivery Note%3C/text%3E%3C/svg%3E';

// interface ResultRow {
//   fileId: string;
//   orderId: string;
//   batch: string;
//   expiryDate: string;
//   packSize: string;
//   productDescription: string;
//   quantity: string;
//   wdrNo: string;
// }

interface UploadFilesProps {
  uploadOrderId: string;
  setUploadOrderId: (value: string) => void;
  uploadWdrNo: string;
  setUploadWdrNo: (value: string) => void;
  currentOrderId: string;
  setCurrentOrderId: (value: string) => void;
  showResults: boolean;
  setShowResults: (value: boolean) => void;
  handleFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  capturedImage: string | null;
  setCapturedImage: (value: string | null) => void;
  cameraMode: boolean;
  setCameraMode: (value: boolean) => void;
  showPlaceholderCamera: boolean;
  setShowPlaceholderCamera: (value: boolean) => void;
}

// static demo arrays removed — results are fetched from APIs or use uploaded response

export function UploadFiles({
  uploadOrderId,
  setUploadOrderId,
  uploadWdrNo,
  setUploadWdrNo,
  currentOrderId,
  setCurrentOrderId,
  showResults,
  setShowResults,
  // handleFileChange,
  capturedImage,
  setCapturedImage,
  cameraMode,
  setCameraMode,
  // showPlaceholderCamera,
  setShowPlaceholderCamera,
}: UploadFilesProps) {
  const [showImagePreview, setShowImagePreview] = useState(false);
  const [fileType, setFileType] = useState<'invoice' | 'delivery_note' | 'purchase_order'>('delivery_note');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [uploadedData, setUploadedData] = useState<any>(null);

  const getUploadEndpoint = (): string => {
    switch (fileType) {
      case 'invoice':
        return '/upload_invoice/';
      case 'delivery_note':
        return '/upload_delivery_note/';
      case 'purchase_order':
        return '/upload_purchase_order/';
      default:
        return '/upload_delivery_note/';
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setUploadError(null);
    }
  };

  const handleSubmit = async () => {
    if (!selectedFile || !uploadOrderId || !uploadWdrNo) {
      setUploadError('Please select a file and provide Order ID and W/D/R No');
      return;
    }

    setUploading(true);
    setUploadError(null);
    setUploadSuccess(false);

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('file_type', fileType);
      formData.append('order_id', uploadOrderId);
      formData.append('wdr_no', uploadWdrNo);

      const endpoint = getUploadEndpoint();
      const data = await apiRequest(endpoint, {
        method: 'POST',
        body: formData,
      });
      setUploadedData(data);
      setUploadSuccess(true);
      // Reset form
      setSelectedFile(null);
      setUploadOrderId('');
      setUploadWdrNo('');
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : 'Upload failed');
      setUploadSuccess(false);
    } finally {
      setUploading(false);
    }
  };

  const startCamera = () => {
    setCameraMode(true);
    setShowPlaceholderCamera(true);
  };

  const stopCamera = () => {
    setCameraMode(false);
    setShowPlaceholderCamera(true);
    setCapturedImage(null);
  };

  const captureImage = () => {
    setCapturedImage(deliveryNotePlaceholder);
    setShowPlaceholderCamera(false);
  };

  const retakePhoto = () => {
    setCapturedImage(null);
    setShowPlaceholderCamera(true);
  };

  const useCapture = () => {
    setCameraMode(false);
  };

  const [resultsItems, setResultsItems] = useState<any[]>([]);
  const itemsCount = resultsItems.length;

  const handleShowResults = async () => {
    // prefer uploaded response first
    // If uploaded response contains items, use them and set currentOrderId if possible
    if (uploadedData?.['Added Data']?.length) {
      const items = uploadedData['Added Data'];
      setResultsItems(items);
      // try to set the order id from uploaded payload so parent UI can reflect it
      const maybeOrder = uploadedData.order_id || uploadedData.ORDER_ID || items[0]?.ORDER_ID || items[0]?.orderId;
      if (maybeOrder && typeof setCurrentOrderId === 'function') {
        setCurrentOrderId(maybeOrder);
      }
      setShowResults(true);
      return;
    }

    // otherwise fetch from API using available order id
    try {
      const orderToFetch = currentOrderId || (uploadedData && (uploadedData.order_id || uploadedData.ORDER_ID)) || undefined;
      if (!orderToFetch) {
        // nothing to fetch
        setResultsItems([]);
        setShowResults(true);
        return;
      }
      const data = await apiRequest('/view_files/', {
        method: 'POST',
        body: JSON.stringify({ order_id: orderToFetch, file_type: fileType, wdr_no: uploadWdrNo || undefined }),
      });
      const items = data?.['Added Data'] || data?.data || data?.results || data?.items || [];
      setResultsItems(items || []);
      // set currentOrderId from response if parent setter exists
      const respOrder = data?.order_id || data?.ORDER_ID || items[0]?.ORDER_ID || items[0]?.orderId;
      if (respOrder && typeof setCurrentOrderId === 'function') setCurrentOrderId(respOrder);
      setShowResults(true);
    } catch (err) {
      console.error('Failed to load results', err);
      setResultsItems([]);
      setShowResults(true);
    }
  };

  return (
    <div className="space-y-4">

      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center shadow-lg">
          <Upload className="w-6 h-6 text-white" />
        </div>
        <div>
          <h3 className="mb-0">Upload Files</h3>
          <p className="text-sm text-slate-600 mt-1">Upload and process delivery note documents</p>
        </div>
      </div>



      <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex flex-col">
            <label className="text-sm mb-1.5 text-slate-700" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 500 }}>File Type</label>
            <div className="relative">



              <select
                value={fileType}
                onChange={(e) => setFileType(e.target.value as 'delivery_note')}
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl bg-white text-slate-700 appearance-none cursor-pointer shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              >
                <option value="delivery_note">Delivery Note</option>
                {/* <option value="invoice">Invoice</option>
                <option value="purchase_order">Purchase Order</option> */}
              </select>
              <FileText className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
            </div>
          </div>

          <div className="flex flex-col">
            <label className="text-sm mb-1.5 text-slate-700" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 500 }}>Order ID</label>
            <div className="relative">
              <input
                value={uploadOrderId}
                onChange={(e) => setUploadOrderId(e.target.value)}
                placeholder="Auto-filled from DN file name"
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
              {uploadOrderId && (
                <div className="absolute right-4 top-1/2 -translate-y-1/2 w-6 h-6 bg-green-100 rounded-full flex items-center justify-center">
                  <Check className="w-4 h-4 text-green-600" />
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          <div className="flex flex-col md:col-span-1">
            <label className="text-sm mb-1.5 text-slate-700" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 500 }}>Upload Image</label>
            <div className="flex gap-2.5">
              <div className="flex-1 relative">
                <input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={handleFileSelect}
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-blue-50 file:text-blue-700 file:cursor-pointer hover:file:bg-blue-100"
                />
                {selectedFile && (
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 w-6 h-6 bg-green-100 rounded-full flex items-center justify-center">
                    <Check className="w-4 h-4 text-green-600" />
                  </div>
                )}
              </div>
              <button
                onClick={startCamera}
                className="px-5 py-2.5 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl hover:from-green-600 hover:to-emerald-600 flex items-center gap-2 shadow-lg hover:shadow-xl transition-all duration-200"
                type="button"
              >
                <Camera className="w-5 h-5" />
                <span>Camera</span>
              </button>
            </div>
          </div>

          <div className="flex flex-col">
            <label className="text-sm mb-1.5 text-slate-700" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 500 }}>W/D/R No</label>
            <div className="relative">
              <input
                value={uploadWdrNo}
                onChange={(e) => setUploadWdrNo(e.target.value)}
                placeholder="Auto-filled from DN"
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
              {uploadWdrNo && (
                <div className="absolute right-4 top-1/2 -translate-y-1/2 w-6 h-6 bg-green-100 rounded-full flex items-center justify-center">
                  <Check className="w-4 h-4 text-green-600" />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Captured Image Preview */}
        {capturedImage && !cameraMode && (
          <div className="mt-4 flex items-center gap-2.5">
            <label className="text-sm text-slate-700" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 500 }}>Captured Image:</label>
            <button
              onClick={() => setShowImagePreview(true)}
              className="px-5 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-200 shadow-md hover:shadow-lg flex items-center gap-2"
              type="button"
            >
              <FileText className="w-4 h-4" />
              Preview Document
            </button>
          </div>
        )}

        {/* Error Message */}
        {uploadError && (
          <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-red-800">Upload Error</p>
              <p className="text-sm text-red-700 mt-1">{uploadError}</p>
            </div>
          </div>
        )}

        {/* Success Message */}
        {uploadSuccess && (
          <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-xl flex items-start gap-3">
            <Check className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-green-800">Upload Successful</p>
              <p className="text-sm text-green-700 mt-1">{uploadedData?.Status || 'File uploaded successfully.'} {uploadedData?.['Added Data']?.length > 0 && `${uploadedData['Added Data'].length} items extracted.`}</p>
            </div>
          </div>
        )}

        <div className="flex items-center gap-3">
          <button
            onClick={handleSubmit}
            disabled={uploading || !selectedFile}
            className="mt-8 px-8 py-3.5 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 500 }}
          >
            {uploading ? (
              <>
                <Loader className="w-4 h-4 animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <Upload className="w-4 h-4" />
                Upload Document
              </>
            )}
          </button>

          <button
            onClick={handleShowResults}
            disabled={!uploadSuccess}
            className="mt-8 px-8 py-3.5 bg-gradient-to-r from-emerald-500 to-green-600 text-white rounded-xl hover:from-emerald-600 hover:to-green-700 transition-all duration-200 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 500 }}
            type="button"
          >
            Submit
          </button>
        </div>
      </div>

      {/* Image Preview Modal */}
      {showImagePreview && capturedImage && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-2xl max-w-5xl w-full max-h-[90vh] overflow-auto">
            <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center bg-slate-50 rounded-t-2xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
                  <FileText className="w-5 h-5 text-white" />
                </div>
                <h3 className="mb-0">Document Preview</h3>
              </div>
              <button onClick={() => setShowImagePreview(false)} className="p-2 hover:bg-slate-200 rounded-lg transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 bg-slate-100">
              <div className="bg-white p-4 rounded-xl shadow-inner">
                <img
                  src={capturedImage}
                  alt="Delivery Note Preview"
                  className="w-full h-auto object-contain max-h-[70vh] rounded-lg shadow-md"
                />
              </div>
            </div>
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-end rounded-b-2xl">
              <button
                onClick={() => setShowImagePreview(false)}
                className="px-8 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-200 shadow-md hover:shadow-lg"
                style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 500 }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Camera Modal */}
      {cameraMode && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-auto">
            <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center bg-slate-50 rounded-t-2xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
                  <Camera className="w-5 h-5 text-white" />
                </div>
                <h3 className="mb-0">Capture Document</h3>
              </div>
              <button onClick={stopCamera} className="p-2 hover:bg-slate-200 rounded-lg transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6">
              {!capturedImage ? (
                <div>
                  <div className="w-full max-h-[60vh] bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl flex items-center justify-center relative overflow-hidden aspect-video shadow-inner">
                    <div className="absolute inset-0 bg-gradient-to-b from-slate-700 to-slate-900"></div>
                    <img
                      src={deliveryNotePlaceholder}
                      alt="Document preview"
                      className="relative z-10 max-w-full max-h-full object-contain shadow-2xl transform -rotate-1"
                    />
                    <div className="absolute top-6 left-6 w-16 h-16 border-t-4 border-l-4 border-green-400 rounded-tl-lg"></div>
                    <div className="absolute top-6 right-6 w-16 h-16 border-t-4 border-r-4 border-green-400 rounded-tr-lg"></div>
                    <div className="absolute bottom-6 left-6 w-16 h-16 border-b-4 border-l-4 border-green-400 rounded-bl-lg"></div>
                    <div className="absolute bottom-6 right-6 w-16 h-16 border-b-4 border-r-4 border-green-400 rounded-br-lg"></div>
                  </div>
                  <div className="flex justify-center gap-4 mt-6">
                    <button
                      onClick={captureImage}
                      className="px-8 py-3.5 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl hover:from-blue-600 hover:to-blue-700 flex items-center gap-3 shadow-lg hover:shadow-xl transition-all duration-200"
                    >
                      <Camera className="w-5 h-5" />
                      Capture Photo
                    </button>
                    <button
                      onClick={stopCamera}
                      className="px-8 py-3.5 bg-slate-200 text-slate-700 rounded-xl hover:bg-slate-300 transition-all duration-200"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  <img
                    src={capturedImage}
                    alt="Captured"
                    className="w-full max-h-[60vh] object-contain rounded-xl shadow-lg"
                  />
                  <div className="flex justify-center gap-4 mt-6">
                    <button
                      onClick={useCapture}
                      className="px-8 py-3.5 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl hover:from-green-600 hover:to-emerald-600 flex items-center gap-3 shadow-lg hover:shadow-xl transition-all duration-200"
                    >
                      <Check className="w-5 h-5" />
                      Use This Photo
                    </button>
                    <button
                      onClick={retakePhoto}
                      className="px-8 py-3.5 bg-slate-200 text-slate-700 rounded-xl hover:bg-slate-300 flex items-center gap-3 transition-all duration-200"
                    >
                      <RefreshCw className="w-5 h-5" />
                      Retake
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Results */}
      {showResults && currentOrderId && (
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 bg-gradient-to-r from-slate-50 to-blue-50 border-b border-slate-200">
            <h3 className="mb-0">Results</h3>
            <p className="text-sm text-slate-600 mt-1">Showing {itemsCount} items</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gradient-to-r from-slate-700 to-slate-800 text-white">
                <tr>
                  <th className="px-4 py-3.5 text-left whitespace-nowrap" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600 }}>FILE ID</th>
                  <th className="px-4 py-3.5 text-left whitespace-nowrap" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600 }}>ORDER ID</th>
                  <th className="px-4 py-3.5 text-left whitespace-nowrap" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600 }}>BATCH</th>
                  <th className="px-4 py-3.5 text-left whitespace-nowrap" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600 }}>EXPIRY DATE</th>
                  <th className="px-4 py-3.5 text-left whitespace-nowrap" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600 }}>PACK SIZE</th>
                  <th className="px-4 py-3.5 text-left whitespace-nowrap" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600 }}>PRODUCT DESCRIPTION</th>
                  <th className="px-4 py-3.5 text-left whitespace-nowrap" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600 }}>QUANTITY</th>
                  <th className="px-4 py-3.5 text-left whitespace-nowrap" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600 }}>WDR NO</th>
                </tr>
              </thead>
              <tbody>
                {resultsItems.map((row: any, idx: number) => (
                  <tr key={idx} className={`${idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'} hover:bg-blue-50 transition-colors border-b border-slate-100`}>
                    <td className="px-4 py-3.5">{row.FILE_ID || row.fileId || '-'}</td>
                    <td className="px-4 py-3.5"><span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-lg text-xs" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 500 }}>{row.ORDER_ID || row.orderId || '-'}</span></td>
                    <td className="px-4 py-3.5">{row.BATCH || row.batch || '-'}</td>
                    <td className="px-4 py-3.5">{row.EXPIRY_DATE || row.expiryDate || '-'}</td>
                    <td className="px-4 py-3.5">{row.PACK_SIZE || row.packSize || '-'}</td>
                    <td className="px-4 py-3.5">{row.PRODUCT_DESCRIPTION || row.productDescription || '-'}</td>
                    <td className="px-4 py-3.5"><span className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-lg text-xs" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600 }}>{row.QUANTITY || row.quantity || '-'}</span></td>
                    <td className="px-4 py-3.5">{row.WDR_NO || row.wdrNo || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
