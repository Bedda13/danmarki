
'use client';

import React, { useState } from 'react';
import { usePos } from '@/hooks/usePos';
import type { Driver, DriverType } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { 
  Trash2, 
  Printer, 
  QrCode as QrCodeIcon, 
  Bike, 
  Save, 
  X,
  Phone,
  Pencil
} from 'lucide-react';
import { useKeyboard } from '@/contexts/KeyboardContext';
import { cn } from '@/lib/utils';
import QRCode from "react-qr-code";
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface DriverManagerProps {
  drivers: Driver[];
  driverType: DriverType;
}

const DriverManager = ({ drivers, driverType }: DriverManagerProps) => {
  const { addDriver, updateDriver, deleteDriver, settings } = usePos();
  const { openKeyboard } = useKeyboard();
  
  const [editingDriver, setEditingDriver] = useState<Driver | null>(null);
  const [isAlertOpen, setIsAlertOpen] = useState(false);
  const [driverToDelete, setDriverToDelete] = useState<string | null>(null);
  
  const [qrModalDriver, setQrModalDriver] = useState<Driver | null>(null);
  const [printModalDriver, setPrintModalDriver] = useState<Driver | null>(null);

  const [formName, setFormName] = useState('');
  const [formPhone, setFormPhone] = useState('');

  const handleEdit = (driver: Driver) => {
    setEditingDriver(driver);
    setFormName(driver.name);
    setFormPhone(driver.phone);
  };

  const handleCancel = () => {
    setEditingDriver(null);
    setFormName('');
    setFormPhone('');
  };

  const handleSave = () => {
    if (!formName || !formPhone) return;

    if (editingDriver) {
      updateDriver({ ...editingDriver, name: formName, phone: formPhone });
    } else {
      addDriver({ name: formName, phone: formPhone, type: driverType });
    }
    handleCancel();
  };

  const handleDeleteClick = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setDriverToDelete(id);
    setIsAlertOpen(true);
  };

  const confirmDelete = () => {
    if (driverToDelete) {
      deleteDriver(driverToDelete);
    }
    setIsAlertOpen(false);
    setDriverToDelete(null);
  };

  const generateDriverUrl = (driver: Driver) => {
    const base = settings.publicAppUrl || 'https://studio-2667419008-d5e4b.web.app';
    const params = new URLSearchParams();
    params.append('driverName', driver.name);
    params.append('driverPhone', driver.phone);
    return `${base}/driver/menu?${params.toString()}`;
  };

  return (
    <div className="p-4 space-y-6 max-w-7xl mx-auto font-sans">
      {/* HEADER SECTION */}
      <div className="bg-white p-3 rounded-2xl flex items-center gap-3 shadow-sm border border-black/5">
        <div className="p-1.5 bg-white rounded-lg shadow-sm border border-orange-100">
          <Bike className="text-orange-500 h-5 w-5" />
        </div>
        <h2 className="text-xl font-black uppercase tracking-tighter text-slate-800 italic">
          Gestion de l'équipe de livraison
        </h2>
        <span className="bg-blue-600 text-white text-[10px] font-black px-2 py-0.5 rounded-full">V2.3</span>
        <span className="text-blue-600 text-[10px] font-bold italic ml-2">(Modification en cours)</span>
      </div>

      {/* INPUT FORM ROW - NO ID FIELD */}
      <div className="flex items-center gap-3 bg-white/20 p-1 rounded-2xl">
        <div className="flex-[3] min-w-[200px]">
          <Input 
            placeholder="NOM" 
            value={formName}
            readOnly
            onClick={() => openKeyboard({
              initialValue: formName,
              label: "NOM DU LIVREUR",
              onFinalValue: (v) => setFormName(v.toUpperCase())
            })}
            className="h-14 border-2 border-white rounded-xl bg-white font-black text-lg focus-visible:ring-blue-500 uppercase px-4 shadow-sm"
          />
        </div>
        <div className="flex-[2] min-w-[150px]">
          <Input 
            placeholder="TÉLÉPHONE" 
            value={formPhone}
            readOnly
            onClick={() => openKeyboard({
              initialValue: formPhone,
              label: "TÉLÉPHONE",
              onFinalValue: setFormPhone
            })}
            className="h-14 border-2 border-white rounded-xl bg-white font-black text-lg focus-visible:ring-blue-500 px-4 shadow-sm"
          />
        </div>
        <div className="flex items-center gap-2">
          <Button 
            onClick={handleSave}
            className="h-14 px-8 bg-[#10b981] hover:bg-green-700 text-white rounded-xl font-black uppercase flex gap-2 shadow-lg transition-all active:scale-95"
          >
            <Save size={20} /> ENREGISTRER
          </Button>
          <Button 
            variant="outline" 
            onClick={handleCancel}
            className="h-14 w-14 p-0 rounded-xl border-2 border-white bg-white text-slate-500 hover:bg-slate-50 shadow-sm"
          >
            <X size={24} strokeWidth={3} />
          </Button>
        </div>
      </div>

      {/* DRIVERS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-8">
        {drivers.map((driver, index) => {
          const isSelected = editingDriver?.id === driver.id;
          return (
            <Card 
              key={driver.id}
              className={cn(
                "p-3 rounded-2xl border-2 transition-all flex items-center gap-4 relative overflow-hidden h-20 shadow-md",
                isSelected 
                  ? "border-blue-500 bg-blue-50 ring-2 ring-blue-500/10 scale-105" 
                  : "border-white bg-white/90 hover:bg-white"
              )}
            >
              {/* Number Circle - Yellow as in screenshot */}
              <div className="h-10 w-10 shrink-0 rounded-full flex items-center justify-center font-black text-lg bg-[#facc15] text-slate-800 shadow-sm border border-yellow-600/20">
                {index + 1}
              </div>

              {/* Driver Info */}
              <div className="flex-1 min-w-0">
                <h3 className="font-black text-lg uppercase tracking-tighter text-slate-800 truncate leading-none">
                  {driver.name}
                </h3>
                <div className="flex items-center gap-2 mt-1 text-slate-400 font-bold text-[10px] uppercase">
                  <span>#{index + 1}</span>
                  <div className="flex items-center gap-0.5 ml-1">
                    <Phone size={10} className="text-slate-300" />
                    <span>{driver.phone}</span>
                  </div>
                </div>
              </div>

              {/* Action Icons - Specific Colors from image */}
              <div className="flex items-center gap-1 shrink-0">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-8 w-8 text-blue-600 hover:bg-blue-100 p-0"
                  onClick={() => setQrModalDriver(driver)}
                >
                  <QrCodeIcon size={18} strokeWidth={2.5} />
                </Button>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-8 w-8 text-green-600 hover:bg-green-100 p-0"
                  onClick={() => setPrintModalDriver(driver)}
                >
                  <Printer size={18} strokeWidth={2.5} />
                </Button>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={() => handleEdit(driver)}
                  className="h-8 w-8 text-slate-400 hover:bg-slate-200 p-0"
                >
                  <Pencil size={18} strokeWidth={2.5} />
                </Button>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={(e) => handleDeleteClick(e, driver.id)}
                  className="h-8 w-8 text-slate-200 hover:text-red-500 p-0"
                >
                  <Trash2 size={18} strokeWidth={2.5} />
                </Button>
              </div>
            </Card>
          )
        })}

        {drivers.length === 0 && (
          <div className="col-span-full py-20 flex flex-col items-center justify-center text-slate-300 border-4 border-dashed border-white rounded-3xl bg-white/10">
            <Bike size={64} className="opacity-20 mb-4" />
            <p className="font-black uppercase tracking-widest text-xl opacity-20 text-slate-800">Aucun livreur configuré</p>
          </div>
        )}
      </div>

      {/* QR CODE MODAL */}
      <Dialog open={!!qrModalDriver} onOpenChange={(open) => !open && setQrModalDriver(null)}>
        <DialogContent className="sm:max-w-md bg-white p-6 rounded-[2rem]">
          <DialogHeader>
            <DialogTitle className="text-center font-black uppercase text-xl tracking-tighter italic">Accès Livreur : {qrModalDriver?.name}</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col items-center gap-6 py-4">
            <div className="p-4 bg-white rounded-3xl border-4 border-slate-50 shadow-inner">
              {qrModalDriver && (
                <QRCode 
                  value={generateDriverUrl(qrModalDriver)} 
                  size={200}
                  level="H"
                />
              )}
            </div>
            <p className="text-[10px] font-bold text-center text-slate-400 uppercase tracking-widest px-4">
              Scannez ce code pour accéder au menu livreur de {qrModalDriver?.name}
            </p>
          </div>
        </DialogContent>
      </Dialog>

      {/* PRINT PREVIEW MODAL */}
      <Dialog open={!!printModalDriver} onOpenChange={(open) => !open && setPrintModalDriver(null)}>
        <DialogContent className="sm:max-w-md bg-white p-6">
          <DialogHeader>
            <DialogTitle className="text-center font-black uppercase italic">Aperçu Impression</DialogTitle>
          </DialogHeader>
          <div className="bg-slate-50 p-4 border-2 border-dashed border-slate-200 rounded-lg font-mono text-[10px] space-y-2">
            <p className="text-center font-bold text-xs">*** FICHE LIVREUR ***</p>
            <div className="border-y border-black py-2">
              <p>NOM : {printModalDriver?.name}</p>
              <p>TEL : {printModalDriver?.phone}</p>
              <p>TYPE : {driverType.toUpperCase()}</p>
            </div>
            <div className="flex justify-center p-2 bg-white rounded-md mt-2">
               {printModalDriver && <QRCode value={generateDriverUrl(printModalDriver)} size={80} />}
            </div>
            <p className="text-[8px] text-center italic mt-2">{settings.restaurantName}</p>
          </div>
          <Button onClick={() => window.print()} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black uppercase h-12 rounded-xl mt-4">
            <Printer size={18} className="mr-2" /> IMPRIMER TICKET
          </Button>
        </DialogContent>
      </Dialog>

      <AlertDialog open={isAlertOpen} onOpenChange={setIsAlertOpen}>
        <AlertDialogContent className="rounded-3xl border-0 shadow-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-black text-2xl uppercase tracking-tighter italic">Supprimer le livreur ?</AlertDialogTitle>
            <AlertDialogDescription className="font-bold text-slate-500">
              Cette action est irréversible. Le livreur sera définitivement retiré de l'équipe.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2">
            <AlertDialogCancel className="rounded-xl font-black uppercase border-2">Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700 text-white rounded-xl font-black uppercase">
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default DriverManager;
