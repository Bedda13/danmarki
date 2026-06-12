'use client';

import React, { useState } from 'react';
import { usePos } from '@/hooks/usePos';
import type { OrderItem, TableStatus } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Trash2, ShoppingCart, Minus, Plus, LayoutGrid, CheckCircle2, AlertCircle, Clock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { useKeyboard } from '@/contexts/KeyboardContext';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const OrderRow = ({ item }: { item: OrderItem }) => {
  const { updateQuantity, removeFromOrder, updateSupplementQuantity, updateNoteQuantity } = usePos();
  const productBasePrice = item.size?.price ?? (typeof item.price === 'number' ? item.price : 0);
  const productLineSubtotal = item.quantity * productBasePrice;

  return (
    <div className="text-[11px] group border-b border-dashed text-black py-2 font-normal">
        <div className="grid grid-cols-[1fr_54px_42px_52px] items-center">
            <div className="text-left flex flex-col pr-1 min-w-0 overflow-hidden !pl-0">
                <p className="leading-tight break-words uppercase text-left font-normal">
                    {item.size ? `${item.name} (${item.size.name})` : item.name}
                </p>
                {item.specialNotes && (
                    <p className="text-[11px] italic pt-1 whitespace-pre-wrap break-words text-left font-normal">
                        Note: {item.specialNotes}
                    </p>
                )}
            </div>
            <div className="flex items-center justify-center gap-0.5">
                <button className="h-6 w-6 rounded-full bg-slate-100 flex items-center justify-center" onClick={() => updateQuantity(item.instanceId, item.quantity - 1)}><Minus size={12}/></button>
                <span className="w-4 text-center text-[11px] font-normal">{item.quantity}</span>
                <button className="h-6 w-6 rounded-full bg-slate-100 flex items-center justify-center" onClick={() => updateQuantity(item.instanceId, item.quantity + 1)}><Plus size={12}/></button>
            </div>
            <div className="font-mono text-[11px] self-center text-right pr-0 font-normal">{productBasePrice.toFixed(3)}</div>
            <div className="relative font-mono text-[11px] self-center text-right pr-0 font-normal">
              {productLineSubtotal.toFixed(3)}
              <Button variant="ghost" size="icon" className="absolute -right-6 top-1/2 -translate-y-1/2 h-6 w-6 p-0 text-red-500 opacity-0 group-hover:opacity-100" onClick={() => removeFromOrder(item.instanceId)}>
                  <Trash2 className="h-4 w-4" />
              </Button>
            </div>
        </div>

        {item.supplements?.map((supp: any) => {
            const supplementSubtotal = supp.supplement.price * supp.quantity;
            return (
                <div key={supp.supplement.id} className="grid grid-cols-[1fr_54px_42px_52px] items-center text-black mt-1 font-normal">
                    <div className="text-left !pl-0 min-w-0 overflow-hidden flex flex-col justify-center">
                        <p className="leading-tight break-words text-[11px] uppercase text-left font-normal">{supp.supplement.name}</p>
                    </div>
                    <div className="flex items-center justify-center gap-0.5">
                       <button className="h-4 w-4 rounded-full bg-slate-50 flex items-center justify-center" onClick={() => updateSupplementQuantity(item.instanceId, supp.supplement.id, supp.quantity - 1)}><Minus size={10}/></button>
                       <span className="w-4 text-center text-[11px] font-normal">{supp.quantity}</span>
                       <button className="h-4 w-4 rounded-full bg-slate-50 flex items-center justify-center" onClick={() => updateSupplementQuantity(item.instanceId, supp.supplement.id, supp.quantity + 1)}><Plus size={10}/></button>
                    </div>
                    <div className="font-mono text-[11px] text-right pr-0 font-normal">
                        {supp.supplement.price.toFixed(3)}
                    </div>
                    <div className="font-mono text-[11px] text-right pr-0 font-normal">
                        {supplementSubtotal.toFixed(3)}
                    </div>
                </div>
            )
        })}

        {item.notes?.map((note: any) => (
             <div key={note.note.id} className="grid grid-cols-[1fr_54px_42px_52px] items-center text-black mt-1 font-normal">
                <div className="text-left !pl-0 min-w-0 overflow-hidden flex flex-col justify-center">
                    <p className="leading-tight break-words text-[11px] uppercase text-left font-normal">{note.note.name}</p>
                </div>
                 <div className="flex items-center justify-center gap-0.5">
                    <button className="h-4 w-4 rounded-full bg-slate-50 flex items-center justify-center" onClick={() => updateNoteQuantity(item.instanceId, note.note.id, note.quantity - 1)}><Minus size={10}/></button>
                    <span className="w-4 text-center text-[11px] font-normal">{note.quantity}</span>
                    <button className="h-4 w-4 rounded-full bg-slate-50 flex items-center justify-center" onClick={() => updateNoteQuantity(item.instanceId, note.note.id, note.quantity + 1)}><Plus size={10}/></button>
                </div>
                 <div />
                 <div />
            </div>
        ))}
    </div>
  );
};

