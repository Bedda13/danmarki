
'use client';

import * as React from 'react';
import { usePos } from '@/hooks/usePos';
import type { SavedOrder, PrintType } from '@/lib/types';
import PrintView from './PrintView';
import { useToast } from '@/hooks/use-toast';

interface PrintPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: PrintType | null;
}

export const PrintPreviewModal = ({ isOpen, onClose, type }: PrintPreviewModalProps) => {
  const { orderItems, orderInfo, orderType, receivedAmount, change, orderNumber, grandTotal, printOrder, taxAmount } = usePos();
  const { toast } = useToast();

  React.useEffect(() => {
    // If it's a manual print from the header, we check current items.
    // Automatic print after payment will use printOrder (which was captured before clearing).
    if (isOpen && orderItems.length === 0 && !printOrder) {
      toast({
        title: 'Commande Vide',
        description: 'Impossible d\'imprimer un ticket pour une commande vide.',
        variant: 'destructive',
      });
      onClose();
    }
  }, [isOpen, orderItems, onClose, toast, printOrder]);
  
  if (!isOpen || !type) {
    return null;
  }

  // BUILD ORDER OBJECT
  // We prefer the printOrder (captured finalized data) if available, otherwise build from current state (manual print)
  const currentOrderForPrint: SavedOrder = printOrder || {
    id: `order-${orderNumber}`,
    orderNumber: orderNumber,
    date: new Date().toISOString(),
    items: [...orderItems],
    total: grandTotal,
    taxAmount: taxAmount,
    orderType: orderType,
    status: 'confirmed',
    tableNumber: orderInfo.tableNumber,
    clientName: orderInfo.clientName,
    phone: orderInfo.phone,
    address: orderInfo.address,
    receivedAmount: parseFloat(receivedAmount) || 0,
    change: change,
    isExternalDriver: orderInfo.isExternalDriver,
  };
  
  if (currentOrderForPrint.items.length === 0) return null;

  return (
    <PrintView 
      order={currentOrderForPrint} 
      type={type} 
      onClose={onClose} 
    />
  );
};
