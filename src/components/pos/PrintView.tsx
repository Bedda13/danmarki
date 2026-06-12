"use client";

import * as React from 'react';
import { SavedOrder, OrderItem, RestaurantSettings, PrintType } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { usePos } from '@/hooks/usePos';
import { cn } from '@/lib/utils';

// TABLE DE SECOURS RENFORCÉE POUR LE ROUTAGE D'IMPRESSION
const PRINTER_FALLBACK: Record<string, string> = {
    'PIZZA': 'cuisine1',
    'MAKLOUB': 'cuisine1',
    'BAGUETTE': 'cuisine1',
    'CORNET': 'cuisine1',
    'CHAMI': 'cuisine2',
    'TACOS': 'cuisine2',
    'LIBANAIS': 'cuisine2',
    'TABOUNA': 'cuisine2',
    'MLAWI': 'cuisine2',
    'D. MLAWI': 'cuisine2',
    'BOISSONS': 'bar'
};

const TicketHeader = ({ order, settings, type, isMultiZone }: { order: SavedOrder, settings: RestaurantSettings, type: PrintType, isMultiZone: boolean }) => {
    let orderTypeHeaderText;

    if (order.isExternalDriver) {
        orderTypeHeaderText = `LIVREUR: ${order.driverName || 'EXTERNE'}`;
    } else {
        switch (order.orderType) {
            case 'table':
                orderTypeHeaderText = `SUR PLACE - TABLE ${order.tableNumber || '?'}`;
                break;
            case 'takeaway':
                orderTypeHeaderText = `À EMPORTER`;
                break;
            case 'delivery':
                orderTypeHeaderText = `LIVRAISON`;
                break;
            default:
                orderTypeHeaderText = `COMMANDE`;
        }
    }

    return (
        <div className="text-center mb-2 text-black font-normal">
            <h3 className="font-normal text-base">{settings.restaurantName}</h3>
            <p className="text-[10px]">{settings.address}</p>
            <p className="text-[10px]">Tel: {settings.phone}</p>
            <div className="text-[11px] mt-2 text-left space-y-0.5">
                <p>Date: {new Date(order.date).toLocaleString('fr-FR')}</p>
                <div className="flex items-center justify-between">
                    <p>Nr. de commande: {order.orderNumber}</p>
                    {isMultiZone && type !== 'client' && (
                        <p className="font-normal text-[12px]">*** MULTI-ZONE ***</p>
                    )}
                </div>
                {order.reservationTime && <p className="text-blue-600">HEURE RÉSERVATION: {order.reservationTime}</p>}
                <p className="font-normal mt-1 uppercase">DESTINATION: {type}</p>
            </div>
            
            {/* MODE DE COMMANDE */}
            <div className="mt-2 text-center font-normal text-base uppercase border-y border-black py-1">
                <p>{orderTypeHeaderText}</p>
            </div>
            
            {/* DONNÉES DU CLIENT */}
            {(order.clientName || order.phone || order.address) && (
                 <div className="mt-1 text-center text-xs uppercase border-b border-dashed border-black pb-1">
                    {order.clientName && <p className="font-black">CLIENT: {order.clientName}</p>}
                    {order.phone && <p className="font-normal">TEL: {order.phone}</p>}
                    {order.address && <p className="font-normal">ADR: {order.address}</p>}
                </div>
            )}
        </div>
    );
};

const OrderItemRow = ({ item }: { item: OrderItem }) => {
    const productBasePrice = item.size?.price ?? item.price;
    const baseSubtotal = (typeof productBasePrice === 'number' ? productBasePrice : 0) * item.quantity;
    
    return (
        <div className="text-[11px] group border-b border-dashed border-black text-black py-1 font-normal">
            <div className="grid grid-cols-[1fr_30px_32px_38px] items-start">
                <div className="text-left flex flex-col pr-1 overflow-hidden !pl-0">
                    <p className="leading-tight break-words font-normal uppercase">
                        {item.categoryName} {item.size ? `(${item.size.name})` : ''} {item.name}
                    </p>
                    {item.specialNotes && (
                        <p className="text-[11px] italic pt-1 whitespace-pre-wrap break-words font-normal">
                            Note: {item.specialNotes}
                        </p>
                    )}
                </div>
                <div className="font-normal text-center self-stretch border-l border-black/10">{item.quantity}</div>
                <div className="font-normal text-right !pr-0 border-l border-black/10">{(typeof productBasePrice === 'number' ? productBasePrice : 0).toFixed(3)}</div>
                <div className="relative font-normal text-right !pr-0 border-l border-black/10">{baseSubtotal.toFixed(3)}</div>
            </div>

            {item.supplements.map((supp) => {
                const suppSubtotal = supp.supplement.price * supp.quantity;
                return (
                    <div key={supp.supplement.id} className="grid grid-cols-[1fr_30px_32px_38px] items-center text-black mt-0.5 font-normal">
                        <div className="text-left !pl-0 pr-1 overflow-hidden">
                            <p className="leading-tight break-words font-normal uppercase">{supp.supplement.name}</p>
                        </div>
                        <div className="text-center self-stretch font-normal border-l border-black/10">{supp.quantity}</div>
                        <div className="font-normal text-right !pr-0 border-l border-black/10">{supp.supplement.price.toFixed(3)}</div>
                        <div className="relative font-normal text-right !pr-0 border-l border-black/10">{suppSubtotal.toFixed(3)}</div>
                    </div>
                )
            })}
            
            {item.notes.map((note) => (
                <div key={note.note.id} className="grid grid-cols-[1fr_30px_32px_38px] items-center text-black font-normal mt-0.5">
                    <div className="text-left !pl-0 pr-1 overflow-hidden">
                        <p className="leading-tight break-words uppercase font-normal">{note.note.name}</p>
                    </div>
                    <div className="text-center self-stretch border-l border-black/10 font-normal">{note.quantity}</div>
                    <div className="border-l border-black/10" />
                    <div className="border-l border-black/10" />
                </div>
            ))}
        </div>
    );
};


