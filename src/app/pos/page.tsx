'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { usePos } from '@/hooks/usePos';
import { ProductGrid } from '@/components/pos/ProductGrid';
import { OrderSummary } from '@/components/pos/OrderSummary';
import { PosHeader } from '@/components/pos/PosHeader';
import { ProductCustomizationModal } from '@/components/pos/ProductCustomizationModal';

export default function POSPage() {
  const router = useRouter();
  const { selectProduct } = usePos();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const user = localStorage.getItem('user');
    if (!user) {
      router.replace('/login');
    } else {
      setIsAuthenticated(true);
    }
    setIsLoading(false);
  }, [router]);

  // Ouvrir le modal de personnalisation
  const handleProductSelect = (product: any) => {
    console.log('Produit sélectionné:', product.name);
    selectProduct(product);  // ✅ Définit selectedProduct dans le contexte
  };

  if (isLoading) {
    return (
      <div className="h-screen w-screen bg-primary flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-black border-t-transparent"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-primary">
      <div className="flex-shrink-0">
        <PosHeader />
      </div>
      <div className="flex-1 flex overflow-hidden min-h-0">
        <div className="flex-1 overflow-hidden">
          <ProductGrid onProductSelect={handleProductSelect} />
        </div>
        <div className="w-[191px] flex-shrink-0 overflow-hidden border-l border-black/10">
          <OrderSummary />
        </div>
      </div>
      
      {/* Modal de personnalisation - utilise le contexte */}
      <ProductCustomizationModal />
    </div>
  );
}