// src/components/pos/ProductGrid.tsx
'use client';

import * as React from 'react';
import type { ProductWithCategory } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { usePos } from '@/hooks/usePos';

export const getCategoryClass = (categoryName: string) => {
  const name = categoryName?.trim().toUpperCase();
  switch (name) {
    case 'PIZZA': return 'bg-[#0022ff] text-white';
    case 'MAKLOUB': return 'bg-[#facc15] text-black';
    case 'BAGUETTE': return 'bg-[#f472b6] text-black';
    case 'CORNET': return 'bg-[#a3e635] text-black';
    case 'CHAMI': return 'bg-[#fb923c] text-black';
    case 'TACOS': return 'bg-[#ef4444] text-black';
    case 'LIBANAIS': return 'bg-[#a855f7] text-black';
    case 'TABOUNA': return 'bg-[#2dd4bf] text-black';
    case 'MLAWI': return 'bg-[#22c55e] text-black';
    case 'D. MLAWI': return 'bg-[#2563eb] text-white';
    case 'BOISSONS': return 'bg-[#cbd5e1] text-black';
    case 'DESSERT': return 'bg-[#ec4899] text-white';
    case 'ENTREE': return 'bg-[#f97316] text-white';
    case 'SALADE': return 'bg-[#84cc16] text-white';
    default: return 'bg-[#475569] text-white';
  }
}

export const ProductGrid = ({ onProductSelect }: ProductGridProps) => {
    const { products, productsLoading } = usePos();

    if (productsLoading && products.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-full w-full bg-[#1a1f4d] p-12 text-center">
                <p className="text-white font-black uppercase tracking-widest animate-pulse">Chargement du menu...</p>
            </div>
        );
    }

    if (products.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-full w-full bg-[#1a1f4d] p-12 text-center">
                <p className="text-white font-black uppercase tracking-widest">Aucun produit disponible</p>
                <p className="text-white/60 text-xs mt-2 uppercase font-bold">Ajoutez des produits dans les paramètres</p>
            </div>
        );
    }

    const formatPrice = (price: number) => price.toFixed(3);
    const sizeOrder: Record<string, number> = { 'S': 1, 'M': 2, 'L': 3, 'XL': 4 };

    const getPriceDisplay = (product: ProductWithCategory) => {
        if (product.sizes && product.sizes.length > 0) {
            const sortedSizes = [...product.sizes].sort((a, b) => {
                const orderA = sizeOrder[a.name.toUpperCase()] || 99;
                const orderB = sizeOrder[b.name.toUpperCase()] || 99;
                return orderA - orderB;
            });
            return sortedSizes.map(size => ({ name: size.name, price: size.price }));
        }
        if (typeof product.price === 'number') {
            return { simple: product.price };
        }
        if (product.price && typeof product.price === 'object') {
            const entries = Object.entries(product.price);
            if (entries.length > 0 && typeof entries[0][1] === 'number') {
                const sortedEntries = [...entries].sort((a, b) => {
                    const orderA = sizeOrder[a[0].toUpperCase()] || 99;
                    const orderB = sizeOrder[b[0].toUpperCase()] || 99;
                    return orderA - orderB;
                });
                return sortedEntries.map(([name, price]) => ({ name, price: price as number }));
            }
        }
        if (typeof product.price === 'string') {
            const parsed = parseFloat(product.price);
            if (!isNaN(parsed)) return { simple: parsed };
        }
        return null;
    };

    return (
        <div className="w-full h-full bg-[#1a1f4d] p-0 m-0 overflow-y-auto scrollbar-hide [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            <div className="grid grid-cols-12 gap-px bg-black border-b border-black min-h-full">
                {products.map((product, idx) => {
                    if (!product) return <div key={`empty-${idx}`} className="h-20 sm:h-24 bg-black/20" />;
                    
                    const isOutOfStock = product.isOutOfStock || product.categoryIsOutOfStock;
                    const catName = product.categoryName?.toUpperCase() || "";
                    const isWhiteText = catName === 'PIZZA' || catName === 'D. MLAWI' || catName === 'DESSERT' || catName === 'ENTREE' || catName === 'SALADE';
                    const productName = product.name || "";
                    const priceDisplay = getPriceDisplay(product);
                    
                    return (
                        <div key={`${product.id}-${idx}`} className="col-span-1">
                            <Card
                                onClick={() => !isOutOfStock && onProductSelect(product)}
                                className={cn(
                                    "h-20 sm:h-24 flex flex-col items-center justify-center text-center relative rounded-none border-0 transition-all active:scale-95 cursor-pointer hover:brightness-110 p-0 m-0 overflow-hidden font-sans",
                                    getCategoryClass(product.categoryName),
                                    isOutOfStock && 'opacity-50 grayscale cursor-not-allowed',
                                    isWhiteText ? "text-white" : "text-black"
                                )}
                            >
                                {isOutOfStock && (
                                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center z-10 pointer-events-none">
                                        <span className="text-white font-black text-[10px] -rotate-12 border-2 border-white px-1 uppercase">ÉPUISÉ</span>
                                    </div>
                                )}
                                <CardContent className="p-1 w-full h-full flex flex-col items-center justify-center relative pointer-events-none">
                                    <span className="uppercase text-[15px] font-[900] tracking-tighter text-center leading-none mb-1">
                                        {product.categoryName}
                                    </span>
                                    <div className="flex flex-col items-center justify-center leading-[0.95]">
                                        {productName.split(' ').map((word, i) => (
                                            <span key={i} className="uppercase text-[15px] font-[900] tracking-tighter block text-center">
                                                {word}
                                            </span>
                                        ))}
                                    </div>
                                    
                                    <div className="absolute bottom-0.5 right-1 text-white font-black leading-none">
                                        {priceDisplay ? (
                                            Array.isArray(priceDisplay) ? (
                                                <div className="flex flex-col items-end text-[8px]">
                                                    {priceDisplay.map(({ name, price }) => (
                                                        <span key={name}>
                                                            {name} {formatPrice(price)}
                                                        </span>
                                                    ))}
                                                </div>
                                            ) : (
                                                <span className="text-[10px]">
                                                    {formatPrice(priceDisplay.simple)}
                                                </span>
                                            )
                                        ) : null}
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

interface ProductGridProps {
  onProductSelect: (product: ProductWithCategory) => void;
}