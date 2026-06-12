'use client';

import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { usePos } from "@/hooks/usePos";
import type { SavedOrder } from "@/lib/types";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from '@/components/ui/badge';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Trash2, Printer, Truck, UserCheck, BarChart3 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function HistoryTab() {
  const { orderHistory, clearOrderHistory, internalDrivers } = usePos();
  const [filter, setFilter] = useState<'today' | 'all'>('today');
  const [driverFilter, setDriverFilter] = useState<string>('all');

  const { stats, filteredOrders, driverStats } = React.useMemo(() => {
    const now = new Date();
    const todayStr = now.toDateString();

    // 1. Filtrage par période
    const ordersInPeriod = orderHistory.filter(order => 
        filter === 'all' || new Date(order.date).toDateString() === todayStr
    );

    // 2. Filtrage par livreur pour la liste principale
    const filtered = ordersInPeriod.filter(order => {
        if (driverFilter === 'all') return true;
        if (driverFilter === 'external_only') return order.isExternalDriver;
        if (driverFilter === 'unassigned_only') return order.orderType === 'delivery' && !order.isExternalDriver && !order.driverId;
        return order.driverId === driverFilter;
    });

    // 3. Statistiques globales
    const calculatedStats = filtered.reduce((acc, order) => {
        const total = Number(order.total) || 0;
        const tax = Number(order.taxAmount) || 0;
        acc.total += total;
        acc.taxTotal += tax;
        acc.count += 1;
        const method = order.paymentMethod || 'Espèces';
        acc.byMethod[method] = (acc.byMethod[method] || 0) + total;
        return acc;
    }, { total: 0, taxTotal: 0, count: 0, byMethod: {} as Record<string, number> });

    // 4. Statistiques par livreur
    const statsLivreurs: Record<string, { name: string, count: number, total: number, type: string }> = {};
    
    ordersInPeriod.forEach(order => {
        if (order.orderType === 'delivery') {
            const isExt = !!order.isExternalDriver;
            const key = isExt ? `ext_${order.clientName}` : (order.driverId || 'unassigned');
            const name = isExt ? (order.clientName || 'Livreur Externe') : (order.driverName || 'Non assigné');
            
            if (!statsLivreurs[key]) {
                statsLivreurs[key] = { 
                    name, 
                    count: 0, 
                    total: 0, 
                    type: isExt ? 'Externe' : (order.driverId ? 'Interne' : 'Système') 
                };
            }
            statsLivreurs[key].count += 1;
            statsLivreurs[key].total += Number(order.total) || 0;
        }
    });

    return { 
        stats: calculatedStats, 
        filteredOrders: filtered, 
        driverStats: Object.values(statsLivreurs).sort((a, b) => b.total - a.total) 
    };
  }, [orderHistory, filter, driverFilter]);


  return (
    <div className="p-6 space-y-6 h-full flex flex-col">
       <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <Card className="bg-blue-600 text-white rounded-2xl shadow-lg border-0">
                <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-bold uppercase text-blue-100">Chiffre d'affaires</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-4xl font-black tracking-tighter text-white">{stats.total.toFixed(3)} TND</p>
                    <p className="text-xs font-bold opacity-70 mt-1 uppercase">
                        {stats.count} {stats.count > 1 ? 'Commandes' : 'Commande'}
                    </p>
                </CardContent>
            </Card>

            <Card className="rounded-2xl shadow-sm border-blue-100 bg-blue-50/20">
                <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-bold uppercase text-blue-800">Détails Taxes & Paiements</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                    <div className="flex justify-between items-center text-sm border-b border-blue-100 pb-1">
                        <span className="font-bold text-blue-600 uppercase">TVA COLLECTÉE</span>
                        <span className="font-mono font-black text-blue-900">{stats.taxTotal.toFixed(3)}</span>
                    </div>
                     {Object.keys(stats.byMethod).length > 0 ? Object.entries(stats.byMethod).map(([method, amount]) => (
                        <div key={method} className="flex justify-between items-center text-sm border-b border-blue-50 pb-1">
                            <span className="font-bold text-slate-500 uppercase">{method}</span>
                            <span className="font-mono font-black text-blue-700">{Number(amount).toFixed(3)}</span>
                        </div>
                    )) : <p className="text-muted-foreground text-sm italic">Aucune donnée</p>}
                </CardContent>
            </Card>

            <Card className="rounded-2xl shadow-sm border-amber-100 bg-amber-50/30">
                <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-bold uppercase text-amber-700 flex items-center gap-2">
                        <Truck size={16} /> Performance Livreurs
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-1 max-h-[100px] overflow-y-auto scrollbar-hide">
                    {driverStats.length > 0 ? driverStats.map((ds, idx) => (
                        <div key={idx} className="flex justify-between items-center text-[10px] border-b border-amber-100 pb-0.5">
                            <span className="font-black uppercase text-amber-900 truncate max-w-[100px]">{ds.name}</span>
                            <span className="font-mono font-bold text-amber-700">{ds.count} liv. | {ds.total.toFixed(3)}</span>
                        </div>
                    )) : <p className="text-muted-foreground text-[10px] italic">Aucune livraison</p>}
                </CardContent>
            </Card>

            <div className="space-y-3 flex flex-col">
                 <AlertDialog>
                    <AlertDialogTrigger asChild>
                        <Button className="flex-1 bg-red-50 text-red-600 hover:bg-red-100 border border-red-100 shadow-sm font-bold text-sm uppercase gap-2">
                            <Trash2 className="h-4 w-4" /> Vider l'historique
                        </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                        <AlertDialogTitle>Vider tout l'historique ?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Cette action supprimera définitivement toutes les commandes enregistrées.
                        </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                        <AlertDialogCancel>Annuler</AlertDialogCancel>
                        <AlertDialogAction onClick={clearOrderHistory} className="bg-destructive hover:bg-destructive/90">
                            Supprimer
                        </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
                <Button className="flex-1 bg-slate-800 text-white hover:bg-slate-700 shadow-sm font-bold text-sm uppercase gap-2" onClick={() => window.print()}>
                    <Printer className="h-4 w-4" /> Imprimer Rapport
                </Button>
            </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 flex-1 min-h-0">
          <div className="xl:col-span-2 bg-white rounded-2xl shadow-sm border flex flex-col min-h-0">
              <div className="flex flex-col sm:flex-row justify-between items-center p-4 border-b gap-4">
                <h3 className="font-black text-blue-700 uppercase tracking-tight flex items-center gap-2">
                    <BarChart3 size={18} /> Liste des Commandes
                </h3>
                <div className="flex items-center gap-2">
                    <Select value={driverFilter} onValueChange={setDriverFilter}>
                        <SelectTrigger className="w-[240px] h-9 text-[10px] font-black uppercase bg-yellow-50 border-yellow-200">
                            <SelectValue placeholder="Filtrer par Livreur" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectGroup>
                                <SelectLabel>Général</SelectLabel>
                                <SelectItem value="all">TOUTES LES COMMANDES</SelectItem>
                                <SelectItem value="external_only">LIVREURS EXTERNES (WEB)</SelectItem>
                                <SelectItem value="unassigned_only">LIVRAISONS NON ASSIGNÉES</SelectItem>
                            </SelectGroup>
                            {internalDrivers.length > 0 && (
                                <SelectGroup>
                                    <SelectLabel>Livreurs Internes</SelectLabel>
                                    {internalDrivers.map(d => (
                                        <SelectItem key={d.id} value={d.id}>LIVREUR : {d.name.toUpperCase()}</SelectItem>
                                    ))}
                                </SelectGroup>
                            )}
                        </SelectContent>
                    </Select>

                    <div className="flex bg-slate-100 p-1 rounded-xl shadow-inner border border-slate-200">
                        <Button 
                            size="sm" 
                            variant={filter === 'today' ? 'default' : 'ghost'} 
                            className={cn(
                                "rounded-lg font-black uppercase text-[10px] tracking-widest transition-all px-4", 
                                filter === 'today' ? "bg-blue-600 !text-white hover:bg-blue-700 shadow-md" : "text-slate-500"
                            )} 
                            onClick={() => setFilter('today')}
                        >
                            Aujourd'hui
                        </Button>
                        <Button 
                            size="sm" 
                            variant={filter === 'all' ? 'default' : 'ghost'} 
                            className={cn(
                                "rounded-lg font-black uppercase text-[10px] tracking-widest ml-1 transition-all px-4",
                                filter === 'all' ? "bg-blue-600 !text-white shadow-md hover:bg-blue-700" : "text-slate-500"
                            )} 
                            onClick={() => setFilter('all')}
                        >
                            Tout
                        </Button>
                    </div>
                </div>
              </div>
              <div className="flex-1 overflow-hidden">
                <ScrollArea className="h-full">
                  <Table>
                    <TableHeader className="bg-slate-50 sticky top-0 z-10 shadow-sm">
                        <TableRow>
                            <TableHead className="font-black uppercase text-blue-700 text-[11px] border-r">Réf</TableHead>
                            <TableHead className="font-black uppercase text-blue-700 text-[11px] border-r">Heure</TableHead>
                            <TableHead className="font-black uppercase text-blue-700 text-[11px] border-r">Service</TableHead>
                            <TableHead className="font-black uppercase text-blue-700 text-[11px] border-r">Client</TableHead>
                            <TableHead className="font-black uppercase text-blue-700 text-[11px] border-r">Livreur</TableHead>
                            <TableHead className="text-right font-black uppercase text-blue-700 text-[11px] border-r">TVA</TableHead>
                            <TableHead className="text-right font-black uppercase text-blue-700 text-[11px]">Montant</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {filteredOrders.length > 0 ? (
                            filteredOrders.map(order => (
                                <TableRow key={order.id} className="group hover:bg-blue-50/30 transition-colors">
                                    <TableCell className="font-bold text-xs">#{order.orderNumber}</TableCell>
                                    <TableCell className="text-[11px]">{new Date(order.date).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</TableCell>
                                    <TableCell>
                                        <Badge variant={order.orderType === 'table' ? 'default' : order.orderType === 'takeaway' ? 'secondary' : 'destructive'} className="capitalize font-black text-[9px] tracking-tighter">
                                            {order.orderType === 'delivery' ? 'Livraison' : order.orderType}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="font-semibold text-slate-700 text-[11px] truncate max-w-[120px]">{order.clientName || 'N/A'}</TableCell>
                                    <TableCell className="text-[11px]">
                                        {order.orderType === 'delivery' ? (
                                            <div className={cn("flex items-center gap-1 font-bold", order.driverName ? "text-amber-700" : "text-slate-400 italic")}>
                                                <Truck size={10} />
                                                {order.driverName || 'Non assigné'}
                                            </div>
                                        ) : '-'}
                                    </TableCell>
                                    <TableCell className="text-right font-mono font-bold text-slate-500 text-[12px] border-r">{(order.taxAmount || 0).toFixed(3)}</TableCell>
                                    <TableCell className="text-right font-mono font-black text-blue-700 text-[13px]">{order.total.toFixed(3)}</TableCell>
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={7} className="h-24 text-center text-muted-foreground font-bold uppercase text-xs">
                                    Aucune commande.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border flex flex-col min-h-0">
              <div className="p-4 border-b flex items-center gap-2">
                  <UserCheck className="text-blue-700" size={18} />
                  <h3 className="font-black text-blue-700 uppercase tracking-tight">Rapport par Livreur</h3>
              </div>
              <div className="flex-1 overflow-hidden">
                  <ScrollArea className="h-full">
                      <Table>
                          <TableHeader className="bg-slate-50 sticky top-0 z-10">
                              <TableRow>
                                  <TableHead className="font-black uppercase text-[10px] text-slate-500">Nom</TableHead>
                                  <TableHead className="text-center font-black uppercase text-[10px] text-slate-500">Liv.</TableHead>
                                  <TableHead className="text-right font-black uppercase text-[10px] text-slate-500">Recette</TableHead>
                              </TableRow>
                          </TableHeader>
                          <TableBody>
                              {driverStats.length > 0 ? (
                                  driverStats.map((ds, idx) => (
                                      <TableRow key={idx} className={cn("hover:bg-slate-50/50", ds.type === 'Externe' ? "bg-amber-50/20" : "")}>
                                          <TableCell className="py-2">
                                              <p className="font-bold text-[11px] uppercase leading-tight">{ds.name}</p>
                                              <p className="text-[9px] text-muted-foreground uppercase">{ds.type}</p>
                                          </TableCell>
                                          <TableCell className="text-center font-bold text-xs">{ds.count}</TableCell>
                                          <TableCell className="text-right font-mono font-black text-blue-700 text-xs">
                                              {ds.total.toFixed(3)}
                                          </TableCell>
                                      </TableRow>
                                  ))
                              ) : (
                                  <TableRow>
                                      <TableCell colSpan={3} className="h-24 text-center text-muted-foreground font-bold uppercase text-[10px] italic">
                                          Aucune activité.
                                      </TableCell>
                                  </TableRow>
                              )}
                          </TableBody>
                      </Table>
                  </ScrollArea>
              </div>
          </div>
      </div>
    </div>
  );
}