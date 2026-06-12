'use client';

import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { usePos } from '@/hooks/usePos';
import { Button } from '@/components/ui/button';
import { useKeyboard } from '@/contexts/KeyboardContext';
import type { RestaurantSettings } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { Save, Store, Truck, Printer as PrinterIcon, Tag, Globe, RefreshCw, Info, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Switch } from '@/components/ui/switch';

const OFFICIAL_PROJECT_URL = 'http://localhost:9002';

const settingsSchema = z.object({
  restaurantName: z.string().min(1, 'Le nom du restaurant est requis.'),
  address: z.string().min(1, "L'adresse est requise."),
  phone: z.string().min(1, 'Le numéro de téléphone est requis.'),
  publicAppUrl: z.string().optional(),
  deliveryFee: z.preprocess(
    (val) => (val === "" || val === undefined || val === null ? undefined : parseFloat(String(val))),
    z.number({ invalid_type_error: "Doit être un nombre." }).optional()
  ),
  taxRate: z.preprocess(
    (val) => (val === "" || val === undefined || val === null ? 0 : parseFloat(String(val))),
    z.number({ invalid_type_error: "Doit être un nombre." }).optional()
  ),
  ticketFooter: z.string().optional(),
  enableTax: z.boolean().optional(),
});

type SettingsFormData = z.infer<typeof settingsSchema>;

const InfoField = ({ label, value, onClick, className }: { label: string, value: string, onClick: () => void, className?: string}) => (
    <div className={cn("relative bg-card", className)}>
        <span className="absolute top-1.5 left-4 text-[10px] font-bold text-muted-foreground uppercase">{label}</span>
        <div 
            onClick={onClick}
            className="w-full pt-6 pb-2 px-4 border-0 font-bold text-card-foreground cursor-pointer h-14 flex items-center hover:bg-slate-50 transition-colors"
        >
            {value || "Cliquer pour modifier..."}
        </div>
    </div>
);

const InfoTextareaField = ({ label, value, onClick, className, placeholder }: { label: string, value: string, onClick: () => void, className?: string, placeholder?: string}) => (
    <div className={cn("relative bg-card", className)}>
        <span className="absolute top-1.5 left-4 text-[10px] font-bold text-muted-foreground uppercase">{label}</span>
        <div 
            onClick={onClick}
            className="w-full pt-6 pb-2 px-4 border-0 font-bold text-card-foreground cursor-pointer min-h-[80px] hover:bg-slate-50 transition-colors"
        >
            <pre className={cn("font-sans whitespace-pre-wrap", !value && "text-muted-foreground italic")}>
                {value || placeholder || "Cliquer pour modifier..."}
            </pre>
        </div>
    </div>
);

