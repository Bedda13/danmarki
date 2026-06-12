"use client";

import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { Driver, DriverType } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { usePos } from '@/hooks/usePos';
import { useKeyboard } from '@/contexts/KeyboardContext';

const driverSchema = z.object({
  name: z.string().min(2, "Le nom du livreur est requis."),
  phone: z.string().min(8, "Le numéro de téléphone est requis."),
});

type DriverFormData = z.infer<typeof driverSchema>;

interface DriverFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  driver?: Driver;
  driverType: DriverType;
}

const DriverFormModal = ({ isOpen, onClose, driver, driverType }: DriverFormModalProps) => {
  const { addDriver, updateDriver } = usePos();
  const { openKeyboard } = useKeyboard();

  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm<DriverFormData>({
    resolver: zodResolver(driverSchema),
    defaultValues: {
        name: '',
        phone: '',
    }
  });

  const nameValue = watch('name');
  const phoneValue = watch('phone');

  useEffect(() => {
    if (isOpen) {
      reset({
        name: driver?.name || '',
        phone: driver?.phone || '',
      });
    }
  }, [isOpen, driver, reset]);

  const onSubmit = (data: DriverFormData) => {
    if (driver) {
      updateDriver({ ...driver, ...data });
    } else {
      addDriver({ ...data, type: driverType });
    }
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{driver ? 'Modifier le livreur' : 'Ajouter un livreur'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nom du livreur</Label>
            <Input 
                id="name" 
                {...register('name')} 
                placeholder="Ex: John Doe" 
                readOnly
                value={nameValue}
                onClick={() => openKeyboard({
                    initialValue: nameValue,
                    label: "Nom du livreur",
                    onFinalValue: (value) => setValue('name', value)
                })}
                className="cursor-pointer"
            />
            {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone">Téléphone</Label>
            <Input 
                id="phone" 
                type="text" 
                inputMode="tel"
                {...register('phone')} 
                placeholder="Ex: 55 123 456" 
                readOnly
                value={phoneValue}
                onClick={() => openKeyboard({
                    initialValue: phoneValue,
                    label: "Téléphone",
                    onFinalValue: (value) => setValue('phone', value)
                })}
                className="cursor-pointer"
            />
            {errors.phone && <p className="text-sm text-destructive">{errors.phone.message}</p>}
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

export default DriverFormModal;
