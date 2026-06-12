
"use client";

import React, { useEffect, useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { Product, Category, ProductSize } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { usePos } from '@/hooks/usePos';
import { Trash2, PlusCircle } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { useKeyboard } from '@/contexts/KeyboardContext';
import { cn } from '@/lib/utils';
import { getCategoryClass } from '@/components/pos/ProductGrid';

const productSchema = z.object({
  name: z.string().min(2, "Le nom du produit est requis."),
  categoryId: z.string().min(1, "La catégorie est requise."),
  price: z.preprocess(
    (val) => (val === "" || val === undefined || val === null ? undefined : parseFloat(String(val))),
    z.number({ invalid_type_error: "Le prix doit être un nombre." }).optional()
  ),
  sizes: z.array(z.object({
    name: z.string().min(1, "Le nom de la taille est requis."),
    price: z.preprocess(
      (val) => parseFloat(String(val)),
      z.number({ required_error: "Le prix de la taille est requis.", invalid_type_error: "Le prix doit être un nombre." })
    ),
  })),
}).refine(data => data.price != null || (data.sizes && data.sizes.length > 0), {
    message: "Un prix de base ou au moins une taille est requis.",
    path: ["price"],
});

type ProductFormData = z.infer<typeof productSchema>;

interface ProductFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  product?: Product;
}

