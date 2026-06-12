
'use client';

import * as React from 'react';
import type { ProductWithCategory } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { usePos } from '@/hooks/usePos';
import { Button } from '@/components/ui/button';
import { Power, Edit, Trash2 } from 'lucide-react';
import { getCategoryClass } from '@/lib/categoryColors';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface ProductManagerProps {
  onProductSelect: (product?: ProductWithCategory) => void;
}

const ProductManager = ({ onProductSelect }: ProductManagerProps) => {
  const { products, toggleProductStock, deleteProduct } = usePos();
  const [isAlertOpen, setIsAlertOpen] = React.useState(false);
  const [productToDelete, setProductToDelete] = React.useState<string | null>(null);

  const handleDeleteClick = (e: React.MouseEvent, productId: string) => {
    e.stopPropagation();
    setProductToDelete(productId);
    setIsAlertOpen(true);
  };

  const confirmDelete = () => {
    if (productToDelete) {
      deleteProduct(productToDelete);
    }
    setIsAlertOpen(false);
    setProductToDelete(null);
  };

  const realProducts = React.useMemo(() => {
    return products?.filter(p => p !== null && p.id) || [];
  }, [products]);

  return (
    <div className="p-0 pb-24">
        <div className="grid grid-cols-12 gap-[2px] bg-black/5 border-0">
            {realProducts.map((product, idx) => {
                const isOutOfStock = product.isOutOfStock || product.categoryIsOutOfStock;
                const catName = product.categoryName?.toUpperCase() || "";
                const isWhiteText = catName === 'PIZZA' || catName === 'D. MLAWI' || catName === 'DESSERT' || catName === 'ENTREE' || catName === 'SALADE';
                const productName = product.name || "";

                return (
                    <Card
                        key={`${product.id}-${idx}`}
                        className={cn(
                            "h-24 flex flex-col items-center justify-center text-center shadow-none relative rounded-md border-0 overflow-hidden transition-all font-sans",
                            getCategoryClass(product.categoryName),
                            isOutOfStock && 'opacity-50 grayscale'
                        )}
                    >
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => onProductSelect(product)}
                            className="absolute top-1 left-1 h-5 w-5 rounded-full z-20 shadow-sm border bg-white/90 text-blue-600 hover:bg-white p-0"
                        >
                            <Edit size={10} strokeWidth={2} />
                        </Button>
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => toggleProductStock(product.id)}
                            className={cn(
                                "absolute top-1 right-1 h-5 w-5 rounded-full z-20 shadow-sm border p-0",
                                product.isOutOfStock ? "bg-red-600 text-white hover:bg-red-700" : "bg-white/90 text-green-600 hover:bg-white"
                            )}
                        >
                            <Power size={10} strokeWidth={2} />
                        </Button>
                        
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={(e) => handleDeleteClick(e, product.id)}
                            className="absolute bottom-1 right-1 h-5 w-5 rounded-full z-20 shadow-sm border bg-white/90 text-red-600 hover:bg-white p-0"
                        >
                            <Trash2 size={10} strokeWidth={2} />
                        </Button>

                        <CardContent className="p-0 w-full h-full flex flex-col items-center justify-center cursor-pointer" onClick={() => onProductSelect(product)}>
                            <div className={cn(
                                "flex flex-col items-center justify-center w-full px-0",
                                isWhiteText ? "text-white" : "text-black"
                            )}>
                                <span className="uppercase text-[15px] font-[900] tracking-tighter leading-none mb-1">
                                    {product.categoryName}
                                </span>
                                <div className="flex flex-col items-center justify-center leading-[0.9]">
                                    {productName.split(' ').map((word, i) => (
                                        <span key={i} className="uppercase text-[15px] font-[900] tracking-tighter block text-center">
                                            {word}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </CardContent>
                        {isOutOfStock && (
                            <div className="absolute inset-0 bg-black/20 flex items-center justify-center pointer-events-none">
                                <span className="text-white font-black text-[10px] -rotate-12 border border-white px-1 tracking-tighter uppercase">ÉPUISÉ</span>
                            </div>
                        )}
                    </Card>
                )
            })}
        </div>

        <AlertDialog open={isAlertOpen} onOpenChange={setIsAlertOpen}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Supprimer le produit ?</AlertDialogTitle>
                    <AlertDialogDescription>
                        Cette action est irréversible. Le produit sera définitivement retiré du menu.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Annuler</AlertDialogCancel>
                    <AlertDialogAction onClick={confirmDelete} className="bg-destructive hover:bg-destructive/90">
                        Supprimer
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    </div>
  );
};

export default ProductManager;
