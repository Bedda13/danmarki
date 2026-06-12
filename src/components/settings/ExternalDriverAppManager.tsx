'use client';

import React, { useState, useEffect } from 'react';
import QRCode from "react-qr-code";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Link as LinkIcon, QrCode, User, RefreshCw } from 'lucide-react';
import { usePos } from '@/hooks/usePos';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

// URL locale par défaut (développement)
const LOCAL_URL = 'http://localhost:9002';

const ExternalDriverAppManager = () => {
    const { externalDrivers = [], settings, updateSettings } = usePos();
    const { toast } = useToast();
    const [baseUrl, setBaseUrl] = useState('');

    useEffect(() => {
        const base = settings.publicAppUrl || LOCAL_URL;
        setBaseUrl(`${base}/driver/menu`);
    }, [settings.publicAppUrl]);

    const generateUrl = (driverName: string, driverPhone: string) => {
        if (!baseUrl) return '';
        const params = new URLSearchParams();
        params.append('driverName', driverName);
        params.append('driverPhone', driverPhone);
        return `${baseUrl}?${params.toString()}`;
    };

    const handleUseLocalUrl = () => {
        updateSettings({ publicAppUrl: LOCAL_URL });
        toast({
            title: "URL modifiée",
            description: `L'URL livreur pointe maintenant vers : ${LOCAL_URL}`,
        });
    };

    return (
        <div className="p-4 sm:p-6 pb-40">
            <Card className="shadow-sm max-w-6xl mx-auto border-0 bg-transparent shadow-none">
                <CardHeader className="px-0 pt-0 pb-6">
                    <div className="flex justify-between items-center flex-wrap gap-4">
                        <div>
                            <CardTitle className="flex items-center gap-2 text-2xl font-black uppercase tracking-tighter italic">
                                <QrCode className="text-blue-600 h-6 w-6"/>
                                Accès Livreurs Externes
                            </CardTitle>
                            <CardDescription className="font-bold uppercase text-[10px] text-slate-500">
                                Générez des accès personnalisés vers l'interface de commande livreur.
                            </CardDescription>
                        </div>
                        <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={handleUseLocalUrl}
                            className="text-xs"
                        >
                            <RefreshCw className="h-3 w-3 mr-1" />
                            Utiliser URL Locale
                        </Button>
                    </div>
                    <p className="text-[9px] text-blue-600 mt-2 font-mono">
                        URL actuelle : {baseUrl?.replace('/driver/menu', '') || LOCAL_URL}
                    </p>
                </CardHeader>
                <CardContent className="p-0">
                    {externalDrivers.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {externalDrivers.map(driver => {
                                const driverUrl = generateUrl(driver.name, driver.phone);
                                return (
                                    <Accordion type="multiple" key={driver.id}>
                                        <AccordionItem 
                                            value={driver.id} 
                                            className="border rounded-2xl bg-white px-4 shadow-sm hover:shadow-md transition-shadow border-black/5"
                                        >
                                            <AccordionTrigger className="hover:no-underline py-4">
                                                <div className="flex items-center gap-4">
                                                    <div className="h-10 w-10 rounded-full bg-blue-50 flex items-center justify-center shrink-0">
                                                        <User className="text-blue-600 h-5 w-5" />
                                                    </div>
                                                    <div className="text-left">
                                                        <p className="font-black uppercase tracking-tighter text-base leading-none">{driver.name}</p>
                                                        <p className="text-[11px] text-slate-400 font-bold mt-1 tracking-widest">{driver.phone}</p>
                                                    </div>
                                                </div>
                                            </AccordionTrigger>
                                            <AccordionContent className="border-t border-dashed pt-4 pb-6">
                                                {!baseUrl ? (
                                                    <div className="space-y-4">
                                                        <Skeleton className="h-[180px] w-[180px] mx-auto" />
                                                        <Skeleton className="h-10 w-full" />
                                                    </div>
                                                ) : (
                                                    <div className="flex flex-col items-center gap-6">
                                                        <div className="text-center w-full">
                                                            <div className="p-4 bg-white inline-block rounded-2xl border-2 border-slate-50 shadow-inner">
                                                                {driverUrl && (
                                                                    <QRCode 
                                                                        value={driverUrl} 
                                                                        size={160}
                                                                        level="H"
                                                                        style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                                                                    />
                                                                )}
                                                            </div>
                                                        </div>
                                                        <div className="w-full">
                                                            <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-black/5">
                                                                <LinkIcon className="h-4 w-4 text-blue-600 shrink-0" />
                                                                <a href={driverUrl} target="_blank" rel="noopener noreferrer" className="font-mono text-[10px] text-blue-600 hover:underline break-all font-bold">
                                                                    {driverUrl}
                                                                </a>
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}
                                            </AccordionContent>
                                        </AccordionItem>
                                    </Accordion>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="text-center py-20 text-muted-foreground bg-white/50 rounded-3xl border-4 border-dashed border-white">
                            <p className="font-black uppercase tracking-tighter text-xl opacity-20">Aucun livreur externe</p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
};

export default ExternalDriverAppManager;