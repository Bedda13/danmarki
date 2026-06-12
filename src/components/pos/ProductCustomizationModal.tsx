'use client';

import React, { useState, useEffect, useMemo } from 'react';
import type { ProductWithCategory, ProductSize, Supplement, Note, OrderItemSupplement, OrderItemNote } from '@/lib/types';
import { usePos } from '@/hooks/usePos';
import { cn } from '@/lib/utils';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { useKeyboard } from '@/contexts/KeyboardContext';

export function ProductCustomizationModal() {
  const { selectedProduct, selectProduct, addCustomizedToOrder, supplements, notes } = usePos();
  const { openKeyboard } = useKeyboard();
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState<ProductSize | null>(null);
  const [selectedSupplements, setSelectedSupplements] = useState<OrderItemSupplement[]>([]);
  const [selectedNotes, setSelectedNotes] = useState<OrderItemNote[]>([]);
  const [specialNotes, setSpecialNotes] = useState('');
  
  const sizes = useMemo(() => {
    if (!selectedProduct) return [];
    let s: ProductSize[] = [];
    if (selectedProduct.sizes && Array.isArray(selectedProduct.sizes)) {
        s = [...selectedProduct.sizes];
    } else if (selectedProduct.price && typeof selectedProduct.price === 'object') {
        s = Object.entries(selectedProduct.price).map(([n, p]) => ({ name: n, price: p as number }));
    }
    
    const sizeOrder = ['S', 'M', 'L', 'XL', 'XXL'];
    const getOrder = (name: string) => {
        if (!name) return 999;
        const idx = sizeOrder.indexOf(String(name).toUpperCase());
        return idx === -1 ? 999 : idx;
    };
    return s.sort((a, b) => getOrder(a.name) - getOrder(b.name));
  }, [selectedProduct]);

  useEffect(() => {
    if (selectedProduct) {
      setQuantity(1); setSelectedSupplements([]); setSelectedNotes([]); setSpecialNotes('');
      setSelectedSize(sizes.length > 0 ? sizes[0] : null);
    }
  }, [selectedProduct, sizes]);

  const unitTotal = useMemo(() => {
    if (!selectedProduct) return 0;
    const base = selectedSize ? selectedSize.price : (typeof selectedProduct.price === 'number' ? selectedProduct.price : 0);
    const supps = selectedSupplements.reduce((acc, s) => acc + (s.supplement.price * s.quantity), 0);
    return base + supps;
  }, [selectedProduct, selectedSize, selectedSupplements]);

  const total = unitTotal * quantity;

  const toggleSupp = (sup: Supplement) => {
    setSelectedSupplements(prev => {
        const exists = prev.find(s => s.supplement.id === sup.id);
        if (exists) return prev.filter(s => s.supplement.id !== sup.id);
        return [...prev, { supplement: sup, quantity: 1 }];
    });
  };

  const updateSuppQty = (supId: string, q: number) => {
    setSelectedSupplements(prev => q <= 0 ? prev.filter(s => s.supplement.id !== supId) : prev.map(s => s.supplement.id === supId ? { ...s, quantity: q } : s));
  };

  const toggleNote = (note: Note) => {
    setSelectedNotes(prev => {
        const exists = prev.find(n => n.note.id === note.id);
        if (exists) return prev.filter(n => n.note.id !== note.id);
        return [...prev, { note, quantity: 1 }];
    });
  };

  const updateNoteQty = (noteId: string, q: number) => {
    setSelectedNotes(prev => q <= 0 ? prev.filter(n => n.note.id !== noteId) : prev.map(n => n.note.id === noteId ? { ...n, quantity: q } : n));
  };

  if (!selectedProduct) return null;

  return (
    <Dialog open={!!selectedProduct} onOpenChange={(o) => !o && selectProduct(null)}>
      <DialogContent className="w-screen h-screen max-w-none p-0 flex flex-col md:flex-row overflow-hidden border-0 rounded-none bg-[#E8F1F2]" hideCloseButton>
        <DialogTitle className="sr-only">Personnalisation - {selectedProduct?.name}</DialogTitle>
        <DialogDescription className="sr-only">
          Modifiez les options, tailles et suppléments pour {selectedProduct?.name}
        </DialogDescription>
        
        {/* SECTION GAUCHE / HAUT : SÉLECTIONS 3 COLONNES */}
        <div className="flex-1 flex flex-col min-w-0 overflow-y-auto scrollbar-hide p-4 md:p-6 lg:p-8">
            <div className="flex flex-col md:flex-row md:gap-8 lg:gap-12 space-y-6 md:space-y-0">
                <div className="flex-1">
                    <h3 className="text-xs lg:text-base font-black text-slate-600 uppercase mb-4 lg:mb-6 tracking-[0.2em]">SUPPLÉMENTS</h3>
                    <div className="grid grid-cols-3 gap-0.5 bg-slate-200 p-0.5 rounded-lg overflow-hidden">
                        {(supplements || []).map(sup => {
                            const current = selectedSupplements.find(s => s.supplement.id === sup.id);
                            return (
                                <div key={sup.id} className="relative group h-24 lg:h-32">
                                    <button 
                                        onClick={() => !current && toggleSupp(sup)}
                                        className={cn(
                                            "w-full h-full p-1 lg:p-2 flex flex-col items-center justify-center transition-all border-0",
                                            current 
                                                ? "bg-[#27A14F] ring-4 ring-inset ring-[#3B82F6] z-10" 
                                                : "bg-[#27A14F] hover:brightness-110 active:scale-95"
                                        )}
                                    >
                                        <div className="flex-1 flex items-center justify-center w-full px-1">
                                            <span className="text-[15px] font-[900] text-white uppercase text-center leading-[0.9] tracking-tighter drop-shadow-sm break-words">
                                                {sup.name}
                                            </span>
                                        </div>
                                        <span className="text-[10px] lg:text-xs font-black text-white/90 mt-auto drop-shadow-sm whitespace-nowrap">
                                            {sup.price.toFixed(3)}
                                        </span>
                                    </button>
                                    {current && (
                                        <div className="absolute bottom-0 inset-x-0 bg-black/80 flex items-center justify-between px-2 h-10 lg:h-12 animate-in slide-in-from-bottom duration-200 z-20 rounded-b-lg">
                                            <button onClick={(e) => { e.stopPropagation(); updateSuppQty(sup.id, current.quantity - 1); }} className="w-7 h-7 lg:w-9 lg:h-9 rounded-full bg-white text-black font-black text-lg shadow-xl active:scale-90 flex items-center justify-center">-</button>
                                            <span className="text-white text-lg lg:text-xl font-black drop-shadow-lg">{current.quantity}</span>
                                            <button onClick={(e) => { e.stopPropagation(); updateSuppQty(sup.id, current.quantity + 1); }} className="w-7 h-7 lg:w-9 lg:h-9 rounded-full bg-white text-black font-black text-lg shadow-xl active:scale-90 flex items-center justify-center">+</button>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div className="flex-1">
                    <h3 className="text-xs lg:text-base font-black text-slate-600 uppercase mb-4 lg:mb-6 tracking-[0.2em]">NOTES</h3>
                    <div className="grid grid-cols-3 gap-0.5 bg-slate-200 p-0.5 rounded-lg overflow-hidden">
                        {(notes || []).map(note => {
                            const current = selectedNotes.find(n => n.note.id === note.id);
                            return (
                                <div key={note.id} className="relative group h-24 sm:h-28 md:h-32 lg:h-36">
                                    <button 
                                        onClick={() => !current && toggleNote(note)}
                                        className={cn(
                                            "w-full h-full p-1 sm:p-2 flex items-center justify-center transition-all border-0",
                                            current 
                                                ? "bg-[#E33324] ring-4 ring-inset ring-[#3B82F6] z-10" 
                                                : "bg-[#E33324] hover:brightness-110 active:scale-95"
                                        )}
                                    >
                                        <span className="text-[15px] font-[900] text-white uppercase text-center leading-[0.9] tracking-tighter drop-shadow-sm break-words px-1">
                                            {note.name}
                                        </span>
                                    </button>
                                    {current && (
                                        <div className="absolute bottom-0 inset-x-0 bg-black/80 flex items-center justify-between px-2 h-10 md:h-12 animate-in slide-in-from-bottom duration-200 z-20 rounded-b-lg">
                                            <button onClick={(e) => { e.stopPropagation(); updateNoteQty(note.id, current.quantity - 1); }} className="w-7 h-7 md:w-9 rounded-full bg-white text-black font-black text-lg shadow-xl active:scale-90 flex items-center justify-center">-</button>
                                            <span className="text-white text-lg md:text-xl font-black drop-shadow-lg">{current.quantity}</span>
                                            <button onClick={(e) => { e.stopPropagation(); updateNoteQty(note.id, current.quantity + 1); }} className="w-7 h-7 md:w-9 rounded-full bg-white text-black font-black text-lg shadow-xl active:scale-90 flex items-center justify-center">+</button>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>

        {/* SECTION DROITE / BAS : PANNEAU BLANC */}
        <div className="w-full md:w-[350px] lg:w-[400px] bg-white h-auto md:h-full flex flex-col shadow-[-10px_0_30px_rgba(0,0,0,0.05)] z-10 border-t md:border-t-0 md:border-l border-slate-200">
            <div className="p-4 grid grid-cols-3 gap-3">
                {sizes.map((s) => (
                    <button 
                        key={s.name} 
                        onClick={() => setSelectedSize(s)} 
                        className={cn(
                            "flex flex-col items-center justify-center h-20 md:h-24 rounded-xl border-4 transition-all",
                            selectedSize?.name === s.name 
                                ? "border-[#3B82F6] bg-white scale-[1.02] shadow-md" 
                                : "border-slate-100 bg-slate-50 hover:bg-slate-100"
                        )}
                    >
                        <span className="text-[15px] font-[900] text-slate-800 uppercase">{s.name}</span>
                        <span className="text-[10px] md:text-xs font-black text-slate-400 uppercase tracking-tighter mt-1">{s.price.toFixed(3)}</span>
                    </button>
                ))}
            </div>

            <div className="px-6 py-2 md:py-4 flex md:block justify-end">
                <h2 className="text-2xl md:text-4xl font-black uppercase italic tracking-tighter text-black">
                   TOTAL: {total.toFixed(3)} TND
                </h2>
            </div>

            <div className="flex items-center h-24 md:h-32 mt-2 md:mt-4 px-4">
                <button 
                    className="w-24 md:w-32 h-full flex items-center justify-center text-4xl md:text-6xl font-black bg-slate-100 rounded-l-2xl hover:bg-slate-200 text-black transition-colors"
                    onClick={() => setQuantity(q => Math.max(1, q - 1))}
                >
                    -
                </button>
                <div className="flex-1 h-full flex items-center justify-center text-6xl md:text-8xl font-black bg-white border-y border-slate-100 text-black select-none">
                    {quantity}
                </div>
                <button 
                    className="w-24 md:w-32 h-full bg-[#2563EB] text-white flex items-center justify-center text-4xl md:text-6xl font-black rounded-r-2xl hover:bg-[#1D4ED8] transition-colors shadow-lg"
                    onClick={() => setQuantity(q => q + 1)}
                >
                    +
                </button>
            </div>

            <div className="grid grid-cols-2 h-24 md:h-32 mt-6 border-y border-slate-100">
                <button 
                    className="bg-[#FFF1F2] text-[#E11D48] text-[15px] font-[900] uppercase hover:bg-[#FFE4E6] transition-colors" 
                    onClick={() => selectProduct(null)}
                >
                    ANNULER
                </button>
                <button 
                    className="bg-[#F59E0B] text-black text-[15px] font-[900] uppercase hover:bg-[#D97706] transition-colors" 
                    onClick={() => {
                        addCustomizedToOrder({ 
                            ...selectedProduct, 
                            quantity, 
                            size: selectedSize || undefined, 
                            supplements: selectedSupplements,
                            notes: selectedNotes,
                            specialNotes
                        });
                        selectProduct(null);
                    }}
                >
                    AJOUTER
                </button>
            </div>

            <div className="mt-auto p-4 bg-slate-50 min-h-[160px] md:min-h-0">
                <div 
                    onClick={() => openKeyboard({
                        initialValue: specialNotes,
                        label: "NOTE SPÉCIALE...",
                        onFinalValue: setSpecialNotes,
                        as: 'textarea'
                    })}
                    className="w-full h-24 md:h-32 bg-white border-2 border-slate-200 rounded-2xl p-4 cursor-text overflow-hidden hover:border-slate-300 transition-colors shadow-inner"
                >
                    <p className={cn("text-[15px] font-[900] uppercase italic break-words leading-none tracking-tighter", !specialNotes ? "text-slate-300" : "text-slate-800")}>
                        {specialNotes || "NOTE SPÉCIALE..."}
                    </p>
                </div>
            </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}