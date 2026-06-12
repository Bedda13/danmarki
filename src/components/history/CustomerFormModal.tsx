
"use client";

import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { SavedCustomer } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { usePos } from '@/hooks/usePos';
import { useKeyboard } from '@/contexts/KeyboardContext';

const customerSchema = z.object({
  clientName: z.string().min(2, "Le nom du client est requis."),
  phone: z.string().optional(),
  address: z.string().optional(),
});

type CustomerFormData = z.infer<typeof customerSchema>;

interface CustomerFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  customer?: SavedCustomer;
}

const CustomerFormModal = ({ isOpen, onClose, customer }: CustomerFormModalProps) => {
  const { updateCustomer, addCustomer } = usePos();
  const { openKeyboard } = useKeyboard();
  const [originalName] = useState(customer?.clientName || '');

  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm<CustomerFormData>({
    resolver: zodResolver(customerSchema),
    defaultValues: {
      clientName: '',
      phone: '',
      address: '',
    }
  });

  const clientNameValue = watch('clientName');
  const phoneValue = watch('phone');
  const addressValue = watch('address');

  useEffect(() => {
    if (isOpen) {
      if (customer) {
        reset({
          clientName: customer.clientName,
          phone: customer.phone,
          address: customer.address,
        });
      } else {
        reset({
          clientName: '',
          phone: '',
          address: '',
        });
      }
    }
  }, [isOpen, customer, reset]);

  const onSubmit = (data: CustomerFormData) => {
    // SÉCURISATION DES DONNÉES : Conversion des undefined en chaînes vides
    const cleanedData: SavedCustomer = {
        clientName: data.clientName,
        phone: data.phone || '',
        address: data.address || '',
    };

    if (customer) {
      updateCustomer(originalName, cleanedData);
    } else {
      addCustomer(cleanedData);
    }
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{customer ? 'Modifier le client' : 'Ajouter un client'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="clientName">Nom du client</Label>
            <Input
                id="clientName"
                {...register('clientName')}
                readOnly
                value={clientNameValue}
                onClick={() => openKeyboard({
                    initialValue: clientNameValue,
                    label: "Nom du client",
                    onValueChange: (value) => setValue('clientName', value)
                })}
                className="cursor-pointer"
            />
            {errors.clientName && <p className="text-sm text-destructive">{errors.clientName.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone">Téléphone</Label>
            <Input
                id="phone"
                {...register('phone')}
                readOnly
                value={phoneValue}
                onClick={() => openKeyboard({
                    initialValue: phoneValue || '',
                    label: "Téléphone",
                    onValueChange: (value) => setValue('phone', value)
                })}
                className="cursor-pointer"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="address">Adresse</Label>
            <Input
                id="address"
                {...register('address')}
                readOnly
                value={addressValue}
                onClick={() => openKeyboard({
                    initialValue: addressValue || '',
                    label: "Adresse",
                    onValueChange: (value) => setValue('address', value)
                })}
                className="cursor-pointer"
            />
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

export default CustomerFormModal;
