'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { Clock, CheckCircle2, Home, ShoppingBag, XCircle } from 'lucide-react';

function WaitingContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get('orderId');
  const type = searchParams.get('type');
  const router = useRouter();
  const [status, setStatus] = useState<'pending' | 'confirmed' | 'rejected'>('pending');
  const [orderDetails, setOrderDetails] = useState<any>(null);

  useEffect(() => {
    // Récupérer le statut de la commande depuis localStorage
    const checkOrderStatus = () => {
      const clientOrders = JSON.parse(localStorage.getItem('client_orders') || '[]');
      const driverOrders = JSON.parse(localStorage.getItem('driver_orders') || '[]');
      const allOrders = [...clientOrders, ...driverOrders];
      const order = allOrders.find((o: any) => o.id === orderId);
      
      if (order) {
        setOrderDetails(order);
        setStatus(order.status || 'pending');
      }
    };

    checkOrderStatus();
    
    // Rafraîchir toutes les 3 secondes
    const interval = setInterval(checkOrderStatus, 3000);
    return () => clearInterval(interval);
  }, [orderId]);

  const getStatusDisplay = () => {
    switch (status) {
      case 'confirmed':
        return {
          title: '✅ Commande confirmée !',
          description: 'Votre commande a été acceptée et est en cours de préparation.',
          icon: <CheckCircle2 className="h-16 w-16 text-green-500" />,
          buttonText: 'Suivre ma commande',
          buttonAction: () => router.push('/client/waiting')
        };
      case 'rejected':
        return {
          title: '❌ Commande refusée',
          description: 'Votre commande a été refusée. Veuillez contacter le restaurant.',
          icon: <XCircle className="h-16 w-16 text-red-500" />,
          buttonText: 'Nouvelle commande',
          buttonAction: () => router.push('/client')
        };
      default:
        return {
          title: '⏳ Commande en attente',
          description: 'Votre commande est en attente de confirmation par le restaurant.',
          icon: <Clock className="h-16 w-16 text-yellow-500 animate-pulse" />,
          buttonText: 'Attendre',
          buttonAction: () => {}
        };
    }
  };

  const statusInfo = getStatusDisplay();

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <Card className="max-w-md w-full">
        <CardHeader>
          <CardTitle className="text-center text-2xl font-bold">
            {statusInfo.title}
          </CardTitle>
        </CardHeader>
        <CardContent className="text-center space-y-6">
          <div className="flex justify-center">
            {statusInfo.icon}
          </div>
          
          <p className="text-lg">
            {statusInfo.description}
          </p>
          
          {orderDetails && (
            <div className="bg-gray-50 p-3 rounded-lg text-left">
              <p className="font-bold">Commande #{orderId?.slice(-8)}</p>
              <p>Total: {orderDetails.total?.toFixed(3)} TND</p>
              <p className="text-sm text-gray-500 mt-1">
                {orderDetails.produits?.map((p: any, i: number) => (
                  <span key={i}>
                    {p.quantite}x {p.nom}
                    {i < orderDetails.produits.length - 1 ? ', ' : ''}
                  </span>
                ))}
              </p>
            </div>
          )}
          
          <div className="flex gap-2 pt-4">
            <Button 
              onClick={() => router.push('/client')} 
              variant="outline"
              className="flex-1"
            >
              <Home className="mr-2 h-4 w-4" />
              Accueil
            </Button>
            <Button 
              onClick={() => router.push('/client/menu')} 
              className="flex-1"
            >
              <ShoppingBag className="mr-2 h-4 w-4" />
              Nouvelle commande
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function WaitingPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <Card className="max-w-md w-full">
          <CardContent className="text-center py-8">
            <Clock className="h-8 w-8 animate-spin mx-auto mb-4" />
            <p>Chargement...</p>
          </CardContent>
        </Card>
      </div>
    }>
      <WaitingContent />
    </Suspense>
  );
}