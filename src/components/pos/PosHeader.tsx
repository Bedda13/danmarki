'use client';

import { usePos } from "@/hooks/usePos";
import { cn } from "@/lib/utils";
import React, { memo, useMemo } from "react";
import Link from 'next/link';
import { PrintPreviewModal } from "./PrintPreviewModal";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { PrintType } from "@/lib/types";
import { AtTableIcon, TakeawayIcon, DeliveryIcon } from "./CustomIcons";
import { useKeyboard } from "@/contexts/KeyboardContext";
import { User, Settings, CreditCard, Trash2, Printer, Phone, Globe } from 'lucide-react';
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const ROYAL_BLUE = "#0022ff";

type SearchField = 'clientName' | 'phone' | 'address' | 'tableNumber';

const ORDER_TYPES = [
    { id: 'table', icon: AtTableIcon, label: 'À TABLE' },
    { id: 'takeaway', icon: TakeawayIcon, label: 'EMPORTER' },
    { id: 'delivery', icon: DeliveryIcon, label: 'LIVRAISON' },
];

export const PosHeader = memo(() => {
    const { orderType, setOrderType, clearOrder, finalizePayment, orderInfo, setOrderInfo, webOrders, loadWebOrder, rejectWebOrder } = usePos();
    const { openKeyboard } = useKeyboard();

    const [previewType, setPreviewType] = React.useState<PrintType | null>(null);

    // SÉCURITÉ : webOrders peut être undefined initialement, ce qui cause le crash tauri.localhost
    const pendingWebOrders = useMemo(() => {
        if (!webOrders || !Array.isArray(webOrders)) return [];
        return webOrders.filter(o => o.status === 'pending');
    }, [webOrders]);

    const handleFieldClick = (field: SearchField, label: string, as: 'input' | 'textarea' = 'input') => {
        openKeyboard({
            initialValue: orderInfo[field] || '',
            label: label,
            as: as,
            onFinalValue: (value) => {
                const val = (field === 'clientName' || field === 'phone') ? value.slice(0, 15) : value;
                setOrderInfo((prev: any) => ({ ...prev, [field]: val }));
            }
        });
    };

    return (
    <>
        <header className="flex items-center justify-between bg-primary text-white border-b shadow-sm h-28 pt-[2px]">
            <div className="flex items-center gap-0 flex-shrink-0 h-full p-0">
                {ORDER_TYPES.map(type => (
                    <div
                        key={type.id}
                        className={cn(
                            "h-full w-28 cursor-pointer transition-colors flex items-center justify-center relative overflow-hidden border-r border-blue-600",
                            orderType === type.id ? "bg-accent shadow-inner" : "hover:bg-primary/80"
                        )}
                        onClick={() => setOrderType(type.id as 'table' | 'takeaway' | 'delivery')}
                    >
                        <type.icon className="w-full h-full object-contain" />
                    </div>
                ))}
            </div>
            
            <div className="flex items-center justify-start gap-0 p-0">
                {orderType === 'table' && (
                     <div className="flex items-start gap-0">
                        <div className="flex flex-col items-center bg-white rounded-lg h-24 w-12 shadow-md overflow-hidden cursor-pointer p-0" onClick={() => handleFieldClick('tableNumber', 'Table')}>
                            <div className="flex items-center justify-center w-full pt-1">
                                <AtTableIcon className="h-8 w-8" />
                            </div>
                            <div className="mt-auto pb-1 w-full text-center">
                                <span className="text-black font-black text-lg leading-none">{orderInfo.tableNumber || ''}</span>
                            </div>
                        </div>

                        <div className="flex flex-col gap-0">
                            <div className="flex items-center bg-white rounded-lg h-12 w-fit shadow-md overflow-hidden cursor-pointer p-0" onClick={() => handleFieldClick('clientName', 'Nom')}>
                                <div className="flex items-center justify-center shrink-0 p-0 ml-1"><User size={16} className="text-pink-500 h-4 w-4" /></div>
                                <Input readOnly value={orderInfo.clientName} className="h-full w-[80px] text-[16px] text-black border-0 bg-transparent !p-0 !px-1 focus-visible:ring-0 font-black uppercase text-left tracking-tighter" placeholder="NOM" />
                            </div>
                            <div className="flex items-center bg-white rounded-lg h-12 w-fit shadow-md overflow-hidden cursor-pointer p-0" onClick={() => handleFieldClick('phone', 'Tel')}>
                                <div className="flex items-center justify-center shrink-0 p-0 ml-1"><Phone size={14} className="text-red-500 h-4 w-4" /></div>
                                <Input readOnly type="tel" value={orderInfo.phone} className="h-full w-[80px] text-[16px] text-black border-0 bg-transparent !p-0 !px-1 focus-visible:ring-0 font-black text-left tracking-tighter" placeholder="TEL" />
                            </div>
                        </div>
                    </div>
                )}

                {orderType === 'takeaway' && (
                     <div className="flex items-start gap-0">
                        <div className="flex items-center justify-center bg-white rounded-lg h-24 w-12 shadow-md overflow-hidden p-0"><TakeawayIcon className="h-8 w-8" /></div>
                        <div className="flex flex-col gap-0">
                            <div className="flex items-center bg-white rounded-lg h-12 w-fit shadow-md overflow-hidden cursor-pointer p-0" onClick={() => handleFieldClick('clientName', 'Nom')}>
                                <div className="flex items-center justify-center shrink-0 p-0 ml-1"><User size={16} className="text-pink-500 h-4 w-4" /></div>
                                <Input readOnly value={orderInfo.clientName} className="h-full w-[80px] text-[16px] text-black border-0 bg-transparent !p-0 !px-1 focus-visible:ring-0 font-black uppercase text-left tracking-tighter" placeholder="NOM" />
                            </div>
                            <div className="flex items-center bg-white rounded-lg h-12 w-fit shadow-md overflow-hidden cursor-pointer p-0" onClick={() => handleFieldClick('phone', 'Tel')}>
                                <div className="flex items-center justify-center shrink-0 p-0 ml-1"><Phone size={14} className="text-red-500 h-4 w-4" /></div>
                                <Input readOnly type="tel" value={orderInfo.phone} className="h-full w-[80px] text-[16px] text-black border-0 bg-transparent !p-0 !px-1 focus-visible:ring-0 font-black text-left tracking-tighter" placeholder="TEL" />
                            </div>
                        </div>
                    </div>
                )}

                {orderType === 'delivery' && (
                    <div className="flex gap-0 w-fit items-start">
                        <div className="flex flex-col gap-0 flex-shrink-0">
                            <div className="flex items-center bg-white rounded-lg h-12 w-fit shadow-md overflow-hidden cursor-pointer p-0" onClick={() => handleFieldClick('clientName', 'Nom')}>
                                <div className="flex items-center justify-center shrink-0 p-0 ml-1"><User size={16} className="text-pink-500 h-4 w-4" /></div>
                                <Input readOnly value={orderInfo.clientName} className="h-full w-[80px] text-[16px] text-black border-0 bg-transparent !p-0 !px-1 focus-visible:ring-0 font-black uppercase text-left tracking-tighter" placeholder="NOM" />
                            </div>
                            <div className="flex items-center bg-white rounded-lg h-12 w-fit shadow-md overflow-hidden cursor-pointer p-0" onClick={() => handleFieldClick('phone', 'Tel')}>
                                <div className="flex items-center justify-center shrink-0 p-0 ml-1"><Phone size={14} className="text-red-500 h-4 w-4" /></div>
                                <Input readOnly type="tel" value={orderInfo.phone} className="h-full w-[80px] text-[16px] text-black border-0 bg-transparent !p-0 !px-1 focus-visible:ring-0 font-black text-left tracking-tighter" placeholder="TEL" />
                            </div>
                        </div>
                        <div className="w-fit">
                            <div className="flex items-center bg-white rounded-lg h-24 w-full shadow-md overflow-hidden cursor-pointer p-0" onClick={() => handleFieldClick('address', 'Adresse', 'textarea')}>
                                <div className="flex items-center justify-center h-full w-8 shrink-0 p-0"><DeliveryIcon className="h-6 w-6 object-contain" style={{ color: ROYAL_BLUE }} /></div>
                                <Textarea readOnly value={orderInfo.address} className="h-full w-48 text-lg text-black border-0 bg-transparent !p-0 !px-1 focus-visible:ring-0 font-black resize-none text-left tracking-tighter leading-tight" placeholder="ADRESSE" />
                            </div>
                        </div>
                    </div>
                )}
            </div>

            <div className="flex-1" />
            
            <div className="flex items-stretch gap-0 flex-shrink-0">
                <div onClick={finalizePayment} className="h-full w-24 transition-colors rounded-lg flex flex-col items-center justify-center cursor-pointer hover:bg-primary/80">
                    <div className="relative w-full h-1/2 mt-2" style={{ color: ROYAL_BLUE }}><CreditCard className="w-full h-full" /><div className="absolute inset-0 flex items-end justify-center pb-6"><span className="text-[15px] font-[900]" style={{ color: ROYAL_BLUE }}>PAYER</span></div></div>
                    <span className="text-[15px] font-[900] mt-0" style={{ color: ROYAL_BLUE }}>PAYER</span>
                </div>
                <Link href="/settings" className="h-full w-24 transition-colors rounded-lg flex flex-col items-center justify-center cursor-pointer hover:bg-primary/80"><Settings className="w-full h-1/2 mt-2" style={{ color: ROYAL_BLUE }} /><span className="text-[15px] font-[900] mt-0" style={{ color: ROYAL_BLUE }}>PARAMETRE</span></Link>
                <Popover>
                    <PopoverTrigger asChild>
                         <div className="h-full w-24 transition-colors rounded-lg flex flex-col items-center justify-center cursor-pointer hover:bg-primary/80 relative">
                            <Globe className="w-full h-1/2 mt-2" style={{ color: ROYAL_BLUE }} />
                            <span className="text-[15px] font-[900] mt-0" style={{ color: ROYAL_BLUE }}>WEB</span>
                            {pendingWebOrders.length > 0 && <Badge variant="destructive" className="absolute top-2 right-2 flex h-6 w-6 items-center justify-center rounded-full p-0 text-sm">{pendingWebOrders.length}</Badge>}
                        </div>
                    </PopoverTrigger>
                    <PopoverContent className="w-[400px] mr-4">
                        <div className="grid gap-4">
                            <h4 className="font-black uppercase leading-none">Commandes en Ligne</h4>
                            {pendingWebOrders.length > 0 ? (
                                <div className="grid gap-2">
                                    {pendingWebOrders.map(order => (
                                        <div key={order.id} className="grid grid-cols-[1fr_auto_auto] items-center gap-2 p-2 rounded-md hover:bg-accent border border-black/5">
                                            <div className="flex flex-col cursor-pointer" onClick={() => loadWebOrder(order.id)}>
                                                <span className="font-black uppercase text-sm">#{order.orderNumber} - {order.clientName}</span>
                                                <span className="text-[10px] text-muted-foreground uppercase font-bold">{new Date(order.date).toLocaleTimeString()} - {order.total.toFixed(3)}</span>
                                            </div>
                                            <div className="font-bold text-right mr-2">{order.total.toFixed(3)}</div>
                                            <Button variant="ghost" size="icon" className="text-red-500" onClick={(e) => { e.stopPropagation(); if(confirm("Refuser cette commande ?")) rejectWebOrder(order.id); }}><Trash2 size={18} /></Button>
                                        </div>
                                    ))}
                                </div>
                            ) : <p className="text-xs text-muted-foreground uppercase font-bold">Aucune commande.</p>}
                        </div>
                    </PopoverContent>
                </Popover>
                <div onClick={clearOrder} className="h-full w-24 transition-colors rounded-lg flex flex-col items-center justify-center text-red-600 cursor-pointer hover:bg-red-500/80">
                    <Trash2 className="w-full h-1/2 mt-2" /><span className="text-[15px] font-[900] mt-0">POUBELLE</span>
                </div>
                <div onClick={() => setPreviewType('client')} className="h-full w-24 transition-colors rounded-lg flex flex-col items-center justify-center cursor-pointer hover:bg-primary/80">
                     <Printer className="w-full h-1/2 mt-2" style={{ color: ROYAL_BLUE }} /><span className="text-[15px] font-[900] mt-0" style={{ color: ROYAL_BLUE }}>CLIENT</span>
                </div>
                 <div onClick={() => setPreviewType('cuisine1')} className="h-full w-24 transition-colors rounded-lg flex flex-col items-center justify-center text-[#22c55e] cursor-pointer hover:bg-primary/80">
                    <Printer className="w-full h-1/2 mt-2" /><span className="text-[15px] font-[900] mt-0">CUISINE 1</span>
                </div>
                 <div onClick={() => setPreviewType('cuisine2')} className="h-full w-24 transition-colors rounded-lg flex flex-col items-center justify-center text-orange-600 cursor-pointer hover:bg-primary/80">
                    <Printer className="w-full h-1/2 mt-2" /><span className="text-[15px] font-[900] mt-0">CUISINE 2</span>
                </div>
                <div onClick={() => setPreviewType('bar')} className="h-full w-24 transition-colors rounded-lg flex flex-col items-center justify-center text-[#22c55e] cursor-pointer hover:bg-primary/80">
                    <Printer className="w-full h-1/2 mt-2" /><span className="text-[15px] font-[900] mt-0">BAR</span>
                </div>
            </div>
        </header>
        {previewType && <PrintPreviewModal isOpen={!!previewType} onClose={() => setPreviewType(null)} type={previewType} />}
    </>
    );
});

PosHeader.displayName = "PosHeader";