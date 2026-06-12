
"use client";

import * as React from "react";
import { usePos } from "@/hooks/usePos";
import type { OrderItem } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Trash2, LayoutGrid, CheckCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { CalculatorModal } from "./CalculatorModal";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const OrderRow = ({ item, index }: { item: OrderItem, index: number }) => {
  const { updateQuantity, removeFromOrder, updateSupplementQuantity, updateNoteQuantity } = usePos();

  const handleProductQtyChange = (change: number) => {
    updateQuantity(item.instanceId, item.quantity + change);
  };

  const handleRemoveProduct = () => {
    removeFromOrder(item.instanceId);
  };
  
  const unitPrice = item.size?.price ?? (typeof item.price === 'number' ? item.price : 0);
  const productLineSubtotal = unitPrice * item.quantity;
  
  const isBeige = index % 2 !== 0;
  const groupBgClass = isBeige ? "bg-[#fdf8e6]" : "bg-white";

  return (
    <div className={cn("border-b border-black/10", groupBgClass)}>
      {/* LIGNE PRODUIT : 78 | 48 | 30 | 35 = 191px */}
      <div className="grid grid-cols-[78px_48px_30px_35px] items-stretch text-black group relative font-black uppercase">
        <div className="border-r border-black/10 py-1 !pl-0 !pr-0 min-w-0 flex flex-col justify-center overflow-hidden text-left leading-none">
          <div className="flex flex-col">
            <span className="text-[12px] leading-[0.8] truncate font-[900]">
              {item.categoryName} {item.size ? `(${item.size.name})` : ''}
            </span>
            <span className="text-[12px] break-words font-[900] tracking-tighter leading-[0.9] mt-0.5">
              {item.name}
            </span>
          </div>
          {item.specialNotes && (
            <p className="text-[8px] italic pt-0.5 font-black whitespace-pre-wrap break-words leading-none normal-case tracking-tighter text-blue-600">
              {item.specialNotes}
            </p>
          )}
        </div>
        <div className="border-r border-black/10 flex items-center px-0 overflow-hidden">
          <button 
            onClick={(e) => { e.stopPropagation(); handleProductQtyChange(-1); }} 
            className="w-[21px] h-full flex items-center justify-center hover:bg-black/5 text-2xl font-black leading-none active:bg-black/10 transition-colors"
          >
            -
          </button>
          <span className="flex-1 text-[8px] font-black leading-none text-center tracking-tighter">{item.quantity}</span>
          <button 
            onClick={(e) => { e.stopPropagation(); handleProductQtyChange(1); }} 
            className="w-[21px] h-full flex items-center justify-center hover:bg-black/5 text-2xl font-black leading-none active:bg-black/10 transition-colors"
          >
            +
          </button>
        </div>
        <div className="border-r border-black/10 text-[9px] font-black !p-0 !pr-0 flex items-center justify-end min-w-0 whitespace-nowrap overflow-hidden tracking-tighter text-right">
          {unitPrice > 0 ? unitPrice.toFixed(3) : "0.000"}
        </div>
        <div className="text-[9px] font-black !p-0 !pr-0 flex items-center justify-end min-w-0 whitespace-nowrap relative overflow-hidden tracking-tighter text-right">
          {productLineSubtotal > 0 ? productLineSubtotal.toFixed(3) : "0.000"}
          <Button variant="ghost" size="icon" className="absolute top-1/2 right-0 -translate-y-1/2 h-5 w-5 p-0 text-red-600 opacity-0 group-hover:opacity-100 bg-white/90" onClick={handleRemoveProduct}>
            <Trash2 className="h-3 w-3" />
          </Button>
        </div>
      </div>

      {/* SUPPLÉMENTS */}
      {item.supplements.map((supp) => {
        const supplementLineSubtotal = supp.supplement.price * supp.quantity;
        const sUnitPrice = supp.supplement.price;
        return (
          <div key={supp.supplement.id} className="grid grid-cols-[78px_48px_30px_35px] items-stretch text-black font-black border-t border-black/5 uppercase">
            <div className="border-r border-black/10 py-1 !pl-0 !pr-0 min-w-0 overflow-hidden flex flex-col justify-center text-left leading-none">
              <p className="text-[12px] m-0 p-0 font-[900] tracking-tighter">{supp.supplement.name}</p>
            </div>
            <div className="border-r border-black/10 flex items-center px-0 overflow-hidden">
              <button 
                onClick={() => updateSupplementQuantity(item.instanceId, supp.supplement.id, supp.quantity - 1)} 
                className="w-[21px] h-full flex items-center justify-center hover:bg-black/5 text-2xl font-black leading-none"
              >
                -
              </button>
              <span className="flex-1 text-[8px] font-black leading-none text-center tracking-tighter">{supp.quantity}</span>
              <button 
                onClick={() => updateSupplementQuantity(item.instanceId, supp.supplement.id, supp.quantity + 1)} 
                className="w-[21px] h-full flex items-center justify-center hover:bg-black/5 text-2xl font-black leading-none"
              >
                +
              </button>
            </div>
            <div className="border-r border-black/10 text-[9px] font-black !p-0 !pr-0 flex items-center justify-end min-w-0 overflow-hidden whitespace-nowrap tracking-tighter text-right">
              {sUnitPrice > 0 ? sUnitPrice.toFixed(3) : "0.000"}
            </div>
            <div className="text-[9px] font-black !p-0 !pr-0 flex items-center justify-end min-w-0 overflow-hidden whitespace-nowrap tracking-tighter text-right">
              {supplementLineSubtotal > 0 ? supplementLineSubtotal.toFixed(3) : "0.000"}
            </div>
          </div>
        );
      })}

      {/* NOTES */}
      {item.notes.map((note) => {
        return (
          <div key={note.note.id} className="grid grid-cols-[78px_48px_30px_35px] items-stretch text-black font-black border-t border-black/5 uppercase">
            <div className="border-r border-black/10 py-1 !pl-0 !pr-0 min-w-0 overflow-hidden flex flex-col justify-center text-left leading-none">
              <p className="text-[12px] m-0 p-0 font-[900] tracking-tighter">{note.note.name}</p>
            </div>
            <div className="border-r border-black/10 flex items-center px-0 overflow-hidden">
              <button 
                onClick={() => updateNoteQuantity(item.instanceId, note.note.id, note.quantity - 1)} 
                className="w-[21px] h-full flex items-center justify-center hover:bg-black/5 text-2xl font-black leading-none"
              >
                -
              </button>
              <span className="flex-1 text-[8px] font-black leading-none text-center tracking-tighter">{note.quantity}</span>
              <button 
                onClick={() => updateNoteQuantity(item.instanceId, note.note.id, note.quantity + 1)} 
                className="w-[21px] h-full flex items-center justify-center hover:bg-black/5 text-2xl font-black leading-none"
              >
                +
              </button>
            </div>
            <div className="border-r border-black/10 !p-0" />
            <div className="!p-0" />
          </div>
        );
      })}
    </div>
  );
};

