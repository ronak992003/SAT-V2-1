import React, { useRef, useState } from 'react';
import { toast } from 'sonner';
import { API_BASE, API_ENDPOINTS } from '../../config/constants';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Loader2, Upload, FileUp, Download } from 'lucide-react';

interface AdminAddUserProps {
  token: string;
}

export const AdminAddUser: React.FC<AdminAddUserProps> = ({ token }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.xls') && !file.name.endsWith('.xlsx')) {
      toast.error('Please upload an Excel file (.xls or .xlsx)');
      return;
    }

    setSelectedFile(file);
    setSelectedFileName(file.name);
  };

  const handleImport = async () => {
    if (!selectedFile) {
      toast.error('Please select a file first');
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      const res = await fetch(`${API_BASE}${API_ENDPOINTS.ADMIN.REGISTER_FILE_UPLOAD}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });
      const data = await res.json();

      if (res.ok) {
        toast.success(data.msg || 'Users imported successfully!');
        // Clear state
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
        setSelectedFileName(null);
        setSelectedFile(null);
      } else {
        toast.error(data.msg || 'Import failed. Please try again.');
      }
    } catch (err) {
      toast.error('Import failed. Please check your connection and try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleDownloadTemplate = () => {
    const link = document.createElement('a');
    link.href = '/SAT_User_Template.xlsx';
    link.download = 'SAT_User_Template.xlsx';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.info('Downloading template...');
  };

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-xl p-6 shadow-lg">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-white mb-1">Bulk User Import</h2>
            <p className="text-blue-100 text-sm">Import users from Excel file</p>
          </div>
        </div>
      </div>

      <Card className="p-8 shadow-md border-slate-200">
        <div className="space-y-6">
          {/* Instructions */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="font-semibold text-blue-900 mb-2 flex items-center gap-2">
              <FileUp className="h-5 w-5" />
              Instructions
            </h3>
            <ul className="text-sm text-blue-800 space-y-1 ml-7 list-disc">
              <li>Step 1: Download the template</li>
              <li>Step 2: Fill in user details (Name, Email, Role)</li>
              <li>Step 3: Upload the file and click Import</li>
            </ul>
          </div>

          {/* File Upload Area */}
          <div
            className={`border-2 border-dashed rounded-lg p-10 text-center transition-colors ${uploading ? 'border-slate-300 bg-slate-50' : 'border-slate-300 hover:border-blue-400 hover:bg-blue-50/30'
              }`}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              if (uploading) return;
              const file = e.dataTransfer.files?.[0];
              if (file) {
                if (file.name.endsWith('.xls') || file.name.endsWith('.xlsx')) {
                  setSelectedFile(file);
                  setSelectedFileName(file.name);
                } else {
                  toast.error('Please upload an Excel file (.xls or .xlsx)');
                }
              }
            }}
          >
            <input
              type="file"
              accept=".xls,.xlsx"
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden"
              disabled={uploading}
            />

            <div className="flex flex-col items-center gap-4">
              <div className={`p-4 rounded-full ${uploading ? 'bg-slate-100' : 'bg-blue-100'}`}>
                {uploading ? (
                  <Loader2 className="h-10 w-10 text-blue-600 animate-spin" />
                ) : (
                  <Upload className="h-10 w-10 text-blue-600" />
                )}
              </div>

              <div>
                <p className="text-slate-800 font-medium text-lg mb-1">
                  {selectedFileName || 'Drag and drop Excel file here'}
                </p>
                <p className="text-sm text-slate-500">
                  {selectedFileName ? 'Ready to import' : 'or click "Choose File" to browse'}
                </p>
              </div>

              <div className="flex gap-3 mt-4">
                <Button
                  variant="outline"
                  onClick={handleDownloadTemplate}
                  disabled={uploading}
                  className="border-blue-200 text-blue-700 hover:bg-blue-50 hover:text-blue-800"
                >
                  <Download className="mr-2 h-4 w-4" />
                  Download Template
                </Button>

                {!selectedFile ? (
                  <Button
                    onClick={handleUploadClick}
                    disabled={uploading}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    Choose File
                  </Button>
                ) : (
                  <>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setSelectedFile(null);
                        setSelectedFileName(null);
                        if (fileInputRef.current) fileInputRef.current.value = '';
                      }}
                      disabled={uploading}
                      className="border-red-200 text-red-700 hover:bg-red-50"
                    >
                      Remove
                    </Button>
                    <Button
                      onClick={handleImport}
                      disabled={uploading}
                      className="bg-green-600 hover:bg-green-700 text-white"
                    >
                      {uploading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Importing...
                        </>
                      ) : (
                        <>
                          Import Users
                        </>
                      )}
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};
