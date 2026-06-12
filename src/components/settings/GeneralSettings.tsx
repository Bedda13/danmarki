
'use client';

import React from 'react';
import { usePos } from '@/hooks/usePos';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Printer, Truck, EyeOff, Database, Tag, FileJson, Copy } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { PrintType } from '@/lib/types';
import { useKeyboard } from '@/contexts/KeyboardContext';
import { useToast } from "@/hooks/use-toast";
import { Button } from '@/components/ui/button';

const GeneralSettings = () => {
    const { settings, updateSettings, resetToDefaults, exportDataAsCode } = usePos();
    const { toast } = useToast();

    const handleExport = () => {
        try {
            const code = exportDataAsCode();
            navigator.clipboard.writeText(code);
            toast({ 
                title: "CODE COPIÉ", 
                description: "Le code a été copié. Collez-le dans src/lib/data.ts pour synchroniser." 
            });
        } catch (err) {
            toast({ 
                title: "ERREUR", 
                description: "Impossible de copier le code.",
                variant: "destructive"
            });
        }
    };
    const { openKeyboard } = useKeyboard();
    const { 
        automaticPrinting = true, 
        enableDelivery = true, 
        hideOutOfStock = false,
        activePrinters = [],
        enableTax = false,
        taxRate = 0
    } = settings;

    const handleToggle = (key: keyof typeof settings) => {
        updateSettings({ ...settings, [key]: !settings[key] });
    };

    const togglePrinter = (printerName: string) => {
        const exists = activePrinters.includes(printerName);
        const newActivePrinters = exists
            ? activePrinters.filter(p => p !== printerName)
            : [...activePrinters, printerName];
        updateSettings({ ...settings, activePrinters: newActivePrinters });
    };

    const allPrinters: PrintType[] = ['client', 'cuisine1', 'cuisine2', 'bar'];

    return (
        <div className="p-6 space-y-8 max-w-4xl mx-auto">
            <h3 className="text-xl font-bold text-slate-800 uppercase tracking-wide">Paramètres de Fonctionnement</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center justify-between p-4 bg-white border border-slate-200 rounded-xl shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-blue-50 text-blue-600 rounded-lg"><Printer size={20} /></div>
                        <div>
                            <Label htmlFor="auto-print" className="font-bold text-slate-800 uppercase text-sm">Impression Auto</Label>
                            <p className="text-[10px] text-muted-foreground uppercase">(Cuisine 1 & 2 uniquement)</p>
                        </div>
                    </div>
                    <Switch id="auto-print" checked={automaticPrinting} onCheckedChange={() => handleToggle('automaticPrinting')} />
                </div>
                <div className="flex items-center justify-between p-4 bg-white border border-slate-200 rounded-xl shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-amber-50 text-amber-600 rounded-lg"><Truck size={20} /></div>
                        <Label htmlFor="enable-delivery" className="font-bold text-slate-800 uppercase text-sm">Activer Livraison</Label>
                    </div>
                    <Switch id="enable-delivery" checked={enableDelivery} onCheckedChange={() => handleToggle('enableDelivery')} />
                </div>
                <div className="flex items-center justify-between p-4 bg-white border border-slate-200 rounded-xl shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-red-50 text-red-600 rounded-lg"><EyeOff size={20} /></div>
                        <Label htmlFor="hide-stock" className="font-bold text-slate-800 uppercase text-sm">Cacher les produits épuisés</Label>
                    </div>
                    <Switch id="hide-stock" checked={hideOutOfStock} onCheckedChange={() => handleToggle('hideOutOfStock')} />
                </div>
                <div className="flex items-center justify-between p-4 bg-white border border-slate-200 rounded-xl shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-purple-50 text-purple-600 rounded-lg"><Tag size={20} /></div>
                        <div>
                            <Label htmlFor="enable-tax" className="font-bold text-slate-800 uppercase text-sm">Fiscalité (TVA)</Label>
                            <p className="text-[10px] text-muted-foreground uppercase">Taux: {taxRate}%</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                         <Button 
                            variant="outline" 
                            size="sm" 
                            className="h-7 text-[9px] font-black uppercase border-purple-200 text-purple-700"
                            onClick={() => openKeyboard({
                                initialValue: String(taxRate),
                                label: 'Taux TVA (%)',
                                onFinalValue: (val) => updateSettings({ ...settings, taxRate: parseFloat(val) || 0 })
                            })}
                        >
                            MODIFIER %
                        </Button>
                        <Switch id="enable-tax" checked={enableTax} onCheckedChange={(val) => updateSettings({ ...settings, enableTax: val })} />
                    </div>
                </div>
            </div>

             <div>
                <h4 className="font-bold text-slate-700 mb-4 flex items-center gap-2 uppercase text-sm">
                    <Printer size={18} className="text-slate-400" />
                    Destinations d'Impression Actives
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {allPrinters.map(printerName => {
                        const isActive = activePrinters.includes(printerName);
                        return (
                            <div key={printerName} className={cn("flex items-center justify-between p-3 rounded-xl border font-bold transition-all", isActive ? 'bg-blue-50 border-blue-500 text-blue-700' : 'bg-white border-slate-200 text-slate-500')}>
                                <Label htmlFor={`printer-${printerName}`} className="uppercase text-xs font-bold cursor-pointer">{printerName}</Label>
                                <Switch id={`printer-${printerName}`} checked={isActive} onCheckedChange={() => togglePrinter(printerName)} />
                            </div>
                        );
                    })}
                </div>
            </div>

            <div className="pt-6 border-t border-red-100">
                <h4 className="font-bold text-red-600 mb-4 flex items-center gap-2 uppercase text-sm">
                    <Database size={18} />
                    Gestion des données
                </h4>
                <div className="p-4 bg-red-50 border border-red-200 rounded-xl">
                    <p className="text-sm text-red-800 mb-4 font-medium">
                        Cette action mettra à jour votre menu avec les prix définis dans le code source. 
                        Indispensable pour synchroniser le POS et l'App Client.
                    </p>
                    <Button 
                        variant="destructive" 
                        onClick={() => {
                            if(confirm("Voulez-vous réinitialiser les données avec le menu par défaut ?")) {
                                resetToDefaults();
                            }
                        }}
                        className="font-bold uppercase"
                    >
                        Réinitialiser les données
                    </Button>
                </div>
            </div>

            <div className="pt-6 border-t border-blue-100">
                <h4 className="font-bold text-blue-600 mb-4 flex items-center gap-2 uppercase text-sm">
                    <FileJson size={18} />
                    Synchronisation vers le Code
                </h4>
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl">
                    <p className="text-sm text-blue-800 mb-4 font-medium">
                        Utilisez cet outil pour exporter vos modifications vers le fichier <code className="bg-blue-100 px-1 rounded">data.ts</code> de votre projet.
                        Cela rendra vos changements permanents même après une réinstallation.
                    </p>
                    <div className="flex gap-3">
                        <Button 
                            variant="outline" 
                            className="bg-white border-blue-300 text-blue-700 hover:bg-blue-100 font-bold uppercase flex gap-2"
                            onClick={handleExport}
                        >
                            <Copy size={16} />
                            Copier le code data.ts
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default GeneralSettings;
