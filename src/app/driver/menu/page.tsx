'use client';

import React from 'react';
import { useSearchParams } from 'next/navigation';
import { usePos } from '@/hooks/usePos';
import { ProductGrid } from '@/components/pos/ProductGrid';
import type { ProductWithCategory } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { ShoppingCart } from 'lucide-react';
import { ProductCustomizationModal } from '@/components/pos/ProductCustomizationModal';
import { DriverCart } from '@/components/driver/DriverCart';
import { useToast } from '@/hooks/use-toast';
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { getCategoryClass } from '@/lib/categoryColors';

const DriverUrlSync = () => {
    const searchParams = useSearchParams();
    const { setOrderType, setOrderInfo, orderInfo } = usePos();

    React.useEffect(() => {
        const driverName = searchParams.get('driverName');
        const driverPhone = searchParams.get('driverPhone');

        if (driverName && driverName !== orderInfo.clientName) {
            setOrderType('delivery');
            setOrderInfo({
                clientName: driverName,
                phone: driverPhone || '',
                address: '',
                isExternalDriver: true,
                tableNumber: '',
                driverId: 'external',
                driverName: driverName
            });
        }
    }, [searchParams, setOrderType, setOrderInfo, orderInfo.clientName]);

    return null;
};

const DriverMenuContent = () => {
    const { selectProduct, addToOrder, products, categories } = usePos();
    const { toast } = useToast();
    
    const handleProductSelect = (product: ProductWithCategory) => {
        const catName = product.categoryName?.toUpperCase() || "";
        const isDrink = catName.includes('BOISSON') || product.categoryId === 'cat11';
        
        if (isDrink) {
            addToOrder(product);
            toast({
                title: "Ajouté",
                description: `${product.name} ajouté au panier livreur.`,
                duration: 1500,
            });
        } else {
            selectProduct(product);
        }
    };

    const groupedProducts = React.useMemo(() => {
        return categories
            .map(category => ({ 
                ...category, 
                products: products.filter(p => p && p.categoryId === category.id) 
            }))
            .filter(category => category.products.length > 0)
    }, [products, categories]);

    return (
        <div className="flex-1 min-h-0 flex flex-col">
            <div className="flex-1 min-h-0 p-2 md:hidden overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                <Accordion type="multiple" className="w-full space-y-2">
                    {groupedProducts.map(category => (
                        <AccordionItem value={category.id} key={category.id} className="border-b-0 rounded-none bg-black">
                            <AccordionTrigger className="p-4 text-lg font-black uppercase tracking-tighter text-white">
                                {category.name}
                            </AccordionTrigger>
                            <AccordionContent>
                                <div className="grid grid-cols-4 gap-px bg-black border-b border-black pt-0">
                                    {category.products.map(product => {
                                        if (!product) return null;
                                        const isOutOfStock = product.isOutOfStock || product.categoryIsOutOfStock;
                                        const catName = product.categoryName?.toUpperCase() || "";
                                        const isWhiteText = catName === 'PIZZA' || catName === 'D. MLAWI' || catName === 'DESSERT' || catName === 'ENTREE' || catName === 'SALADE';
                                        const productName = product.name || "";
                                        
                                        let displayPrice: number | null = null;
                                        if (typeof product.price === 'number') {
                                            displayPrice = product.price;
                                        } else if (typeof product.price === 'string') {
                                            const parsed = parseFloat(product.price);
                                            if (!isNaN(parsed)) displayPrice = parsed;
                                        } else if (product.sizes && product.sizes.length > 0) {
                                            displayPrice = product.sizes[0].price;
                                        } else if (product.price && typeof product.price === 'object') {
                                            const vals = Object.values(product.price);
                                            if (vals.length > 0 && typeof vals[0] === 'number') {
                                                displayPrice = vals[0];
                                            }
                                        }
                                        
                                        return (
                                            <Card
                                                key={product.id}
                                                onClick={() => !isOutOfStock && handleProductSelect(product)}
                                                className={cn(
                                                    "h-20 flex flex-col items-center justify-center text-center relative rounded-none border-0 transition-all active:scale-95 cursor-pointer hover:brightness-110 p-0 m-0 overflow-hidden font-sans",
                                                    getCategoryClass(product.categoryName),
                                                    isOutOfStock && 'opacity-50 grayscale cursor-not-allowed',
                                                    isWhiteText ? "text-white" : "text-black"
                                                )}
                                            >
                                                {isOutOfStock && (
                                                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center z-10 pointer-events-none">
                                                        <span className="text-white font-black text-[9px] -rotate-12 border border-white px-0.5 uppercase">ÉPUISÉ</span>
                                                    </div>
                                                )}
                                                <CardContent className="p-1 w-full h-full flex flex-col items-center justify-center relative pointer-events-none">
                                                    <span className="uppercase text-[10px] font-black tracking-tighter text-center leading-none mb-0.5">
                                                        {product.categoryName}
                                                    </span>
                                                    <div className="flex flex-col items-center justify-center leading-[0.95]">
                                                        {productName.split(' ').map((word, i) => (
                                                            <span key={i} className="uppercase text-[10px] font-black tracking-tighter block text-center">
                                                                {word}
                                                            </span>
                                                        ))}
                                                    </div>
                                                    {displayPrice !== null && displayPrice > 0 && (
                                                        <span className="absolute bottom-0.5 right-1 text-[9px] font-black text-white leading-none">
                                                            {displayPrice.toFixed(3)}
                                                        </span>
                                                    )}
                                                </CardContent>
                                            </Card>
                                        )
                                    })}
                                </div>
                            </AccordionContent>
                        </AccordionItem>
                    ))}
                </Accordion>
            </div>
            <div className="hidden md:block flex-1 min-h-0">
                <ProductGrid onProductSelect={handleProductSelect} />
            </div>
        </div>
    );
};

export default function DriverMenuPage() {
    const { settings, orderItems, orderInfo } = usePos();

    return (
        <Sheet>
            <div className="h-[100dvh] fixed inset-0 bg-background flex flex-col overflow-hidden">
                <header className="text-center p-4 border-b relative bg-white shadow-sm flex-shrink-0">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2">
                         {orderItems.length > 0 && (
                            <SheetTrigger asChild>
                                <Button size="sm" className="bg-primary hover:bg-primary/90 text-primary-foreground font-black">
                                    <ShoppingCart className="mr-2 h-4 w-4"/>
                                    PANIER ({orderItems.length})
                                </Button>
                            </SheetTrigger>
                        )}
                    </div>
                    <h1 className="text-2xl font-black tracking-tighter text-foreground uppercase">
                        {settings.restaurantName || "DANMARKI-V2"}
                    </h1>
                    <p className="text-blue-600 font-black text-xs uppercase tracking-widest">
                        ESPACE LIVREUR : {orderInfo.clientName || "IDENTIFICATION..."}
                    </p>
                </header>
                
                <React.Suspense fallback={null}>
                    <DriverUrlSync />
                </React.Suspense>
                <DriverMenuContent />
            </div>
            <SheetContent className="w-full sm:max-w-md p-0 flex flex-col" side="right">
                 <SheetTitle className="sr-only">Votre Commande Livreur</SheetTitle>
                 <DriverCart />
            </SheetContent>
            <ProductCustomizationModal />
        </Sheet>
    );
}
