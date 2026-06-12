'use client';

import { useContext } from 'react';
import { PosContext } from '@/contexts/PosContext';

export const usePos = () => {
  const context = useContext(PosContext);
  if (!context) {
    throw new Error('usePos must be used within a PosProvider');
  }
  return context;
};