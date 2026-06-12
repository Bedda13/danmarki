'use client';

import React, { useState, useEffect } from 'react';
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Store, List, Coffee, Tag, StickyNote, History, BookUser, ArrowLeft, 
  Truck, Users, Settings as SettingsIcon, Smartphone, BarChart, QrCode, PlusCircle, LayoutGrid, ShoppingCart
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { usePos } from '@/hooks/usePos';
import { useRouter } from 'next/navigation';
import CategoryManager from "@/components/settings/CategoryManager";
import ProductManager from "@/components/settings/ProductManager";
import SupplementManager from "@/components/settings/SupplementManager";
import NoteManager from "@/components/settings/NoteManager";
import HistoryTab from "@/components/settings/HistoryTab";
import RestaurantInfoManager from "@/components/settings/RestaurantInfoManager";
import DriverManager from "@/components/settings/DriverManager";
import CustomerManager from '@/components/history/CustomerManager';
import TableManager from '@/components/settings/TableManager';
import type { ProductWithCategory } from '@/lib/types';
import ProductFormModal from '@/components/settings/ProductFormModal';
import CategoryFormModal from '@/components/pos/CategoryFormModal';
import GeneralSettings from '@/components/settings/GeneralSettings';
import InventoryTab from '@/components/settings/InventoryTab';
import ClientAppManager from '@/components/settings/ClientAppManager';
import ExternalDriverAppManager from '@/components/settings/ExternalDriverAppManager';
import PurchaseInvoiceManager from '@/components/settings/PurchaseInvoiceManager';

export default function SettingsPage() {
  const { internalDrivers, externalDrivers, addProduct, addCategory } = usePos();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('info');
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<ProductWithCategory | undefined>(undefined);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  
  useEffect(() => {
    const user = localStorage.getItem('user');
    if (!user) {
      router.replace('/login');
    } else {
      setIsAuthenticated(true);
    }
  }, [router]);

  function handleOpenProductModal(product?: ProductWithCategory) {
    setSelectedProduct(product);
    setIsProductModalOpen(true);
  }

  function handleOpenCategoryModal() {
    setIsCategoryModalOpen(true);
  }

  const TABS = [
    { id: 'info', label: 'Restaurant', icon: Store, component: <RestaurantInfoManager /> },
    { id: 'tables', label: 'Tables', icon: LayoutGrid, component: <TableManager /> },
    { id: 'categories', label: 'Catégories', icon: List, component: <CategoryManager /> },
    { id: 'products', label: 'Produits', icon: Coffee, component: <ProductManager onProductSelect={handleOpenProductModal} /> },
    { id: 'supplements', label: 'Suppléments', icon: Tag, component: <SupplementManager /> },
    { id: 'notes', label: 'Notes', icon: StickyNote, component: <NoteManager /> },
    { id: 'general', label: 'Général', icon: SettingsIcon, component: <GeneralSettings /> },
    { id: 'history', label: 'Historique', icon: History, component: <HistoryTab /> },
    { id: 'inventory', label: 'Inventaire', icon: BarChart, component: <InventoryTab /> },
    { id: 'customers', label: 'Clients', icon: BookUser, component: <CustomerManager /> },
    { id: 'internal_drivers', label: 'Livreurs Internes', icon: Truck, component: <DriverManager drivers={internalDrivers} driverType="internal" /> },
    { id: 'external_drivers', label: 'Livreurs Externes', icon: Users, component: <DriverManager drivers={externalDrivers} driverType="external" /> },
    { id: 'client_app', label: 'QR Code Client', icon: Smartphone, component: <ClientAppManager /> },
    { id: 'external_drivers_app', label: 'QR Codes Livreurs', icon: QrCode, component: <ExternalDriverAppManager /> },
    { id: 'purchase_invoices', label: 'Achats', icon: ShoppingCart, component: <PurchaseInvoiceManager /> },
  ];

  const activeContent = TABS.find(t => t.id === activeTab);

  if (!isAuthenticated) {
    return (
      <div className="h-screen w-screen bg-primary flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-black border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-primary text-black">
      {/* SIDEBAR */}
      <nav className="w-[200px] flex-shrink-0 bg-primary p-0 flex flex-col shadow-sm z-10 border-r border-black/10 overflow-y-auto scrollbar-hide">
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "flex items-center gap-2 pl-4 pr-4 py-3 text-sm font-bold w-full text-left transition-colors",
              activeTab === tab.id
                ? 'bg-blue-600 text-white'
                : 'text-black hover:bg-black/5'
            )}
          >
            <tab.icon size={18} className="shrink-0" />
            <span className="uppercase text-[11px] font-black tracking-tight truncate">
              {tab.label}
            </span>
          </button>
        ))}
      </nav>

      <div className="flex-1 flex flex-col overflow-hidden bg-primary">
        <header className="flex items-center justify-between p-4 border-b border-black/10 bg-primary flex-shrink-0">
          <div className='flex items-center gap-4 flex-1'>
            <Button asChild variant="outline" className="bg-white text-black hover:bg-gray-100 border-black/20">
              <Link href="/pos" className="flex items-center gap-2">
                <ArrowLeft className="h-4 w-4" />
                Retour au POS
              </Link>
            </Button>
            <h1 className="text-lg font-black uppercase tracking-tight text-black">{activeContent?.label}</h1>
          </div>
          {activeTab === 'products' && (
            <Button onClick={() => handleOpenProductModal()} className="bg-blue-600 hover:bg-blue-700 font-bold uppercase text-white">
              <PlusCircle className="mr-2 h-4 w-4" /> Ajouter un produit
            </Button>
          )}
          {activeTab === 'categories' && (
            <Button onClick={() => handleOpenCategoryModal()} className="bg-blue-600 hover:bg-blue-700 font-bold uppercase text-white">
              <PlusCircle className="mr-2 h-4 w-4" /> Ajouter une catégorie
            </Button>
          )}
        </header>
        <main className="flex-1 overflow-y-auto bg-primary scrollbar-hide">
          {activeContent?.component}
        </main>
      </div>

      <ProductFormModal
        isOpen={isProductModalOpen}
        onClose={() => setIsProductModalOpen(false)}
        product={selectedProduct}
      />

      <CategoryFormModal
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
        onSave={(data) => {
          addCategory(data);
          setIsCategoryModalOpen(false);
        }}
      />
    </div>
  );
}