export const OrderSummary = () => {
  const { orderItems, taxAmount, grandTotal, orderType, orderInfo, setOrderInfo, settings, receivedAmount, setReceivedAmount, change, internalDrivers, tables, toggleTableStatus, paymentMethod, setPaymentMethod } = usePos();
  const [isCalculatorOpen, setIsCalculatorOpen] = React.useState(false);

  const received = parseFloat(receivedAmount) || 0;
  const isDriver = orderInfo.isExternalDriver;
  const showDeliveryFee = orderType === 'delivery' && !isDriver && (settings.deliveryFee || 0) > 0;
  const showTax = settings.enableTax && (settings.taxRate || 0) > 0;

  const handleDriverChange = (driverId: string) => {
    const driver = internalDrivers.find(d => d.id === driverId);
    if (driver) {
        setOrderInfo(prev => ({ ...prev, driverId: driver.id, driverName: driver.name }));
    } else {
        setOrderInfo(prev => ({ ...prev, driverId: '', driverName: '' }));
    }
  };

  const currentTable = orderType === 'table' ? tables.find(t => t.name === orderInfo.tableNumber) : null;

  return (
    <div className="h-full flex flex-col bg-yellow-400 w-full p-0 text-black shadow-[-4px_0_10px_rgba(0,0,0,0.1)] font-black uppercase">
      {/* EN-TÊTE RÉALIGNÉE : 78 | 48 | 30 | 35 */}
      <div className="grid grid-cols-[78px_48px_30px_35px] border-b border-black/20 text-[15px] font-[900] py-1 tracking-tighter bg-yellow-500">
        <div className="border-r border-black/10 !pl-0">PRODUIT</div>
        <div className="border-r border-black/10 text-center !p-0">QTÉ</div>
        <div className="border-r border-black/10 text-right !pr-0">P.U</div>
        <div className="text-right !pr-0">S.T</div>
      </div>
      
      <div className="flex-1 overflow-y-auto scrollbar-hide bg-white/90">
        {orderItems.length === 0 ? (
          <p className="text-muted-foreground text-center p-4 text-[10px] italic font-black">Panier vide.</p>
        ) : (
          orderItems.map((item, idx) => <OrderRow key={item.instanceId} item={item} index={idx} />)
        )}
      </div>
      
      <div className="bg-white/95 px-1 py-1 space-y-0.5 text-[9px] border-t border-black/10 font-black text-black tracking-tighter">
          {showTax && (
              <div className="flex justify-between items-center italic font-black">
                  <span>TVA ({settings.taxRate}%)</span>
                  <span>{taxAmount.toFixed(3)}</span>
              </div>
          )}
          {showDeliveryFee && (
              <div className="flex justify-between items-center italic font-black">
                  <span>LIVRAISON</span>
                  <span>{settings.deliveryFee?.toFixed(3)}</span>
              </div>
          )}
          
          {orderType === 'table' && currentTable && (
              <div className="pt-1 mt-1 border-t border-dashed border-black/10 flex items-center justify-between font-black">
                  <div className="flex items-center gap-0.5">
                      <LayoutGrid size={8} />
                      <span className="truncate max-w-[100px]">{currentTable.name}</span>
                  </div>
                  <Button variant="ghost" size="icon" className="h-4 w-4 text-blue-600 p-0" onClick={() => toggleTableStatus(currentTable.id)}>
                      <CheckCircle size={10} />
                  </Button>
              </div>
          )}

          {orderType === 'delivery' && !isDriver && (
              <div className="pt-1 mt-1 border-t border-dashed border-black/10">
                  <Select onValueChange={handleDriverChange} value={orderInfo.driverId || 'none'}>
                      <SelectTrigger className="h-6 text-[8px] font-black bg-white border-black/20 focus:ring-0 px-1">
                          <SelectValue placeholder="LIVREUR" />
                      </SelectTrigger>
                      <SelectContent>
                          <SelectItem value="none" className="font-black">AUCUN</SelectItem>
                          {internalDrivers.map(d => (
                              <SelectItem key={d.id} value={d.id} className="font-black">{d.name.toUpperCase()}</SelectItem>
                          ))}
                      </SelectContent>
                  </Select>
              </div>
          )}
      </div>

      <div className="mt-auto space-y-1 bg-blue-900 text-white p-1">
        <div className="flex justify-between items-center text-sm font-black border-b border-white/10 pb-1">
          <span className="text-[10px]">Total</span>
          <span className="text-lg tracking-tighter">{grandTotal.toFixed(3)}</span>
        </div>

        {/* MODE DE PAIEMENT */}
        <div className="grid grid-cols-2 gap-1 border-b border-white/10 pb-1.5 pt-0.5">
          <button
            type="button"
            onClick={() => {
              setPaymentMethod('Espèces');
              setReceivedAmount('');
            }}
            className={cn(
              "py-1 text-[10px] font-black rounded-sm transition-all border",
              paymentMethod === 'Espèces'
                ? "bg-yellow-400 text-black border-yellow-400"
                : "bg-transparent text-white border-white/20 hover:bg-white/5"
            )}
          >
            ESPÈCES
          </button>
          <button
            type="button"
            onClick={() => {
              setPaymentMethod('Carte Bancaire');
              setReceivedAmount(grandTotal.toString());
            }}
            className={cn(
              "py-1 text-[10px] font-black rounded-sm transition-all border",
              paymentMethod === 'Carte Bancaire'
                ? "bg-yellow-400 text-black border-yellow-400"
                : "bg-transparent text-white border-white/20 hover:bg-white/5"
            )}
          >
            CARTE BANC.
          </button>
        </div>

        <div className="grid grid-cols-2 gap-1 font-black pt-1">
          <div className="flex flex-col">
            <span className="text-[8px] text-blue-300 font-black uppercase">Reçu</span>
            <Input
              readOnly
              placeholder="0.000"
              value={received > 0 ? received.toFixed(3) : ""}
              onClick={() => orderItems.length > 0 && paymentMethod === 'Espèces' && setIsCalculatorOpen(true)}
              className={cn(
                "h-7 text-xs text-right bg-white text-black rounded-sm font-black p-1",
                (orderItems.length === 0 || paymentMethod !== 'Espèces') ? "cursor-not-allowed opacity-50" : "cursor-pointer"
              )}
            />
          </div>
          <div className="flex flex-col">
            <span className="text-[8px] text-blue-300 font-black uppercase">Retour</span>
            <Input
              readOnly
              value={change > 0 ? change.toFixed(3) : ""}
              placeholder="0.000"
              className="h-7 text-xs text-green-600 font-black bg-green-100 border-green-300 text-right rounded-sm p-1"
            />
          </div>
        </div>
      </div>
      <CalculatorModal
        isOpen={isCalculatorOpen}
        onClose={() => setIsCalculatorOpen(false)}
        onSetValue={setReceivedAmount}
        initialValue={receivedAmount}
      />
    </div>
  );
};
