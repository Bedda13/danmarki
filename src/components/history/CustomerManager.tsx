'use client';

import React, { useState } from 'react';
import { usePos } from '@/hooks/usePos';
import type { SavedCustomer } from '@/lib/types';
import { Button } from '@/components/ui/button';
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
import { Trash2, Edit, PlusCircle } from 'lucide-react';
import CustomerFormModal from './CustomerFormModal';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent } from '@/components/ui/card';

const CustomerManager = () => {
  const { savedCustomers = [], deleteCustomer } = usePos();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAlertOpen, setIsAlertOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<SavedCustomer | undefined>(undefined);
  const [customerToDelete, setCustomerToDelete] = useState<string | null>(null);

  const handleOpenModal = (customer?: SavedCustomer) => {
    setSelectedCustomer(customer);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedCustomer(undefined);
  };

  const handleDeleteClick = (e: React.MouseEvent, customerName: string) => {
    e.stopPropagation();
    setCustomerToDelete(customerName);
    setIsAlertOpen(true);
  };

  const confirmDelete = () => {
    if (customerToDelete) {
      deleteCustomer(customerToDelete);
    }
    setIsAlertOpen(false);
    setCustomerToDelete(null);
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-end items-center">
        <Button onClick={() => handleOpenModal()} className="bg-blue-600 hover:bg-blue-700 font-bold uppercase text-white shadow-md">
          <PlusCircle className="mr-2 h-4 w-4 text-white" /> <span className="text-white">Ajouter un client</span>
        </Button>
      </div>
       
      <Card className="rounded-2xl shadow-sm border">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead className="font-black uppercase text-blue-700">Nom du client</TableHead>
                <TableHead className="font-black uppercase text-blue-700">Téléphone</TableHead>
                <TableHead className="font-black uppercase text-blue-700">Adresse</TableHead>
                <TableHead className="text-right font-black uppercase text-blue-700">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {Array.isArray(savedCustomers) && savedCustomers.length > 0 ? (
                savedCustomers.map((customer) => (
                  <TableRow key={customer.clientName} className="group hover:bg-blue-50/20">
                    <TableCell className="font-medium">{customer.clientName}</TableCell>
                    <TableCell>{customer.phone || 'N/A'}</TableCell>
                    <TableCell className="text-muted-foreground max-w-xs truncate">{customer.address || 'N/A'}</TableCell>
                    <TableCell className="text-right">
                      <div className="opacity-0 group-hover:opacity-100 flex justify-end gap-2">
                        <Button variant="ghost" size="icon" onClick={() => handleOpenModal(customer)}>
                            <Edit className="h-4 w-4 text-blue-600" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={(e) => handleDeleteClick(e, customer.clientName)} className="text-destructive hover:text-destructive">
                            <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="h-24 text-center text-muted-foreground font-bold uppercase text-xs italic">
                    Aucun client dans le carnet d'adresses.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {isModalOpen && (
        <CustomerFormModal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          customer={selectedCustomer}
        />
      )}


      <AlertDialog open={isAlertOpen} onOpenChange={setIsAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Êtes-vous sûr ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action est irréversible. Le client sera supprimé du carnet d'adresses.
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

export default CustomerManager;
