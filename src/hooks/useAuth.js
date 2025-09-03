import { useContext } from 'react';
import AuthContext from '../context/AuthContext';

/**
 * Custom hook to access the auth context
 * @returns {Object} Auth context value
 */
export function useAuth() {
  return useContext(AuthContext);
}

