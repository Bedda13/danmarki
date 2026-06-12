'use client';

import React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { CheckCircle } from 'lucide-react';
import { usePos } from '@/hooks/usePos';
import { useSearchParams } from 'next/navigation';

const OrderSuccessContent = () => {
    const { settings } = usePos();
    const searchParams = useSearchParams();
    const orderNumber = searchParams.get('orderNumber');

    return (
        <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 text-center">
            <CheckCircle className="h-24 w-24 text-green-500 mb-6" />
            <h1 className="text-4xl font-black tracking-tighter mb-2">Commande Traitée !</h1>
            {orderNumber && <p className="text-xl font-bold text-muted-foreground mb-4">Votre numéro de commande est le #{orderNumber}</p> }
            <p className="max-w-md text-muted-foreground mb-8">
                Votre commande a été traitée par {settings.restaurantName}.
            </p>
            <Button asChild size="lg">
                <Link href="/client">
                    Passer une autre commande
                </Link>
            </Button>
        </div>
    );
}


export default function OrderSuccessPage() {
    return (
        <React.Suspense fallback={<div>Chargement...</div>}>
            <OrderSuccessContent />
        </React.Suspense>
    );
}
