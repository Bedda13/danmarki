
"use client";

import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { Category, CategoryName, PrinterName } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useKeyboard } from '@/contexts/KeyboardContext';

const categorySchema = z.object({
  name: z.string().min(2, { message: "Le nom de la catégorie doit contenir au moins 2 caractères." }).transform(val => val.toUpperCase() as CategoryName),
  printer: z.string().optional().transform(val => (val === 'none' ? undefined : val) as PrinterName | undefined),
});

type CategoryFormData = z.infer<typeof categorySchema>;

interface CategoryFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: CategoryFormData) => void;
  category?: Category;
}

const CategoryFormModal = ({ isOpen, onClose, onSave, category }: CategoryFormModalProps) => {
  const { openKeyboard } = useKeyboard();
  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<CategoryFormData>({
    resolver: zodResolver(categorySchema),
  });

  const printerValue = watch('printer');
  const nameValue = watch('name');

  useEffect(() => {
    if (isOpen) {
      reset({ 
        name: category?.name || '',
        printer: category?.printer || 'none'
      });
    }
  }, [isOpen, category, reset]);

  const onSubmit = (data: CategoryFormData) => {
    onSave(data);
    onClose();
  };
  
  const printerOptions: PrinterName[] = ['client', 'cuisine1', 'cuisine2', 'bar'];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{category ? 'Modifier la catégorie' : 'Ajouter une catégorie'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nom de la catégorie</Label>
            <Input 
              id="name" 
              {...register('name')} 
              placeholder="Ex: PIZZA, BOISSONS..." 
              readOnly
              value={nameValue}
              onClick={() => openKeyboard({
                  initialValue: nameValue,
                  label: 'Nom de la catégorie',
                  onFinalValue: (val) => setValue('name', val)
              })}
              className="cursor-pointer"
            />
            {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="printer">Destination d'Impression</Label>
             <Select 
                onValueChange={(value) => setValue('printer', value as PrinterName)} 
                value={printerValue || 'none'}
              >
                <SelectTrigger id="printer">
                    <SelectValue placeholder="Sélectionner une destination" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="none">Aucune</SelectItem>
                    {printerOptions.map(opt => (
                        <SelectItem key={opt} value={opt}>{opt.toUpperCase()}</SelectItem>
                    ))}
                </SelectContent>
            </Select>
            {errors.printer && <p className="text-sm text-destructive">{errors.printer.message}</p>}
          </div>

          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="secondary">Annuler</Button>
            </DialogClose>
            <Button type="submit">Enregistrer</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CategoryFormModal;
