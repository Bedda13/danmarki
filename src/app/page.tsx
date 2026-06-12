
'use client';

import * as React from 'react';
import { PosHeader } from '@/components/pos/PosHeader';
import { ProductGrid } from '@/components/pos/ProductGrid';
import { OrderSummary } from '@/components/pos/OrderSummary';
import { ProductCustomizationModal } from '@/components/pos/ProductCustomizationModal';
import { usePos } from '@/hooks/usePos';
import { useUser } from '@/firebase';
import { useRouter } from 'next/navigation';
import type { ProductWithCategory } from '@/lib/types';

const PosLayout = () => {
  const { addToOrder, selectProduct, setOrderInfo } = usePos();
  const { user, isUserLoading } = useUser();

  const handleProductSelect = (product: ProductWithCategory) => {
    const isDrink = product.categoryName?.toUpperCase().includes('BOISSON') || product.categoryId === 'cat11';
    if (!isDrink) {
      selectProduct(product);
    } else {
      addToOrder(product);
    }
  };

  React.useEffect(() => {
    if (user && !isUserLoading) {
      setOrderInfo(prev => {
        if (prev.isExternalDriver) {
          return {
            tableNumber: '',
            clientName: '',
            phone: '',
            address: '',
            isExternalDriver: false,
            driverId: '',
            driverName: ''
          };
        }
        return prev;
      });
    }
  }, [user, isUserLoading, setOrderInfo]);

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-background text-black font-body">
      <PosHeader />
      <main className="flex flex-1 min-h-0 overflow-hidden">
        {/* GRILLE FLUIDE */}
        <div className="flex-1 h-full">
          <ProductGrid onProductSelect={handleProductSelect} />
        </div>
        {/* RÉSUMÉ FIXE À 191PX (167px + 24px) */}
        <aside className="w-[191px] flex-shrink-0 h-full overflow-hidden bg-yellow-400">
          <OrderSummary />
        </aside>
      </main>
      <ProductCustomizationModal />
    </div>
  );
};

export default function Home() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const [isMounted, setIsMounted] = React.useState(false);

  React.useEffect(() => {
    setIsMounted(true);
  }, []);

  React.useEffect(() => {
    if (isMounted && !isUserLoading && !user) {
      router.replace('/login');
    }
  }, [isMounted, user, isUserLoading, router]);

  if (!isMounted) {
    return <div className="h-screen w-screen bg-primary" />;
  }

  if (isUserLoading) {
    return (
      <div className="h-screen w-screen bg-primary flex items-center justify-center text-black">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-black border-t-transparent"></div>
          <span className="font-black uppercase tracking-tighter">Chargement...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return <PosLayout />;
}
