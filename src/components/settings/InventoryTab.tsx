'use client';

import React, { useState } from 'react';
import { usePos } from '@/hooks/usePos';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

const InventoryTab = () => {
    const { orderHistory } = usePos();
    const [filter, setFilter] = useState<'today' | 'week' | 'month' | 'all'>('today');

    const inventoryStats = React.useMemo(() => {
        const now = new Date();
        const todayStr = now.toDateString();
        const startOfWeek = new Date(now);
        startOfWeek.setDate(now.getDate() - now.getDay() + (now.getDay() === 0 ? -6 : 1));
        startOfWeek.setHours(0, 0, 0, 0);

        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();

        const filteredOrders = orderHistory.filter(order => {
            const orderDate = new Date(order.date);
            switch (filter) {
                case 'today': return orderDate.toDateString() === todayStr;
                case 'week': return orderDate >= startOfWeek;
                case 'month': return orderDate.getMonth() === currentMonth && orderDate.getFullYear() === currentYear;
                case 'all': return true;
                default: return true;
            }
        });

        const stats: Record<string, { name: string, quantity: number, total: number, categoryName: string }> = {};

        filteredOrders.forEach(order => {
            order.items.forEach(item => {
                const pKey = item.id + (item.size ? `-${item.size.name}`: '');
                if (!stats[pKey]) {
                    const name = item.size ? `${item.name} (${item.size.name})` : item.name;
                    stats[pKey] = { name, quantity: 0, total: 0, categoryName: item.categoryName };
                }
                stats[pKey].quantity += item.quantity;
                stats[pKey].total += (item.size?.price ?? item.price) * item.quantity;

                item.supplements.forEach(sup => {
                    const sKey = `sup_${sup.supplement.id}`;
                    if (!stats[sKey]) {
                        stats[sKey] = { name: sup.supplement.name, quantity: 0, total: 0, categoryName: 'Supplément' };
                    }
                    stats[sKey].quantity += (sup.quantity * item.quantity);
                    stats[sKey].total += (sup.supplement.price * sup.quantity * item.quantity);
                });
            });
        });

        return Object.values(stats).sort((a, b) => b.quantity - a.quantity);
    }, [orderHistory, filter]);
    
    const totalRevenue = inventoryStats.reduce((sum, p) => sum + p.total, 0);

    const FilterButton = ({ value, label }: { value: typeof filter, label: string }) => (
        <Button
            variant={filter === value ? 'default' : 'ghost'}
            onClick={() => setFilter(value)}
            className={cn(
                "rounded-lg text-[10px] font-black uppercase tracking-widest transition-all px-4",
                filter === value ? "bg-blue-600 !text-white hover:bg-blue-700 shadow-md" : "text-slate-500 hover:bg-slate-200"
            )}
        >
            {label}
        </Button>
    );

    return (
         <div className="p-6 space-y-6 h-full flex flex-col">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 shrink-0">
                <div className="flex bg-slate-100 p-1 rounded-xl shadow-inner border border-slate-200">
                    <FilterButton value="today" label="Aujourd'hui" />
                    <FilterButton value="week" label="Semaine" />
                    <FilterButton value="month" label="Mois" />
                    <FilterButton value="all" label="Tout" />
                </div>
                <Card className="w-full sm:w-auto bg-blue-600 text-white rounded-2xl shadow-xl border-0">
                    <CardHeader className="pb-1 pt-3">
                        <CardTitle className="text-[10px] font-black uppercase text-blue-100 tracking-widest">Ventes Totales Période</CardTitle>
                    </CardHeader>
                    <CardContent className="pb-3">
                        <div className="text-3xl font-black tracking-tighter text-white">{totalRevenue.toFixed(3)} TND</div>
                    </CardContent>
                </Card>
            </div>
            
            <div className="flex-1 bg-white border rounded-2xl shadow-sm overflow-hidden flex flex-col">
                <ScrollArea className="flex-1">
                    <Table>
                        <TableHeader className="sticky top-0 bg-slate-50 z-10">
                            <TableRow className="hover:bg-transparent">
                                <TableHead className="font-black uppercase text-blue-700 text-[11px] border-r">Produit / Article</TableHead>
                                <TableHead className="font-black uppercase text-blue-700 text-[11px] border-r">Catégorie</TableHead>
                                <TableHead className="text-right font-black uppercase text-blue-700 text-[11px] border-r">Qté</TableHead>
                                <TableHead className="text-right font-black uppercase text-blue-700 text-[11px]">Ventes (TND)</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {inventoryStats.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={4} className="h-24 text-center text-muted-foreground font-black uppercase text-xs italic">
                                        Aucune donnée disponible pour cette sélection.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                inventoryStats.map((p, idx) => (
                                    <TableRow key={idx} className="hover:bg-blue-50/20 transition-colors">
                                        <TableCell className="font-black text-slate-800 uppercase tracking-tight">{p.name}</TableCell>
                                        <TableCell>
                                            <span className="text-[10px] font-black bg-blue-50 text-blue-700 px-2 py-0.5 rounded-md uppercase border border-blue-100">
                                                {p.categoryName}
                                            </span>
                                        </TableCell>
                                        <TableCell className="text-right font-black text-slate-700 text-lg">{p.quantity}</TableCell>
                                        <TableCell className="text-right font-mono font-black text-blue-700 text-lg">{p.total.toFixed(3)}</TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </ScrollArea>
            </div>
        </div>
    );
};

export default InventoryTab;