'use client';

import React, { useState, useMemo } from 'react';
import { usePos } from '@/hooks/usePos';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Trash2, Search, Calendar, Landmark, ReceiptText } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import PurchaseInvoiceFormModal from './PurchaseInvoiceFormModal';
import { PURCHASE_CATEGORIES, type PurchaseInvoice } from '@/lib/types';

export default function PurchaseInvoiceManager() {
  const { purchaseInvoices, deletePurchaseInvoice } = usePos();
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<PurchaseInvoice | undefined>(undefined);

  const filteredInvoices = useMemo(() => {
    if (!purchaseInvoices) return [];
    return purchaseInvoices
      .filter((inv: PurchaseInvoice) => 
        inv.supplier.toLowerCase().includes(searchTerm.toLowerCase()) ||
        inv.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (inv.invoiceNumber && inv.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()))
      )
      .sort((a: PurchaseInvoice, b: PurchaseInvoice) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [purchaseInvoices, searchTerm]);

  const totalAmount = useMemo(() => {
    return filteredInvoices.reduce((acc: number, inv: PurchaseInvoice) => acc + inv.amount, 0);
  }, [filteredInvoices]);

  const handleDelete = (id: string, supplier: string) => {
    if (confirm(`Voulez-vous supprimer la facture de "${supplier}" ?`)) {
      deletePurchaseInvoice(id);
    }
  };

  const handleOpenEdit = (inv: PurchaseInvoice) => {
    setSelectedInvoice(inv);
    setIsModalOpen(true);
  };

  const handleOpenAdd = () => {
    setSelectedInvoice(undefined);
    setIsModalOpen(true);
  };

  return (
    <div className="p-6 space-y-6 bg-primary min-h-full">
      {/* Résumé des totaux */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-black/5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
            <Landmark size={24} />
          </div>
          <div>
            <p className="text-xs font-bold uppercase text-muted-foreground">Total Dépenses</p>
            <p className="text-2xl font-black text-blue-600 leading-none mt-1">{totalAmount.toFixed(3)}</p>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-black/5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center text-green-600">
            <ReceiptText size={24} />
          </div>
          <div>
            <p className="text-xs font-bold uppercase text-muted-foreground">Nombre de factures</p>
            <p className="text-2xl font-black text-green-600 leading-none mt-1">{filteredInvoices.length}</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl shadow-sm border border-black/5 flex flex-col justify-center gap-2">
            <Button onClick={handleOpenAdd} className="bg-blue-600 hover:bg-blue-700 font-black uppercase text-white h-full py-4 rounded-xl">
                 Ajouter une facture
            </Button>
        </div>
      </div>

      {/* Filtres et barre de recherche */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-4 rounded-2xl shadow-sm border border-black/5">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
          <Input 
            placeholder="Rechercher fournisseur, référence..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 font-bold uppercase text-xs h-10 rounded-xl"
          />
        </div>
      </div>

      {/* Liste des factures */}
      <div className="bg-white rounded-2xl shadow-sm border border-black/5 overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead className="font-black uppercase text-xs">Date</TableHead>
              <TableHead className="font-black uppercase text-xs">Fournisseur</TableHead>
              <TableHead className="font-black uppercase text-xs">Catégorie</TableHead>
              <TableHead className="font-black uppercase text-xs text-right">Montant</TableHead>
              <TableHead className="w-[100px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredInvoices.length > 0 ? (
              filteredInvoices.map((inv: PurchaseInvoice) => (
                <TableRow key={inv.id} className="cursor-pointer hover:bg-muted/30 transition-colors" onClick={() => handleOpenEdit(inv)}>
                  <TableCell className="font-bold">
                    <div className="flex items-center gap-2">
                      <Calendar size={14} className="text-muted-foreground" />
                      {format(new Date(inv.date), 'dd/MM/yyyy', { locale: fr })}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="font-black uppercase">{inv.supplier}</div>
                    {inv.invoiceNumber && <div className="text-[10px] text-muted-foreground font-bold">{inv.invoiceNumber}</div>}
                  </TableCell>
                  <TableCell>
                    <span className="text-[11px] font-black uppercase px-2 py-1 bg-muted rounded-full">
                      {inv.category}
                    </span>
                  </TableCell>
                  <TableCell className="text-right font-black text-red-600 text-lg">
                    {inv.amount.toFixed(3)}
                  </TableCell>
                  <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="text-red-500 hover:text-red-700 h-8 w-8"
                      onClick={() => handleDelete(inv.id, inv.supplier)}
                    >
                      <Trash2 size={16} />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={5} className="h-32 text-center text-muted-foreground font-bold uppercase italic">
                  Aucune facture trouvée.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <PurchaseInvoiceFormModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        invoice={selectedInvoice}
      />
    </div>
  );
}
