import { useContext } from 'react';
import { CustomerAuthContext, type CustomerAuthContextType } from '@/context/CustomerAuthContextDef';

export function useCustomerAuth(): CustomerAuthContextType {
  const context = useContext(CustomerAuthContext);
  if (!context) {
    throw new Error('useCustomerAuth must be used within a CustomerAuthProvider');
  }
  return context;
}