const RestaurantInfoManager = () => {
  const { settings, updateSettings } = usePos();
  const { openKeyboard } = useKeyboard();
  const { toast } = useToast();

  const {
    handleSubmit,
    setValue,
    watch,
    formState: { isDirty },
    reset,
  } = useForm<SettingsFormData>({
    resolver: zodResolver(settingsSchema),
    defaultValues: settings,
  });

  useEffect(() => {
    if (settings) {
      reset(settings);
    }
  }, [settings, reset]);

  const formValues = watch();

  const onSubmit = (data: SettingsFormData) => {
    updateSettings(data);
    reset(data); 
    toast({
        title: "Paramètres enregistrés",
        description: "Les informations de votre restaurant ont été mises à jour.",
    });
  };

  const handleRestoreOfficialUrl = () => {
    setValue('publicAppUrl', OFFICIAL_PROJECT_URL, { shouldDirty: true });
    toast({
        title: "URL Restaurée",
        description: `Utilisation de l'adresse officielle Firebase : ${OFFICIAL_PROJECT_URL}`,
    });
  };

  return (
    <div className="flex flex-col h-full relative">
        <form onSubmit={handleSubmit(onSubmit)} className="p-4 flex-1 overflow-y-auto pb-24">
            <div className="space-y-6 max-w-4xl mx-auto">
                <div className="bg-white p-4 rounded-xl border shadow-sm">
                    <h3 className="text-xs font-black uppercase mb-4 flex items-center gap-2 text-blue-600">
                        <Store size={16} />
                        Identité du Restaurant
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-slate-200 border rounded-lg overflow-hidden">
                        <InfoField
                            label="Nom commercial"
                            value={formValues.restaurantName || ''}
                            onClick={() => openKeyboard({
                                initialValue: formValues.restaurantName,
                                label: 'Nom du restaurant',
                                onFinalValue: (val) => setValue('restaurantName', val, { shouldDirty: true }),
                            })}
                        />
                        <InfoField
                            label="Contact Téléphonique"
                            value={formValues.phone || ''}
                            onClick={() => openKeyboard({
                                initialValue: formValues.phone,
                                label: 'Téléphone',
                                onFinalValue: (val) => setValue('phone', val, { shouldDirty: true }),
                            })}
                        />
                        <div className="md:col-span-2">
                            <InfoTextareaField
                                label="Adresse Physique"
                                value={formValues.address || ''}
                                onClick={() => openKeyboard({
                                    initialValue: formValues.address,
                                    label: 'Adresse',
                                    as: 'textarea',
                                    onFinalValue: (val) => setValue('address', val, { shouldDirty: true }),
                                })}
                            />
                        </div>
                    </div>
                </div>

                <div className="bg-white p-4 rounded-xl border shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-xs font-black uppercase flex items-center gap-2 text-green-600">
                            <Globe size={16} />
                            URL Publique de l'App (Essentiel pour QR Codes)
                        </h3>
                        <Button type="button" variant="outline" size="sm" onClick={handleRestoreOfficialUrl} className="h-7 text-[9px] font-black uppercase border-blue-200 text-blue-700">
                            <RefreshCw size={10} className="mr-1" /> RÉPARER L'URL (OFFICIELLE)
                        </Button>
                    </div>
                    <div className="bg-slate-200 border rounded-lg overflow-hidden">
                        <InfoField
                            label="Adresse Web pour QR Codes"
                            value={formValues.publicAppUrl || ''}
                            onClick={() => openKeyboard({
                                initialValue: formValues.publicAppUrl || '',
                                label: "URL Publique",
                                onFinalValue: (val) => setValue('publicAppUrl', val, { shouldDirty: true }),
                            })}
                        />
                    </div>
                    
                    <div className="mt-3 p-3 bg-blue-50 rounded-lg flex items-start gap-3 border border-blue-100">
                        <Info size={16} className="text-blue-600 shrink-0 mt-0.5" />
                        <div className="flex-1">
                            <p className="text-[10px] font-black uppercase text-blue-800">Note :</p>
                            <p className="text-xs font-bold text-blue-700">Cette adresse permet de rediriger les téléphones des clients vers votre menu en ligne.</p>
                        </div>
                    </div>
                </div>
                
                <div className="bg-white p-4 rounded-xl border shadow-sm">
                    <h3 className="text-xs font-black uppercase mb-4 flex items-center gap-2 text-amber-600">
                        <Truck size={16} />
                        Tarification Livraison
                    </h3>
                    <div className="bg-slate-200 border rounded-lg overflow-hidden">
                        <InfoField
                            label="Frais de livraison (TND)"
                            value={formValues.deliveryFee !== undefined ? String(formValues.deliveryFee) : '0.000'}
                            onClick={() => openKeyboard({
                                initialValue: String(formValues.deliveryFee || ''),
                                label: 'Frais de livraison',
                                onFinalValue: (val) => setValue('deliveryFee', parseFloat(val) || 0, { shouldDirty: true }),
                            })}
                        />
                    </div>
                </div>

                <div className="bg-blue-50 p-6 rounded-xl border-2 border-dashed border-blue-200 shadow-sm">
                    <h3 className="text-sm font-black uppercase mb-4 flex items-center gap-2 text-blue-700">
                        <PrinterIcon size={18} />
                        Pied de page du ticket
                    </h3>
                    <div className="bg-white border rounded-lg overflow-hidden">
                      <InfoTextareaField
                          label="Message de remerciement"
                          placeholder="Cliquer pour modifier..."
                          value={formValues.ticketFooter || ''}
                          onClick={() => openKeyboard({
                              initialValue: formValues.ticketFooter || '',
                              label: 'Pied de page du ticket',
                              as: 'textarea',
                              onFinalValue: (val) => setValue('ticketFooter', val, { shouldDirty: true }),
                          })}
                      />
                    </div>
                </div>
            </div>
        </form>

        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-md px-4">
            <Button 
                onClick={handleSubmit(onSubmit)}
                disabled={!isDirty} 
                className={cn(
                    "w-full h-16 text-xl font-black uppercase tracking-tighter shadow-2xl transition-all",
                    isDirty ? "bg-blue-600 hover:bg-blue-700 text-white" : "bg-slate-200 text-slate-400 grayscale cursor-not-allowed"
                )}
            >
                <Save className="mr-3 h-6 w-6" />
                Enregistrer
            </Button>
        </div>
    </div>
  );
};

export default RestaurantInfoManager;
