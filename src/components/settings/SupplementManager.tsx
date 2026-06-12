
'use client';

import React, { useState } from 'react';
import { usePos } from '@/hooks/usePos';
import type { Supplement } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Trash2, Edit2, Power } from 'lucide-react';
import SupplementFormModal from './SupplementFormModal';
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
import { useKeyboard } from '@/contexts/KeyboardContext';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

const SupplementManager = () => {
  const { supplements, addSupplement, deleteSupplement, toggleSupplementStock } = usePos();
  const { toast } = useToast();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAlertOpen, setIsAlertOpen] = useState(false);
  const [selectedSupplement, setSelectedSupplement] = useState<Supplement | undefined>(undefined);
  const [supplementToDelete, setSupplementToDelete] = useState<string | null>(null);

  const [newSupName, setNewSupName] = useState('');
  const [newSupPrice, setNewSupPrice] = useState('');

  const { openKeyboard } = useKeyboard();

  const handleOpenModal = (supplement?: Supplement) => {
    setSelectedSupplement(supplement);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedSupplement(undefined);
  };

  const handleDeleteClick = (e: React.MouseEvent, supplementId: string) => {
    e.stopPropagation();
    setSupplementToDelete(supplementId);
    setIsAlertOpen(true);
  };

  const confirmDelete = () => {
    if (supplementToDelete) {
      deleteSupplement(supplementToDelete);
    }
    setIsAlertOpen(false);
    setSupplementToDelete(null);
  };

  const handleAddSupplement = () => {
    const name = newSupName.trim();
    const price = parseFloat(newSupPrice);

    if (!name || name.length < 2) {
      toast({ title: 'Erreur', description: 'Le nom du supplément est requis.', variant: 'destructive' });
      return;
    }
    if (isNaN(price)) {
      toast({ title: 'Erreur', description: 'Le prix est invalide.', variant: 'destructive' });
      return;
    }

    addSupplement({ name, price });
    setNewSupName('');
    setNewSupPrice('');
  };

  return (
    <div className="p-6 space-y-6">
      <div className="bg-white p-3 rounded-xl shadow-sm border flex items-center gap-2">
        <Input
          placeholder="NOM DU SUPPLÉMENT..."
          className="bg-slate-50 border-0 h-12 text-base"
          value={newSupName}
          readOnly
          onClick={() => openKeyboard({
            initialValue: newSupName,
            label: "Nom du supplément",
            onFinalValue: setNewSupName
          })}
        />
        <Input
          placeholder="0.000"
          type="text"
          inputMode='decimal'
          className="bg-slate-50 border-0 h-12 w-32 text-right text-base"
          value={newSupPrice}
          readOnly
          onClick={() => openKeyboard({
            initialValue: newSupPrice,
            label: "Prix",
            onFinalValue: setNewSupPrice
          })}
        />
        <Button size="lg" className="h-12 bg-blue-600 hover:bg-blue-700" onClick={handleAddSupplement}>
          <Plus />
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {supplements.map((supplement) => (
          <div
            key={supplement.id}
            className={cn(
              "bg-white rounded-xl shadow-sm border p-3 flex items-center justify-between transition-all",
              supplement.isOutOfStock && "grayscale opacity-70"
            )}
          >
            <div className="flex flex-col">
              <h3 className="font-bold uppercase text-slate-800">{supplement.name}</h3>
              <p className="text-sm font-bold text-blue-600 font-mono">{supplement.price.toFixed(3)}</p>
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => toggleSupplementStock(supplement.id)}
                className={cn("hover:bg-opacity-20", supplement.isOutOfStock ? "text-red-500 hover:bg-red-100" : "text-green-500 hover:bg-green-100")}
              >
                <Power size={20} />
              </Button>
              <Button variant="ghost" size="icon" className="text-slate-400 hover:text-blue-600 hover:bg-blue-50" onClick={() => handleOpenModal(supplement)}>
                <Edit2 size={20} />
              </Button>
              <Button variant="ghost" size="icon" className="text-slate-400 hover:text-red-600 hover:bg-red-50" onClick={(e) => handleDeleteClick(e, supplement.id)}>
                <Trash2 size={20} />
              </Button>
            </div>
          </div>
        ))}
      </div>

      <SupplementFormModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        supplement={selectedSupplement}
      />
      
      <AlertDialog open={isAlertOpen} onOpenChange={setIsAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Êtes-vous sûr ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action est irréversible et supprimera définitivement le supplément.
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

export default SupplementManager;
