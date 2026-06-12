'use client';

import React, { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { usePos } from '@/hooks/usePos';
import { ProductGrid } from '@/components/pos/ProductGrid';
import type { OrderType, ProductWithCategory } from '@/lib/types';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowLeft, ShoppingCart } from 'lucide-react';
import { ProductCustomizationModal } from '@/components/pos/ProductCustomizationModal';
import { ClientCart } from '@/components/client/ClientCart';
import { useToast } from '@/hooks/use-toast';
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
} from "@/components/ui/sheet";

const ClientUrlSync = () => {
    const searchParams = useSearchParams();
    const { setOrderType, orderType, setOrderInfo, orderInfo } = usePos();
    
    React.useEffect(() => {
        if (orderInfo.isExternalDriver) {
            setOrderInfo(prev => ({
                ...prev,
                isExternalDriver: false,
                driverId: '',
                driverName: '',
                clientName: '',
                phone: '',
                address: ''
            }));
        }

        const type = searchParams.get('type');
        const table = searchParams.get('table');

        if (type && type !== orderType) {
            const validOrderTypes = ['table', 'takeaway', 'delivery'];
            if (validOrderTypes.includes(type)) {
                setOrderType(type as OrderType);
            }
        }

        if (table && table !== orderInfo.tableNumber) {
            setOrderInfo(prev => ({ ...prev, tableNumber: table }));
        }
    }, [searchParams, setOrderType, orderType, orderInfo.isExternalDriver, setOrderInfo, orderInfo.tableNumber]);

    return null;
};

const MenuContent = () => {
    const { selectProduct, addToOrder, products, categories } = usePos();
    const { toast } = useToast();
    
    const handleProductSelect = (product: ProductWithCategory) => {
        console.log('Produit sélectionné:', product.name);
        const catName = product.categoryName?.toUpperCase() || "";
        const isDrink = catName.includes('BOISSON') || product.categoryId === 'cat11';
        
        if (isDrink) {
            addToOrder(product, null);
            toast({
                title: "Boisson ajoutée",
                description: `${product.name} est dans votre panier.`,
                duration: 1500,
            });
        } else {
            selectProduct(product);
        }
    };

    return (
        <div className="flex-1 overflow-hidden">
            <ProductGrid onProductSelect={handleProductSelect} />
        </div>
    );
};

export default function ClientMenuPage() {
    const { settings, orderItems, orderType } = usePos();
    const [isSheetOpen, setIsSheetOpen] = React.useState(false);

    console.log('orderItems length:', orderItems.length);

    return (
        <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
            <div className="h-screen w-screen bg-background flex flex-col overflow-hidden">
                {/* Header */}
                <header className="text-center p-4 border-b bg-white shadow-sm flex-shrink-0 relative">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center gap-4">
                        <Button asChild variant="ghost" size="sm">
                            <Link href="/client">
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Retour
                            </Link>
                        </Button>
                    </div>
                    <h1 className="text-2xl font-black tracking-tighter text-foreground uppercase">
                        {settings.restaurantName || "DANMARKI-V2"}
                    </h1>
                    <p className="text-muted-foreground font-bold text-xs uppercase tracking-widest">
                        {orderType === 'delivery' ? 'Livraison' : orderType === 'table' ? 'À Table' : 'À Emporter'}
                    </p>
                    
                    {/* Bouton PANIER à droite */}
                    {orderItems.length > 0 && (
                        <Button 
                            onClick={() => setIsSheetOpen(true)}
                            className="absolute right-4 top-1/2 -translate-y-1/2 bg-primary hover:bg-primary/90 text-primary-foreground font-black"
                            size="sm"
                        >
                            <ShoppingCart className="mr-2 h-4 w-4" />
                            PANIER ({orderItems.length})
                        </Button>
                    )}
                </header>
                
                {/* Contenu principal avec ProductGrid */}
                <React.Suspense fallback={
                    <div className="flex-1 flex items-center justify-center">
                        <p className="text-muted-foreground">Chargement...</p>
                    </div>
                }>
                    <ClientUrlSync />
                    <MenuContent />
                </React.Suspense>
            </div>
            
            {/* Panier latéral */}
            <SheetContent className="w-full sm:max-w-md p-0 flex flex-col" side="right">
                <SheetTitle className="sr-only">Votre Commande</SheetTitle>
                <ClientCart />
            </SheetContent>
            
            {/* Modal de personnalisation */}
            <ProductCustomizationModal />
        </Sheet>
    );
}