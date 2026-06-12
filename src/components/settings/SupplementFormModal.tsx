
"use client";

import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { Supplement } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { usePos } from '@/hooks/usePos';
import { useKeyboard } from '@/contexts/KeyboardContext';

const supplementSchema = z.object({
  name: z.string().min(2, "Le nom du supplément est requis."),
  price: z.preprocess(
    (val) => (val === "" || val === undefined || val === null ? 0 : parseFloat(String(val))),
    z.number({ required_error: "Le prix est requis.", invalid_type_error: "Le prix doit être un nombre." })
  ),
});

type SupplementFormData = z.infer<typeof supplementSchema>;

interface SupplementFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  supplement?: Supplement;
}

const SupplementFormModal = ({ isOpen, onClose, supplement }: SupplementFormModalProps) => {
  const { addSupplement, updateSupplement } = usePos();
  const { openKeyboard } = useKeyboard();

  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm<SupplementFormData>({
    resolver: zodResolver(supplementSchema),
    defaultValues: {
        name: '',
        price: 0
    }
  });

  const nameValue = watch('name');
  const priceValue = watch('price');

  useEffect(() => {
    if (isOpen) {
      reset({
        name: supplement?.name || '',
        price: supplement?.price || 0,
      });
    }
  }, [isOpen, supplement, reset]);

  const onSubmit = (data: SupplementFormData) => {
    if (supplement) {
      updateSupplement({ ...supplement, ...data });
    } else {
      addSupplement(data);
    }
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{supplement ? 'Modifier le supplément' : 'Ajouter un supplément'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nom du supplément</Label>
            <Input 
                id="name" 
                {...register('name')} 
                placeholder="Ex: Fromage" 
                readOnly
                value={nameValue}
                onClick={() => openKeyboard({
                    initialValue: nameValue,
                    label: "Nom du supplément",
                    onFinalValue: (value) => setValue('name', value)
                })}
                className="cursor-pointer"
            />
            {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="price">Prix</Label>
            <Input 
                id="price" 
                type="text" 
                inputMode="decimal"
                {...register('price')} 
                placeholder="Ex: 1.500" 
                readOnly
                value={priceValue !== undefined ? String(priceValue) : ''}
                onClick={() => openKeyboard({
                    initialValue: String(priceValue || ''),
                    label: "Prix",
                    onFinalValue: (value) => setValue('price', parseFloat(value) || 0)
                })}
                className="cursor-pointer"
            />
            {errors.price && <p className="text-sm text-destructive">{errors.price.message}</p>}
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

export default SupplementFormModal;
