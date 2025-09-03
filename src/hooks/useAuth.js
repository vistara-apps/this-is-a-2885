import { useContext } from 'react';
import AuthContext from '../context/AuthContext';

/**
 * Custom hook for authentication
 * Provides methods for user authentication and profile management
 */
export function useAuth() {
  const context = useContext(AuthContext);
  
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  
  return context;
}

