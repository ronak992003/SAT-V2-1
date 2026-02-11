import React, { createContext, useContext, useState, ReactNode } from 'react';

export type UserRole = 'stock-control' | 'goods-in' | 'admin';

export interface User {
  id: string;
  name: string;
  user_type: UserRole;
  email: string;
}

interface UserContextType {
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
  hasAccess: (module: string) => boolean;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

// Define module access permissions
const MODULE_PERMISSIONS: Record<UserRole, string[]> = {
  'stock-control': ['upload', 'manual', 'stockCheck', 'corrected', 'compare'],
  'goods-in': ['upload', 'manual', 'stockCheck', 'corrected', 'compare'],
  'admin': ['upload', 'manual', 'stockCheck', 'corrected', 'compare','admin-dashboard', 'admin-user-list', 'admin-add-user'],
};

export const UserProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>({
    id: '1',
    name: 'Admin User',
    user_type: 'admin',
    email: 'admin@example.com',
  });

  const hasAccess = (module: string): boolean => {
    if (!currentUser) return false;
    return MODULE_PERMISSIONS[currentUser.user_type].includes(module);
  };

  return (
    <UserContext.Provider value={{ currentUser, setCurrentUser, hasAccess }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = (): UserContextType => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};