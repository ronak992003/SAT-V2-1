import React from 'react';
import { User as UserIcon, ChevronDown } from 'lucide-react';
import { useUser, User, UserRole } from '../contexts/UserContext';

const availableUsers: User[] = [
  {
    id: '1',
    name: 'Stock Control User',
    user_type: 'stock-control',
    email: 'stock.control@example.com',
  },
  {
    id: '2',
    name: 'Goods In User',
    user_type: 'goods-in',
    email: 'goods.in@example.com',
  },
  {
    id: '3',
    name: 'Admin User',
    user_type: 'admin',
    email: 'admin@example.com',
  },
];

export const UserSelector: React.FC = () => {
  const { currentUser, setCurrentUser } = useUser();
  const [isOpen, setIsOpen] = React.useState(false);

  const handleUserSwitch = (user: User) => {
    setCurrentUser(user);
    setIsOpen(false);
  };

  React.useEffect(() => {
    const handleClickOutside = () => setIsOpen(false);
    if (isOpen) {
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }
  }, [isOpen]);

  if (!currentUser) return null;

  const getRoleBadgeColor = (user_type: UserRole) => {
    switch (user_type) {
      case 'stock-control':
        return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'goods-in':
        return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const getRoleLabel = (user_type: UserRole) => {
    switch (user_type) {
      case 'stock-control':
        return 'Stock Control';
      case 'goods-in':
        return 'Goods In';
      default:
        return user_type;
    }
  };

  return (
    <div className="relative" onClick={(e) => e.stopPropagation()}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-3 px-4 py-3 bg-white rounded-xl shadow-md hover:shadow-lg transition-all duration-200 border border-slate-200 w-full"
      >
        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
          <UserIcon className="w-5 h-5 text-white" />
        </div>
        <div className="flex-1 text-left">
          <div className="text-sm text-slate-900" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600 }}>
            {currentUser.name}
          </div>
          <div className="text-xs text-slate-500 mt-0.5">{currentUser.email}</div>
        </div>
        <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50 overflow-hidden">
          <div className="px-3 py-2 text-xs text-slate-500 uppercase tracking-wide" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600 }}>
            Switch User
          </div>
          {availableUsers.map((user) => (
            <button
              key={user.id}
              onClick={() => handleUserSwitch(user)}
              className={`w-full px-4 py-3 flex items-center gap-3 hover:bg-slate-50 transition-colors ${
                currentUser.id === user.id ? 'bg-blue-50' : ''
              }`}
            >
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                user.user_type === 'stock-control' 
                  ? 'bg-gradient-to-br from-blue-500 to-blue-600' 
                  : 'bg-gradient-to-br from-emerald-500 to-emerald-600'
              }`}>
                <UserIcon className="w-4 h-4 text-white" />
              </div>
              <div className="flex-1 text-left">
                <div className="text-sm text-slate-900" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 500 }}>
                  {user.name}
                </div>
                <div className="text-xs text-slate-500 mt-0.5">{user.email}</div>
              </div>
              <span className={`text-xs px-2 py-1 rounded-md border ${getRoleBadgeColor(user.user_type)}`} style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 500 }}>
                {getRoleLabel(user.user_type)}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default UserSelector;