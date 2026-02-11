import React, { useState } from 'react';
import { 
  Upload, 
  Edit, 
  ClipboardCheck, 
  FileCheck, 
  BarChart3, 
  ChevronDown, 
  ChevronUp,
  Package,
  FileText,
  Eye,
  CheckSquare,
  LogOut
} from 'lucide-react';
import { useUser } from '../contexts/UserContext';
import { useAppDispatch, useAppSelector } from '../storeHooks';
import { logout } from '../authSlice';

type Screen = 'upload' | 'manual' | 'stockCheck' | 'corrected' | 'compare';
type AdminTab = 'dashboard' | 'user-list' | 'add-user';

interface SidebarProps {
  currentScreen: Screen;
  onScreenChange: (screen: Screen) => void;
  isAdminMode?: boolean;
  adminActiveTab?: AdminTab;
  setAdminActiveTab?: (tab: AdminTab) => void;
  onExitAdmin?: () => void;
  setIsAdminMode?: (value: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentScreen, onScreenChange, isAdminMode = false, adminActiveTab, setAdminActiveTab, onExitAdmin ,setIsAdminMode}) => {
  const dispatch = useAppDispatch();
  const { currentUser, hasAccess } = useUser();
  const userEmail = useAppSelector(state => state.auth.user?.email);
  const [stockControlExpanded, setStockControlExpanded] = useState(true);
  const [goodsInExpanded, setGoodsInExpanded] = useState(true);

  const handleLogout = () => {
    dispatch(logout());
  };

  const stockControlModules = [
    { id: 'upload' as Screen, label: 'Upload Files', icon: Upload },
    { id: 'manual' as Screen, label: 'Edit/View Files', icon: Edit },
    { id: 'corrected' as Screen, label: 'View Corrected Stock', icon: CheckSquare },
    { id: 'compare' as Screen, label: 'Comparison Report', icon: BarChart3 },
  ];

  const goodsInModules = [
    { id: 'upload' as Screen, label: 'Upload Files', icon: Upload },
    { id: 'manual' as Screen, label: 'Edit/View Files', icon: Edit },
    { id: 'stockCheck' as Screen, label: 'Stock Check', icon: Eye },
    { id: 'corrected' as Screen, label: 'View Corrected Stock', icon: CheckSquare },
  ];

  if (!currentUser) return null;

  const renderModule = (module: { id: Screen; label: string; icon: React.ElementType }) => {
    if (!hasAccess(module.id)) return null;

    const Icon = module.icon;
    const isActive = currentScreen === module.id;

    return (
      <div
        key={module.id}
        className={`
          px-4 py-2.5 mb-1 rounded-lg cursor-pointer transition-all duration-200 flex items-center gap-3
          ${isActive 
            ? 'bg-blue-500/10 text-blue-400 border border-blue-500/30' 
            : 'hover:bg-slate-700/30 text-slate-300 hover:text-white'
          }
        `}
        onClick={() => onScreenChange(module.id)}
      >
        <Icon className="w-4 h-4 shrink-0" />
        <span className="text-sm">{module.label}</span>
      </div>
    );
  };

  return (
    <div className="w-72 bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 text-white shadow-2xl border-r border-slate-700 flex flex-col">
      <div className="p-5 border-b border-slate-700/50">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
            <Package className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg mb-0" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600 }}>
              Stock Accepting Tool
            </h2>
          </div>
        </div>
      </div>

      {isAdminMode && currentUser?.user_type === 'admin' ? (
        <div className="flex-1 overflow-y-auto flex flex-col">
           <div className="p-5 border-b border-slate-700/50">
            <h2 className="text-lg mb-0" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600 }}>Admin Panel</h2>
          </div>
          <nav className="flex-1 px-3 py-4 overflow-y-auto">
            <button
              className={`w-full text-left px-4 py-2.5 mb-1 rounded-lg cursor-pointer transition-all duration-200 flex items-center gap-3 ${adminActiveTab === 'dashboard' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/30' : 'hover:bg-slate-700/30 text-slate-300 hover:text-white'}`}
              onClick={() => setAdminActiveTab && setAdminActiveTab('dashboard')}
            >
              <ClipboardCheck className="w-4 h-4 shrink-0" />
              <span className="text-sm">Dashboard</span>
            </button>
            <button
              className={`w-full text-left px-4 py-2.5 mb-1 rounded-lg cursor-pointer transition-all duration-200 flex items-center gap-3 ${adminActiveTab === 'user-list' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/30' : 'hover:bg-slate-700/30 text-slate-300 hover:text-white'}`}
              onClick={() => setAdminActiveTab && setAdminActiveTab('user-list')}
            >
              <FileText className="w-4 h-4 shrink-0" />
              <span className="text-sm">User List</span>
            </button>
            <button
              className={`w-full text-left px-4 py-2.5 mb-1 rounded-lg cursor-pointer transition-all duration-200 flex items-center gap-3 ${adminActiveTab === 'add-user' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/30' : 'hover:bg-slate-700/30 text-slate-300 hover:text-white'}`}
              onClick={() => setAdminActiveTab && setAdminActiveTab('add-user')}
            >
              <Upload className="w-4 h-4 shrink-0" />
              <span className="text-sm">Add User</span>
            </button>
          </nav>

          <div className="p-5 border-t border-slate-700/50">
            {userEmail && <h4 className="text-slate-400 mb-3 truncate text-center">{userEmail}</h4>}
            <button
              className="w-full flex items-center justify-center gap-2 px-3 mb-2 py-2 rounded-lg bg-slate-700 hover:bg-slate-800 text-white transition-colors"
              onClick={onExitAdmin}
            >
              Switch to User
            </button>
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-red-600/20 hover:bg-red-600/30 text-red-400 transition-colors duration-200"
            >
              <LogOut className="w-4 h-4" />
              <span className="text-sm font-medium">Logout</span>
            </button>
          </div>
        </div>
      ) : (
        <>
          <nav className="px-3 py-4 flex-1 overflow-y-auto">
            <div className="mb-3">
              <button
                onClick={() => setStockControlExpanded(!stockControlExpanded)}
                className="w-full px-3 py-2.5 mb-2 rounded-lg flex items-center justify-between text-slate-300 hover:bg-slate-700/30 transition-all duration-200"
              >
                <div className="flex items-center gap-2.5">
                  <ClipboardCheck className="w-4.5 h-4.5 text-blue-400" />
                  <span className="text-sm" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 500 }}>
                    Stock Control
                  </span>
                </div>
                {stockControlExpanded ? (
                  <ChevronUp className="w-4 h-4 text-slate-400" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-400" />
                )}
              </button>
              
              {stockControlExpanded && (
                <div className="ml-2 space-y-0.5 border-l-2 border-slate-700/50 pl-2">
                  {stockControlModules.map(renderModule)}
                </div>
              )}
            </div>

            <div className="mb-3">
              <button
                onClick={() => setGoodsInExpanded(!goodsInExpanded)}
                className="w-full px-3 py-2.5 mb-2 rounded-lg flex items-center justify-between text-slate-300 hover:bg-slate-700/30 transition-all duration-200"
              >
                <div className="flex items-center gap-2.5">
                  <FileText className="w-4.5 h-4.5 text-emerald-400" />
                  <span className="text-sm" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 500 }}>
                    Goods In
                  </span>
                </div>
                {goodsInExpanded ? (
                  <ChevronUp className="w-4 h-4 text-slate-400" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-400" />
                )}
              </button>
              
              {goodsInExpanded && (
                <div className="ml-2 space-y-0.5 border-l-2 border-slate-700/50 pl-2">
                  {goodsInModules.map(renderModule)}
                </div>
              )}
            </div>
          </nav>

          <div className="p-5 border-b border-slate-700/50">
            <div className="flex items-center gap-3 mb-1">
              <div className='w-100 text-center'>
                {userEmail && (
                  <h4 className="text-slate-400 mb-3 truncate text-center">{userEmail}</h4>
                )}
                {currentUser?.user_type === 'admin' && (
         
              <button
              className="w-full flex items-center justify-center gap-2 px-3 py-2 mb-2 rounded-lg  bg-blue-500 hover:bg-blue-700 text-white transition-colors" 
                onClick={() => setIsAdminMode && setIsAdminMode(true)}
              >
                Switch to Admin
              </button> 
          )}
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-red-600/20 hover:bg-red-600/30 text-red-400 transition-colors duration-200"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="text-sm font-medium">Logout</span>
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};