const TableSelectorModal = ({ isOpen, onClose, tables, onSelect, currentTable }: { 
    isOpen: boolean, 
    onClose: () => void, 
    tables: TableStatus[], 
    onSelect: (name: string) => void,
    currentTable: string
}) => {
    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-md bg-white p-4">
                <DialogHeader>
                    <DialogTitle className="text-center font-black uppercase text-xl tracking-tighter">Choisir votre table</DialogTitle>
                </DialogHeader>
                <div className="grid grid-cols-3 gap-2 mt-4 max-h-[60vh] overflow-y-auto p-1">
                    {tables.map(table => (
                        <Button
                            key={table.id}
                            disabled={table.isOccupied}
                            onClick={() => {
                                onSelect(table.name);
                                onClose();
                            }}
                            variant={currentTable === table.name ? "default" : "outline"}
                            className={cn(
                                "h-20 flex flex-col items-center justify-center gap-1 border-2 font-black uppercase transition-all",
                                table.isOccupied ? "bg-slate-50 opacity-50 grayscale border-slate-200" : 
                                currentTable === table.name ? "bg-blue-600 text-white border-blue-700 shadow-lg scale-105" : "hover:border-blue-400"
                            )}
                        >
                            <span className="text-lg leading-none">{table.name}</span>
                            {table.isOccupied ? (
                                <span className="text-[8px] flex items-center gap-0.5"><AlertCircle size={8} /> OCCUPÉE</span>
                            ) : (
                                <span className="text-[8px] flex items-center gap-0.5"><CheckCircle2 size={8} /> LIBRE</span>
                            )}
                        </Button>
                    ))}
                </div>
                {tables.length === 0 && (
                    <p className="text-center text-xs text-muted-foreground font-bold uppercase italic py-8">
                        Configuration des tables en cours...
                    </p>
                )}
            </DialogContent>
        </Dialog>
    );
};

