'use client';

import React, { useState, useEffect } from 'react';
import QRCode from "react-qr-code";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Link as LinkIcon, QrCode, RefreshCw } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { usePos } from '@/hooks/usePos';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

// URL locale par défaut (développement)
const LOCAL_URL = 'http://localhost:9002';

const ClientAppManager = () => {
    const { settings, updateSettings } = usePos();
    const { toast } = useToast();
    const [clientUrl, setClientUrl] = useState('');

    useEffect(() => {
        // Utiliser l'URL des paramètres ou l'URL locale par défaut
        const base = settings.publicAppUrl || LOCAL_URL;
        setClientUrl(`${base}/client`);
    }, [settings.publicAppUrl]);

    const handleUseLocalUrl = () => {
        updateSettings({ publicAppUrl: LOCAL_URL });
        toast({
            title: "URL modifiée",
            description: `L'URL client pointe maintenant vers : ${LOCAL_URL}`,
        });
    };

    const handleUseCustomUrl = () => {
        const newUrl = prompt("Entrez l'URL publique de votre application:", settings.publicAppUrl || LOCAL_URL);
        if (newUrl) {
            updateSettings({ publicAppUrl: newUrl });
            toast({
                title: "URL personnalisée",
                description: `URL mise à jour : ${newUrl}`,
            });
        }
    };

    return (
        <div className="p-4 sm:p-6 pb-40">
            <Card className="shadow-sm max-w-lg mx-auto">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <QrCode className="text-primary"/>
                        Accès Client (App Client)
                    </CardTitle>
                    <CardDescription>
                        Ce QR code pointe directement vers votre interface de commande client.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="mb-4 flex gap-2">
                        <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={handleUseLocalUrl}
                            className="text-xs"
                        >
                            <RefreshCw className="h-3 w-3 mr-1" />
                            URL Locale
                        </Button>
                        <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={handleUseCustomUrl}
                            className="text-xs"
                        >
                            URL Personnalisée
                        </Button>
                    </div>
                    
                    {clientUrl ? (
                        <div className="space-y-6">
                            <div className="flex flex-col items-center">
                                <h3 className="font-black mb-4 text-[10px] text-slate-400 uppercase tracking-widest">Scanner le Menu</h3>
                                <div className="p-4 bg-white inline-block rounded-2xl border shadow-inner">
                                    <QRCode value={clientUrl} size={180} />
                                </div>
                                <p className="text-[10px] text-blue-600 mt-2 font-bold">
                                    URL actuelle : {clientUrl}
                                </p>
                            </div>
                            <div>
                                <h3 className="font-black mb-2 text-[10px] text-slate-400 uppercase tracking-widest text-left">Lien direct vers l'App Client</h3>
                                <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg border">
                                    <LinkIcon className="h-4 w-4 text-blue-600 shrink-0" />
                                    <a href={clientUrl} target="_blank" rel="noopener noreferrer" className="font-mono text-xs text-blue-600 hover:underline break-all font-bold">
                                        {clientUrl}
                                    </a>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            <Skeleton className="h-[240px] w-full" />
                            <Skeleton className="h-12 w-full" />
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
};

export default ClientAppManager;