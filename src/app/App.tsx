import { useState, useEffect } from 'react';
import { UserProvider } from './contexts/UserContext';
import { Sidebar } from './components/Sidebar';
import { UploadFiles } from './components/UploadFiles';
import { EditViewFiles } from './components/EditViewFiles';
import { StockCheck } from './components/StockCheck';
import { ViewCorrectedStock } from './components/ViewCorrectedStock';
import { ComparisonReport } from './components/ComparisonReport';
import { useFileUpload, useManualEntry, useStockCheck, useComparison } from '../hooks';
import type { Screen, CorrectedStockItem } from '../types';






import { useUser } from './contexts/UserContext';
import { useAppSelector } from './storeHooks';
import { AdminDashboard } from './components/AdminDashboard';
import { AdminUserList } from './components/AdminUserList';
import { AdminAddUser } from './components/AdminAddUser';

function AppContent() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('upload');
  const [isAdminMode, setIsAdminMode] = useState(() => {
    const saved = localStorage.getItem('isAdminMode');
    return saved ? JSON.parse(saved) : false;
  });
  const { currentUser } = useUser();
  const token = useAppSelector(state => state.auth.token) || '';
  const [adminActiveTab, setAdminActiveTab] = useState<'dashboard' | 'user-list' | 'add-user'>('dashboard');

  // Use custom hooks for feature logic
  const fileUpload = useFileUpload();
  const manualEntry = useManualEntry();
  const stockCheck = useStockCheck();
  const comparison = useComparison();

  // Camera and image state (still needed for UploadFiles)
  const [cameraMode, setCameraMode] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [showPlaceholderCamera, setShowPlaceholderCamera] = useState(true);
  // Camera and image state (still needed for UploadFiles)
  // (State declarations already exist above, removing duplicates)

  // Corrected Stock State (Logic still in App.tsx for now)
  const [correctedOrderId, setCorrectedOrderId] = useState('');
  const [correctedWdrNo, setCorrectedWdrNo] = useState('');
  const [showCorrectedDropdown, setShowCorrectedDropdown] = useState(false);
  const [showCorrectedDetails, setShowCorrectedDetails] = useState(false);
  const [expandedCorrectedRows, setExpandedCorrectedRows] = useState<number[]>([]);
  const [correctedPalletBoxData] = useState<{ [key: number]: { id: number, boxes: number, boxCount: number, pallets: number, palletCount: number }[] }>({
    // 1: [
    //   { id: 1, boxes: 12, boxCount: 60, pallets: 2, palletCount: 120 },
    //   { id: 2, boxes: 8, boxCount: 45, pallets: 1, palletCount: 144 },
    // ],
    // 2: [
    //   { id: 1, boxes: 10, boxCount: 50, pallets: 3, palletCount: 100 },
    // ],
    // 3: [
    //   { id: 1, boxes: 5, boxCount: 89, pallets: 0, palletCount: 0 },
    // ],
  });
  const [correctedStockData, setCorrectedStockData] = useState<CorrectedStockItem[]>([]);

  const handleCorrectedOrderChange = (value: string) => {
    setCorrectedOrderId(value);

    // if (value === 'J3838') {
    //   setCorrectedWdrNo('2308C');
    // } else if (value === 'T2782') {
    //   setCorrectedWdrNo('42332');
    // } else {
    //   setCorrectedWdrNo('');
    // }
  };

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest('.relative')) {
        manualEntry.setShowManualDropdown(false);
        stockCheck.setShowStockCheckDropdown(false);
        setShowCorrectedDropdown(false);
        comparison.setShowCompareDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [manualEntry, stockCheck, comparison]);

  useEffect(() => {
    localStorage.setItem('isAdminMode', JSON.stringify(isAdminMode));
  }, [isAdminMode]);

  return (
    <div className="flex h-screen w-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-50">

      <Sidebar
        currentScreen={currentScreen}
        onScreenChange={setCurrentScreen}
        isAdminMode={isAdminMode}
        adminActiveTab={adminActiveTab}
        setAdminActiveTab={setAdminActiveTab}
        onExitAdmin={() => setIsAdminMode(false)}
        setIsAdminMode={setIsAdminMode}
      />

      {/* Admin Content Area */}
      {isAdminMode && currentUser?.user_type === 'admin' ? (
        <div className="flex-1 p-8 overflow-y-auto">
          {adminActiveTab === 'dashboard' && <AdminDashboard />}
          {adminActiveTab === 'user-list' && <AdminUserList token={token} />}
          {adminActiveTab === 'add-user' && <AdminAddUser token={token} />}
        </div>
      ) : (
        /* User Content Area */
        <div className="flex-1 overflow-y-auto flex flex-col">
          {/* {currentUser?.user_type === 'admin' && (
            <div className="flex justify-end p-4">
              <button
                className="px-4 py-2 bg-blue-700 text-white rounded hover:bg-blue-800 transition"
                onClick={() => setIsAdminMode(true)}
              >
                Switch to Admin
              </button>
            </div>
          )} */}
          <div className="flex-1 overflow-y-auto">
            {/* <div className="max-w-[1400px] mx-auto p-5"> */}
            <div className="max-w-[1920px] mx-auto p-5">
              {/* Upload Files */}
              {currentScreen === 'upload' && (
                <UploadFiles
                  uploadOrderId={fileUpload.uploadOrderId}
                  setUploadOrderId={fileUpload.setUploadOrderId}
                  uploadWdrNo={fileUpload.uploadWdrNo}
                  setUploadWdrNo={fileUpload.setUploadWdrNo}
                  currentOrderId={fileUpload.currentOrderId}
                  setCurrentOrderId={fileUpload.setCurrentOrderId}
                  showResults={fileUpload.showResults}
                  setShowResults={fileUpload.setShowResults}
                  handleFileChange={fileUpload.handleFileChange}
                  capturedImage={capturedImage}
                  setCapturedImage={setCapturedImage}
                  cameraMode={cameraMode}
                  setCameraMode={setCameraMode}
                  showPlaceholderCamera={showPlaceholderCamera}
                  setShowPlaceholderCamera={setShowPlaceholderCamera}
                />
              )}

              {/* Edit/View Files */}
              {currentScreen === 'manual' && (
                <EditViewFiles
                  manualOrderId={manualEntry.manualOrderId}
                  setManualOrderId={manualEntry.setManualOrderId}
                  manualWdrNo={manualEntry.manualWdrNo}
                  setManualWdrNo={manualEntry.setManualWdrNo}
                  showManualDropdown={manualEntry.showManualDropdown}
                  setShowManualDropdown={manualEntry.setShowManualDropdown}
                  showDocumentDetails={manualEntry.showDocumentDetails}
                  setShowDocumentDetails={manualEntry.setShowDocumentDetails}
                  showFileDetails={manualEntry.showFileDetails}
                  setShowFileDetails={manualEntry.setShowFileDetails}
                  isFileDetailsCollapsed={manualEntry.isFileDetailsCollapsed}
                  setIsFileDetailsCollapsed={manualEntry.setIsFileDetailsCollapsed}
                  documentLines={manualEntry.documentLines}
                  setDocumentLines={manualEntry.setDocumentLines}
                  originalDocumentLines={manualEntry.originalDocumentLines}
                  handleManualOrderChange={manualEntry.handleManualOrderChange}
                  handleAddDetails={manualEntry.handleAddDetails}
                  handleAddLine={manualEntry.handleAddLine}
                  handleDeleteLine={manualEntry.handleDeleteLine}
                  handleLineChange={manualEntry.handleLineChange}
                  handleSaveDocuments={manualEntry.handleSaveDocuments}
                  handleCancelDocuments={manualEntry.handleCancelDocuments}
                />
              )}

              {/* Stock Check */}
              {currentScreen === 'stockCheck' && (
                <StockCheck
                  stockCheckOrderId={stockCheck.stockCheckOrderId}
                  setStockCheckOrderId={stockCheck.setStockCheckOrderId}
                  stockCheckWdrNo={stockCheck.stockCheckWdrNo}
                  setStockCheckWdrNo={stockCheck.setStockCheckWdrNo}
                  stockCheckDocType={stockCheck.stockCheckDocType}
                  setStockCheckDocType={stockCheck.setStockCheckDocType}
                  showStockCheckDropdown={stockCheck.showStockCheckDropdown}
                  setShowStockCheckDropdown={stockCheck.setShowStockCheckDropdown}
                  showStockDetails={stockCheck.showStockDetails}
                  setShowStockDetails={stockCheck.setShowStockDetails}
                  stockDetailsData={stockCheck.stockDetailsData}
                  setStockDetailsData={stockCheck.setStockDetailsData}
                  expandedRows={stockCheck.expandedRows}
                  setExpandedRows={stockCheck.setExpandedRows}
                  palletBoxData={stockCheck.palletBoxData}
                  setPalletBoxData={stockCheck.setPalletBoxData}
                  referenceNo={stockCheck.referenceNo}
                  setReferenceNo={stockCheck.setReferenceNo}
                  handleStockCheckOrderChange={stockCheck.handleStockCheckOrderChange}
                  handleStockCheckSubmit={stockCheck.handleStockCheckSubmit}
                  handleStockDetailChange={stockCheck.handleStockDetailChange}
                  handleConfirmRow={stockCheck.handleConfirmRow}
                  handleCompleteCheck={stockCheck.handleCompleteCheck}
                  poItemOptions={stockCheck.poItemOptions}
                  isLoading={stockCheck.isLoading}
                />
              )}

              {/* View Corrected Stock */}
              {currentScreen === 'corrected' && (
                <ViewCorrectedStock
                  correctedOrderId={correctedOrderId}
                  setCorrectedOrderId={setCorrectedOrderId}
                  correctedWdrNo={correctedWdrNo}
                  setCorrectedWdrNo={setCorrectedWdrNo}
                  showCorrectedDropdown={showCorrectedDropdown}
                  setShowCorrectedDropdown={setShowCorrectedDropdown}
                  showCorrectedDetails={showCorrectedDetails}
                  setShowCorrectedDetails={setShowCorrectedDetails}
                  correctedStockData={correctedStockData}
                  setCorrectedStockData={setCorrectedStockData}
                  expandedCorrectedRows={expandedCorrectedRows}
                  setExpandedCorrectedRows={setExpandedCorrectedRows}
                  correctedPalletBoxData={correctedPalletBoxData}
                  handleCorrectedOrderChange={handleCorrectedOrderChange}
                />
              )}

              {/* Comparison Report */}
              {currentScreen === 'compare' && (
                <ComparisonReport
                  compareOrderId={comparison.compareOrderId}
                  setCompareOrderId={comparison.setCompareOrderId}
                  compareWdrNo={comparison.compareWdrNo}
                  setCompareWdrNo={comparison.setCompareWdrNo}
                  showCompareDropdown={comparison.showCompareDropdown}
                  setShowCompareDropdown={comparison.setShowCompareDropdown}
                  showComparisonReport={comparison.showComparisonReport}
                  setShowComparisonReport={comparison.setShowComparisonReport}
                  activeReportTab={comparison.activeReportTab}
                  setActiveReportTab={comparison.setActiveReportTab}
                  showWscSuccessMessage={comparison.showWscSuccessMessage}
                  setShowWscSuccessMessage={comparison.setShowWscSuccessMessage}
                  comparisonReportData={comparison.comparisonReportData}
                  reviewData={comparison.reviewData}
                  discrepancyData={comparison.discrepancyData}
                  handleCompareOrderChange={comparison.handleCompareOrderChange}
                  handleGenerateReport={comparison.handleGenerateReport}
                  handleSendToWsc={comparison.handleSendToWsc}
                  handleDownloadExcel={comparison.handleDownloadExcel}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <UserProvider>
      <AppContent />
    </UserProvider>
  );
}