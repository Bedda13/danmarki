'use client';

import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { PURCHASE_CATEGORIES, type PurchaseInvoice } from '@/lib/types';
import { usePos } from '@/hooks/usePos';

interface PurchaseInvoiceFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  invoice?: PurchaseInvoice;
}

export default function PurchaseInvoiceFormModal({
  isOpen,
  onClose,
  invoice,
}: PurchaseInvoiceFormModalProps) {
  const { addPurchaseInvoice } = usePos();
  
  const [formData, setFormData] = useState({
    supplier: '',
    amount: '',
    category: PURCHASE_CATEGORIES[0],
    date: new Date().toISOString().split('T')[0],
    invoiceNumber: '',
    note: '',
  });

  useEffect(() => {
    if (invoice) {
      setFormData({
        supplier: invoice.supplier,
        amount: invoice.amount.toString(),
        category: invoice.category,
        date: invoice.date.split('T')[0],
        invoiceNumber: invoice.invoiceNumber || '',
        note: invoice.note || '',
      });
    } else {
      setFormData({
        supplier: '',
        amount: '',
        category: PURCHASE_CATEGORIES[0],
        date: new Date().toISOString().split('T')[0],
        invoiceNumber: '',
        note: '',
      });
    }
  }, [invoice, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const amount = parseFloat(formData.amount);
    if (isNaN(amount) || amount <= 0) return;

    addPurchaseInvoice({
      ...formData,
      amount,
      date: new Date(formData.date).toISOString(),
    });
    
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px] bg-white text-black">
        <DialogHeader>
          <DialogTitle className="font-black uppercase tracking-tight">
            {invoice ? 'Modifier la facture' : 'Ajouter une facture'}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="supplier" className="text-right font-bold uppercase text-xs">Fournisseur</Label>
            <Input
              id="supplier"
              required
              value={formData.supplier}
              onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
              className="col-span-3 font-bold"
            />
          </div>
          
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="amount" className="text-right font-bold uppercase text-xs">Montant</Label>
            <Input
              id="amount"
              type="number"
              step="0.001"
              required
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              className="col-span-3 font-bold"
              placeholder="0.000"
            />
          </div>

          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="date" className="text-right font-bold uppercase text-xs">Date</Label>
            <Input
              id="date"
              type="date"
              required
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              className="col-span-3 font-bold"
            />
          </div>

          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="category" className="text-right font-bold uppercase text-xs">Catégorie</Label>
            <div className="col-span-3">
                <Select 
                    value={formData.category} 
                    onValueChange={(value) => setFormData({ ...formData, category: value })}
                >
                    <SelectTrigger className="font-bold">
                        <SelectValue placeholder="Catégorie" />
                    </SelectTrigger>
                    <SelectContent>
                        {PURCHASE_CATEGORIES.map(cat => (
                            <SelectItem key={cat} value={cat} className="font-bold">{cat}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
          </div>

          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="invoiceNumber" className="text-right font-bold uppercase text-xs">Ref/N°</Label>
            <Input
              id="invoiceNumber"
              value={formData.invoiceNumber}
              onChange={(e) => setFormData({ ...formData, invoiceNumber: e.target.value })}
              className="col-span-3 font-bold"
              placeholder="Fac-2024-..."
            />
          </div>

          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="note" className="text-right font-bold uppercase text-xs">Notes</Label>
            <Textarea
              id="note"
              value={formData.note}
              onChange={(e) => setFormData({ ...formData, note: e.target.value })}
              className="col-span-3 font-bold min-h-[80px]"
            />
          </div>

          <DialogFooter>
            <Button type="submit" className="bg-blue-600 hover:bg-blue-700 font-bold uppercase text-white w-full">
              {invoice ? 'Mettre à jour' : 'Enregistrer'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