export function ClientCart() {
    const { orderItems, grandTotal, clearOrder, orderType, orderInfo, setOrderInfo, settings, tables } = usePos();
    const { openKeyboard } = useKeyboard();
    const { toast } = useToast();
    const [isTableModalOpen, setIsTableModalOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const isDriver = orderInfo.isExternalDriver;

    const handleFieldClick = (field: 'clientName' | 'phone' | 'address' | 'reservationTime', label: string, as: 'input' | 'textarea' = 'input') => {
        if (isDriver) return;
        openKeyboard({
            initialValue: (orderInfo as any)[field] || '',
            label: label,
            as: as,
            onFinalValue: (value) => setOrderInfo((prev: any) => ({ ...prev, [field]: value }))
        });
    };

    const handlePlaceOrder = async () => {
        if (isSubmitting) return;
        
        try {
            if (orderType === 'table' && (!orderInfo.tableNumber || orderInfo.tableNumber.trim() === '')) {
                toast({ title: "Champ requis", description: "Veuillez choisir votre numéro de table.", variant: "destructive" });
                return;
            }
            
            if (orderType === 'table') {
                const table = tables.find((t: any) => t.name === orderInfo.tableNumber);
                if (table?.isOccupied) {
                    toast({ title: "Table occupée", description: "Cette table vient d'être prise. Veuillez en choisir une autre.", variant: "destructive" });
                    setIsTableModalOpen(true);
                    return;
                }
            }

            if (!orderInfo.clientName || orderInfo.clientName.trim().length < 2) {
                toast({ title: "Champ requis", description: "Veuillez entrer votre nom (au moins 2 caractères).", variant: "destructive" });
                return;
            }
            if (!orderInfo.phone || orderInfo.phone.trim().length < 8) {
                toast({ title: "Champ requis", description: "Veuillez entrer un numéro de téléphone valide (8 chiffres min).", variant: "destructive" });
                return;
            }
            if (orderType === 'delivery' && !isDriver && (!orderInfo.address || orderInfo.address.trim().length < 5)) {
                toast({ title: "Champ requis", description: "Veuillez entrer une adresse de livraison complète.", variant: "destructive" });
                return;
            }
            
            if (orderItems.length === 0) {
                toast({ title: "Panier vide", description: "Ajoutez des produits à votre commande.", variant: "destructive" });
                return;
            }

            setIsSubmitting(true);
            
            const orderData = {
                client: {
                    nom: orderInfo.clientName,
                    telephone: orderInfo.phone,
                    adresse: orderType === 'delivery' ? orderInfo.address : null,
                    heure_reservation: orderInfo.reservationTime || null,
                    table: orderType === 'table' ? orderInfo.tableNumber : null
                },
                produits: orderItems.map((item: OrderItem) => ({
                    instanceId: item.instanceId,
                    nom: item.name,
                    taille: item.size?.name || null,
                    quantite: item.quantity,
                    prix_unitaire: item.size?.price ?? item.price,
                    notes: item.specialNotes || null,
                    supplements: (item.supplements || []).map((s: any) => ({
                        nom: s.supplement.name,
                        quantite: s.quantity,
                        prix: s.supplement.price
                    })),
                    notes_option: (item.notes || []).map((n: any) => ({
                        nom: n.note.name,
                        quantite: n.quantity
                    }))
                })),
                sous_total: grandTotal - (orderType === 'delivery' && !isDriver ? (settings.deliveryFee || 0) : 0),
                frais_livraison: orderType === 'delivery' && !isDriver ? (settings.deliveryFee || 0) : 0,
                total: grandTotal,
                type_commande: orderType,
                est_livreur_externe: isDriver || false,
                statut: 'confirmée',
                created_at: new Date().toISOString(),
                date_string: new Date().toISOString(),
                restaurant: settings.restaurantName || "DANMARKI"
            };
            
            console.log("Envoi de la commande:", orderData);
            
            // Stockage local pour le POS
            const existingOrders = JSON.parse(localStorage.getItem('client_orders') || '[]');
            existingOrders.unshift({ ...orderData, id: `cmd-${Date.now()}`, status: 'pending' });
            localStorage.setItem('client_orders', JSON.stringify(existingOrders));
            
            window.dispatchEvent(new Event('storage'));
            
            toast({ 
                title: "✅ Commande confirmée !", 
                description: `Total: ${grandTotal.toFixed(3)} TND.`,
            });
            
            clearOrder();
            window.location.assign(`/client/waiting/?orderId=cmd-${Date.now()}`);
            
        } catch (err) {
            console.error('Erreur:', err);
            toast({ 
                title: "Erreur", 
                description: "Impossible d'enregistrer la commande.", 
                variant: "destructive" 
            });
        } finally {
            setIsSubmitting(false);
        }
    };
    
    return (
        <Card className="flex flex-col h-full shadow-none border-0 rounded-none bg-white">
            <CardHeader className="bg-white border-b sticky top-0 z-10 p-4">
                <CardTitle className="flex items-center gap-2 text-xl font-black uppercase text-black">
                    <ShoppingCart className="h-6 w-6" />
                    Ma Commande
                </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 p-4 overflow-y-auto">
                {orderItems.length > 0 ? (
                    <div className="space-y-1">
                        <div className="grid grid-cols-[1fr_54px_42px_52px] border-y border-dashed text-[10px] font-black py-2 mb-2 text-slate-400 uppercase">
                            <div className="!pl-0">Produit</div>
                            <div className="text-center">Qté</div>
                            <div className="text-right pr-0">P.U</div>
                            <div className="text-right pr-0">Total</div>
                        </div>
                        {orderItems.map((item: any) => <OrderRow key={item.instanceId} item={item} />)}
                        
                        {orderType === 'delivery' && !isDriver && (settings.deliveryFee || 0) > 0 && (
                            <div className="flex justify-between text-sm mt-6 pt-2 border-t border-dashed font-normal uppercase italic text-slate-600">
                                <span>Frais de livraison</span>
                                <span className="font-mono pr-0">{settings.deliveryFee.toFixed(3)}</span>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="h-full flex items-center justify-center text-center text-muted-foreground p-8">
                        <p className="font-black uppercase text-sm opacity-20">Votre panier est vide</p>
                    </div>
                )}
            </CardContent>
            {orderItems.length > 0 && (
                <CardFooter className="p-4 flex-col gap-4 border-t bg-slate-50 sticky bottom-0">
                    <div className="w-full grid grid-cols-4 gap-2">
                        {orderType === 'table' ? (
                            <div className="relative cursor-pointer" onClick={() => setIsTableModalOpen(true)}>
                                <span className="absolute -top-2 left-2 bg-white px-1 text-[9px] font-normal uppercase text-slate-400 z-10">Table *</span>
                                <Input 
                                    placeholder="Table" 
                                    value={orderInfo.tableNumber ? orderInfo.tableNumber : ''} 
                                    readOnly 
                                    className="bg-white text-sm font-black uppercase h-12 border-2 cursor-pointer border-blue-600 text-blue-700"
                                />
                                <LayoutGrid size={14} className="absolute right-2 top-1/2 -translate-y-1/2 text-blue-600" />
                            </div>
                        ) : orderType === 'delivery' && !isDriver ? (
                            <div className="relative cursor-pointer" onClick={() => handleFieldClick('address', 'Votre Adresse', 'textarea')}>
                                <span className="absolute -top-2 left-2 bg-white px-1 text-[9px] font-normal uppercase text-slate-400 z-10">Adr *</span>
                                <Input 
                                    placeholder="Adresse" 
                                    value={orderInfo.address || ''} 
                                    readOnly 
                                    className="bg-white text-sm font-normal h-12 border-2 cursor-pointer truncate"
                                />
                            </div>
                        ) : <div />}

                        <div className="relative cursor-pointer" onClick={() => handleFieldClick('clientName', 'Votre Nom')}>
                            <span className="absolute -top-2 left-2 bg-white px-1 text-[9px] font-normal uppercase text-slate-400 z-10">Nom *</span>
                            <Input 
                                placeholder="Nom" 
                                value={orderInfo.clientName || ''} 
                                readOnly 
                                className={cn("bg-white text-sm font-normal uppercase h-12 border-2 cursor-pointer text-black", isDriver && "bg-slate-100 cursor-not-allowed opacity-100 text-slate-500")}
                            />
                        </div>
                        <div className="relative cursor-pointer" onClick={() => handleFieldClick('phone', 'Votre Téléphone')}>
                            <span className="absolute -top-2 left-2 bg-white px-1 text-[9px] font-normal uppercase text-slate-400 z-10">Tel *</span>
                            <Input 
                                placeholder="Téléphone" 
                                value={orderInfo.phone || ''} 
                                readOnly 
                                className={cn("bg-white text-sm font-normal h-12 border-2 cursor-pointer text-black", isDriver && "bg-slate-100 cursor-not-allowed opacity-100 text-slate-500")}
                            />
                        </div>
                        <div className="relative cursor-pointer" onClick={() => handleFieldClick('reservationTime', 'Heure de réservation')}>
                            <span className="absolute -top-2 left-2 bg-white px-1 text-[9px] font-normal uppercase text-slate-400 z-10">Heure</span>
                            <Input 
                                placeholder="Ex: 20:30" 
                                value={orderInfo.reservationTime || ''} 
                                readOnly 
                                className="bg-white text-sm font-normal h-12 border-2 cursor-pointer text-black"
                            />
                            <Clock size={14} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400" />
                        </div>
                    </div>

                    <div className="w-full pt-2 border-t-2 border-black/5">
                        <div className="w-full flex justify-between items-baseline">
                            <span className="text-sm font-black text-slate-400 uppercase">Total à payer</span>
                            <span className="text-3xl font-black tracking-tighter pr-0 text-black">{grandTotal.toFixed(3)}</span>
                        </div>
                    </div>
                    <Button 
                        onClick={handlePlaceOrder} 
                        disabled={isSubmitting}
                        className="w-full h-16 text-xl bg-primary hover:bg-primary/90 text-primary-foreground font-black uppercase tracking-tighter shadow-xl rounded-xl"
                    >
                        {isSubmitting ? "⏳ Envoi en cours..." : "✅ Confirmer la commande"}
                    </Button>
                    <button className="w-full text-slate-400 font-black uppercase text-[10px] py-2 hover:text-red-500 transition-colors" onClick={clearOrder}>
                        Vider le panier
                    </button>
                </CardFooter>
            )}

            <TableSelectorModal 
                isOpen={isTableModalOpen}
                onClose={() => setIsTableModalOpen(false)}
                tables={tables}
                currentTable={orderInfo.tableNumber}
                onSelect={(name) => setOrderInfo((prev: any) => ({ ...prev, tableNumber: name }))}
            />
        </Card>
    );
}