const ProductFormModal = ({ isOpen, onClose, product }: ProductFormModalProps) => {
  const { categories, addProduct, updateProduct } = usePos();
  const { openKeyboard } = useKeyboard();
  const [hasSizes, setHasSizes] = useState(false);

  const { register, handleSubmit, reset, control, watch, setValue, formState: { errors } } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: '',
      categoryId: '',
      price: undefined,
      sizes: [],
    }
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "sizes"
  });
  
  const nameValue = watch('name');
  const priceValue = watch('price');
  const categoryIdValue = watch('categoryId');

  useEffect(() => {
    if (isOpen) {
      if (product) {
        let initialSizes: ProductSize[] = product.sizes || [];
        if (initialSizes.length === 0 && typeof product.price === 'object' && product.price !== null) {
            initialSizes = Object.entries(product.price).map(([name, price]) => ({ 
                name, 
                price: typeof price === 'number' ? price : 0 
            }));
        }

        const productHasSizes = initialSizes.length > 0;
        setHasSizes(productHasSizes);
        
        reset({
          name: product.name,
          categoryId: product.categoryId,
          price: productHasSizes ? undefined : (typeof product.price === 'number' ? product.price : undefined),
          sizes: initialSizes,
        });
      } else {
        setHasSizes(false);
        reset({
          name: '',
          categoryId: '',
          price: undefined,
          sizes: [],
        });
      }
    }
  }, [isOpen, product, reset]);
  
  const onSubmit = (data: ProductFormData) => {
    const finalData = {
        ...data,
        price: hasSizes ? 0 : data.price || 0,
        sizes: hasSizes ? data.sizes : [],
    }
    
    if (product) {
      updateProduct({ ...product, ...finalData });
    } else {
      addProduct(finalData);
    }
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl max-h-[95vh] flex flex-col p-0 overflow-hidden bg-white">
        <DialogHeader className="p-3 px-6 border-b">
          <DialogTitle className="text-xl font-black uppercase tracking-tighter italic">
            {product ? 'Modifier le produit' : 'Ajouter un nouveau produit'}
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit(onSubmit)} className="flex-1 overflow-y-auto p-4 px-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* GAUCHE : NOM ET CATÉGORIE */}
            <div className="space-y-4">
              <div className="space-y-1">
                <Label className="text-[10px] font-black uppercase text-slate-500">Nom du produit</Label>
                <Input 
                    {...register('name')} 
                    placeholder="EX: PIZZA MARGHERITA" 
                    readOnly
                    value={nameValue}
                    onClick={() => openKeyboard({
                        initialValue: nameValue,
                        label: "Nom du produit",
                        onFinalValue: (value) => setValue('name', value.toUpperCase())
                    })}
                    className="h-12 text-base border-2 font-black uppercase bg-slate-50"
                />
                {errors.name && <p className="text-[10px] text-destructive font-bold">{errors.name.message}</p>}
              </div>

              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-slate-500">Choisir une catégorie</Label>
                <div className="grid grid-cols-3 gap-1.5 bg-slate-100 p-1.5 rounded-lg border-2 max-h-[180px] overflow-y-auto scrollbar-hide">
                    {categories.map(cat => (
                        <button
                            key={cat.id}
                            type="button"
                            onClick={() => setValue('categoryId', cat.id)}
                            className={cn(
                                "h-10 rounded-md flex items-center gap-1.5 px-1.5 transition-all border-2",
                                categoryIdValue === cat.id 
                                    ? "bg-white border-blue-600 shadow-sm ring-1 ring-blue-100" 
                                    : "bg-transparent border-transparent hover:border-slate-300"
                            )}
                        >
                            <div className={cn("w-2.5 h-2.5 rounded-full shrink-0", getCategoryClass(cat.name))} />
                            <span className="text-[9px] font-black uppercase truncate">{cat.name}</span>
                        </button>
                    ))}
                </div>
                {errors.categoryId && <p className="text-[10px] text-destructive font-bold">{errors.categoryId.message}</p>}
              </div>
            </div>

            {/* DROITE : PRIX ET TAILLES */}
            <div className="space-y-4 bg-slate-50 p-3 rounded-lg border-2">
              <div className="flex items-center justify-between">
                <Label className="text-[10px] font-black uppercase text-slate-500">Type de prix</Label>
                <div className="flex items-center gap-2">
                    <span className={cn("text-[9px] font-bold", !hasSizes ? "text-blue-600" : "text-slate-400")}>UNIQUE</span>
                    <Switch checked={hasSizes} onCheckedChange={setHasSizes} className="scale-75" />
                    <span className={cn("text-[9px] font-bold", hasSizes ? "text-blue-600" : "text-slate-400")}>TAILLES</span>
                </div>
              </div>

              {!hasSizes ? (
                <div className="space-y-1 pt-2">
                  <Label className="text-[10px] font-black uppercase text-slate-500">Prix de vente (TND)</Label>
                  <Input 
                    type="text"
                    inputMode='decimal'
                    readOnly
                    value={priceValue !== undefined ? priceValue.toFixed(3) : '0.000'}
                    onClick={() => openKeyboard({
                        initialValue: String(priceValue || ''),
                        label: "Prix de vente",
                        onFinalValue: (value) => setValue('price', parseFloat(value) || 0)
                    })}
                    className="h-14 text-2xl font-black text-right border-2 bg-white text-blue-700"
                  />
                  {errors.price && <p className="text-[10px] text-destructive font-bold">{errors.price.message}</p>}
                </div>
              ) : (
                <div className="space-y-2 pt-1">
                  {fields.map((field, index) => {
                    const sizePrice = watch(`sizes.${index}.price`);
                    return (
                        <div key={field.id} className="flex items-center gap-1.5 group">
                            <Input 
                                {...register(`sizes.${index}.name`)}
                                placeholder="S, M, L..." 
                                className="w-16 h-9 font-black text-center uppercase border-2"
                            />
                            <Input 
                                type="text"
                                readOnly
                                value={sizePrice !== undefined ? sizePrice.toFixed(3) : '0.000'}
                                onClick={() => openKeyboard({
                                    initialValue: String(sizePrice || ''),
                                    label: `Prix taille ${watch(`sizes.${index}.name`)}`,
                                    onFinalValue: (value) => setValue(`sizes.${index}.price`, parseFloat(value) || 0)
                                })}
                                className="flex-1 h-9 font-black text-right border-2 bg-white"
                            />
                            <Button type="button" variant="ghost" size="icon" className="h-8 w-8 text-red-400 opacity-0 group-hover:opacity-100" onClick={() => remove(index)}>
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </div>
                    )
                  })}
                  <Button type="button" variant="outline" size="sm" className="w-full h-9 border-dashed border-2 font-bold text-[10px]" onClick={() => append({ name: '', price: 0 })}>
                    <PlusCircle className="mr-1.5 h-3.5 w-3.5" /> AJOUTER TAILLE
                  </Button>
                </div>
              )}
            </div>
          </div>
        </form>

        <DialogFooter className="p-3 px-6 bg-slate-100 border-t gap-2">
          <DialogClose asChild>
            <Button type="button" variant="ghost" className="h-12 px-6 font-black uppercase text-slate-500 text-sm">Annuler</Button>
          </DialogClose>
          <Button type="submit" onClick={handleSubmit(onSubmit)} className="h-12 px-10 bg-blue-600 hover:bg-blue-700 text-white font-black uppercase text-base shadow-md">
            Enregistrer le produit
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ProductFormModal;