export default function PrintView({ order, type, onClose }: { order: SavedOrder, type: PrintType, onClose: () => void }) {
  const { settings, categories } = usePos();
  
  const orderItemsSafe = order?.items || [];

  const usedPrinters = React.useMemo(() => {
    const printers = new Set<string>();
    orderItemsSafe.forEach(item => {
        let p = item.printer;
        if (!p) {
            const cat = categories.find(c => c.id === item.categoryId || (c.name && c.name.toUpperCase() === (item.categoryName || '').toUpperCase()));
            p = cat?.printer;
        }
        if (!p && item.categoryName) p = PRINTER_FALLBACK[item.categoryName.toUpperCase()];
        if (p && p !== 'client') printers.add(p);
    });
    return printers;
  }, [orderItemsSafe, categories]);

  const isMultiZone = usedPrinters.size > 1;
  
  const filteredItems = type !== 'client' 
    ? orderItemsSafe.filter(item => {
        if (item.printer === type) return true;
        const cat = categories.find(c => c.id === item.categoryId || (c.name && c.name.toUpperCase() === (item.categoryName || '').toUpperCase()));
        if (cat?.printer === type) return true;
        const fallbackPrinter = item.categoryName ? PRINTER_FALLBACK[item.categoryName.toUpperCase()] : null;
        return fallbackPrinter === type;
      })
    : orderItemsSafe;

  if (filteredItems.length === 0) {
      return (
          <div className="fixed inset-0 bg-white z-[100] p-4 flex flex-col items-center justify-center no-print-area">
              <p className="font-normal text-center text-xl text-black">Aucun article pour {type}</p>
              <div className="mt-6">
                <Button onClick={onClose} className="no-print bg-[#FDD074] hover:bg-[#fcc34c] text-black font-bold uppercase rounded-[2rem] h-14 px-8 shadow-lg border-0">Retour</Button>
              </div>
          </div>
      )
  }

  const TicketBody = ({ items }: { items: OrderItem[] }) => (
    <>
      <div className="grid grid-cols-[1fr_30px_32px_38px] border-y border-dashed border-black text-[11px] font-normal text-black py-1 my-2 uppercase">
            <div className="text-left !pl-0">PRODUIT</div>
            <div className="text-center border-l border-black/20">QTÉ</div>
            <div className="text-right border-l border-black/20 !pr-0">P.U</div>
            <div className="text-right border-l border-black/20 !pr-0">S.T.</div>
      </div>
      <div>
        {items.map((item) => (
            <OrderItemRow key={item.instanceId} item={item} />
        ))}
      </div>
    </>
  );
  
  const deliveryFee = (order.orderType === 'delivery' && !order.isExternalDriver) ? (settings.deliveryFee || 0) : 0;
  const taxAmount = order.taxAmount || 0;

  return (
    <div className="fixed inset-0 bg-gray-100/90 z-[100] flex items-center justify-center overflow-y-auto print-area">
        <div className="flex flex-row items-center gap-12 relative px-12">
          {/* TICKET */}
          <div className="ticket shadow-2xl">
              <TicketHeader order={order} settings={settings} type={type} isMultiZone={isMultiZone} />
              <TicketBody items={filteredItems}/>
              
              <div className="mt-2 space-y-1 text-[10px] text-black font-normal uppercase">
                  {settings.enableTax && (settings.taxRate || 0) > 0 && (
                      <div className="flex justify-between italic">
                          <span>TVA ({settings.taxRate}%)</span>
                          <span className="!pr-0">{taxAmount.toFixed(3)}</span>
                      </div>
                  )}
                  {deliveryFee > 0 && (
                      <div className="flex justify-between italic">
                          <span>FRAIS LIVRAISON</span>
                          <span className="!pr-0">{deliveryFee.toFixed(3)}</span>
                      </div>
                  )}
              </div>

              <div className="flex justify-between font-normal text-base mt-2 pt-2 border-t-2 border-black text-black">
                  <span>TOTAL</span>
                  <span className="!pr-0">{order.total?.toFixed(3)}</span>
              </div>
              <div className="text-center mt-4 text-[10px] whitespace-pre-wrap font-normal uppercase border-t border-dashed border-black pt-2 text-black">
                {settings.ticketFooter}
              </div>
          </div>
          
          {/* BOUTON À DROITE AU MILIEU */}
          <div className="no-print">
              <Button 
                onClick={onClose} 
                className="bg-[#FDD074] hover:bg-[#fcc34c] text-black font-black uppercase rounded-[2rem] h-16 px-10 shadow-2xl border-0 text-lg transition-transform hover:scale-105 active:scale-95"
              >
                RETOUR AU POS
              </Button>
          </div>
        </div>
        
        <style jsx global>{`
            .ticket { width: 100%; min-width: 300px; max-width: 300px; background-color: white; padding: 16px; font-family: 'monospace'; font-size: 12px; color: black; }
            @media print {
                .no-print { display: none; }
                .print-area { display: block; position: static; padding: 0; margin: 0; overflow: visible !important; background: white !important; }
                .ticket { shadow: none; border-radius: 0; padding: 0; margin: 0; }
                .fixed { position: static !important; }
            }
            @page { size: 80mm; margin: 3mm; }
        `}</style>
    </div>
  );
}
