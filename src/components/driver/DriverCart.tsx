'use client';

import React, { useState } from 'react';
import { usePos } from '@/hooks/usePos';
import type { OrderItem } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Trash2, ShoppingCart, Minus, Plus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';

const OrderRow = ({ item }: { item: OrderItem }) => {
  const { updateQuantity, removeFromOrder, updateSupplementQuantity } = usePos();
  const productBasePrice = item.size?.price ?? (typeof item.price === 'number' ? item.price : 0);
  const productLineSubtotal = item.quantity * productBasePrice;

  return (
    <div className="text-[11px] group border-b border-dashed text-black py-2 font-normal">
        <div className="grid grid-cols-[1fr_54px_42px_52px] items-center">
            <div className="text-left flex flex-col pr-1 min-w-0 overflow-hidden !pl-0">
                <p className="leading-tight font-normal uppercase text-left">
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
    </div>
  );
};

export function DriverCart() {
    const { orderItems, grandTotal, clearOrder, orderInfo, settings } = usePos();
    const { toast } = useToast();
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handlePlaceOrder = async () => {
        if (isSubmitting) return;
        
        try {
            if (orderItems.length === 0) {
                toast({ title: "Panier vide", description: "Ajoutez des produits à votre commande.", variant: "destructive" });
                return;
            }
            
            if (!orderInfo.clientName || orderInfo.clientName.trim().length < 2) {
                toast({ title: "Champ requis", description: "Nom du livreur requis.", variant: "destructive" });
                return;
            }
            
            if (!orderInfo.phone || orderInfo.phone.trim().length < 8) {
                toast({ title: "Champ requis", description: "Numéro de téléphone du livreur requis.", variant: "destructive" });
                return;
            }
            
            setIsSubmitting(true);
            
            const orderData = {
                client: {
                    nom: orderInfo.clientName,
                    telephone: orderInfo.phone,
                    est_livreur: true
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
                    }))
                })),
                total: grandTotal,
                type_commande: 'delivery',
                est_livreur_externe: true,
                frais_livraison: 0,
                statut: 'confirmée_livreur',
                created_at: new Date().toISOString(),
                date_string: new Date().toISOString(),
                restaurant: settings.restaurantName || "DANMARKI"
            };
            
            console.log("Envoi de la commande livreur:", orderData);
            
            // Stockage local
            const existingOrders = JSON.parse(localStorage.getItem('driver_orders') || '[]');
            existingOrders.unshift({ ...orderData, id: `driver-${Date.now()}`, status: 'pending' });
            localStorage.setItem('driver_orders', JSON.stringify(existingOrders));
            
            window.dispatchEvent(new Event('storage'));
            
            toast({ 
                title: "✅ Commande livreur confirmée !", 
                description: `Total: ${grandTotal.toFixed(3)} TND.`,
            });
            
            clearOrder();
            window.location.assign(`/client/waiting/?orderId=driver-${Date.now()}&type=driver`);
            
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
                <CardTitle className="flex flex-col gap-1">
                    <div className="flex items-center gap-2 text-xl font-black uppercase text-blue-600">
                        <ShoppingCart className="h-6 w-6" />
                        Ma Commande Livreur
                    </div>
                    <p className="text-[10px] text-muted-foreground font-black uppercase">Frais de livraison : Aucun (Livreur Externe)</p>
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
                        {orderItems.map((item: OrderItem) => <OrderRow key={item.instanceId} item={item} />)}
                    </div>
                ) : (
                    <div className="h-full flex items-center justify-center text-center text-muted-foreground p-8">
                        <p className="font-black uppercase text-sm opacity-20">Panier vide</p>
                    </div>
                )}
            </CardContent>
            {orderItems.length > 0 && (
                <CardFooter className="p-4 flex-col gap-4 border-t bg-slate-50 sticky bottom-0">
                    <div className="w-full grid grid-cols-2 gap-2">
                        <div className="relative">
                            <span className="absolute -top-2 left-2 bg-white px-1 text-[9px] font-normal uppercase text-slate-400 z-10">Livreur</span>
                            <Input 
                                value={orderInfo.clientName || ''} 
                                readOnly 
                                className="bg-slate-100 text-sm font-normal uppercase h-12 border-2 cursor-not-allowed text-slate-500"
                            />
                        </div>
                        <div className="relative">
                            <span className="absolute -top-2 left-2 bg-white px-1 text-[9px] font-normal uppercase text-slate-400 z-10">Téléphone</span>
                            <Input 
                                value={orderInfo.phone || ''} 
                                readOnly 
                                className="bg-slate-100 text-sm font-normal h-12 border-2 cursor-not-allowed text-slate-500"
                            />
                        </div>
                    </div>

                    <div className="w-full pt-2 border-t-2 border-black/5">
                        <div className="w-full flex justify-between items-baseline">
                            <span className="text-sm font-black text-slate-400 uppercase">Total Articles</span>
                            <span className="text-3xl font-black tracking-tighter pr-0">{grandTotal.toFixed(3)}</span>
                        </div>
                    </div>
                    <Button 
                        onClick={handlePlaceOrder} 
                        disabled={isSubmitting}
                        className="w-full h-16 text-xl bg-blue-600 hover:bg-blue-700 text-white font-black uppercase tracking-tighter shadow-xl rounded-xl"
                    >
                        {isSubmitting ? "⏳ Envoi en cours..." : "✅ Confirmer la commande"}
                    </Button>
                    <button 
                        className="w-full text-slate-400 font-black uppercase text-[10px] py-2 hover:text-red-500 transition-colors" 
                        onClick={clearOrder}
                    >
                        Vider le panier
                    </button>
                </CardFooter>
            )}
        </Card>
    );
}