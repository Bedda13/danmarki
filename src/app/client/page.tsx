'use client';

import React, { useEffect, useState } from 'react';
import { AtTableIcon, TakeawayIcon, DeliveryIcon } from '@/components/pos/CustomIcons';
import { usePos } from '@/hooks/usePos';
import { cn } from '@/lib/utils';
import { RestaurantLogo } from '@/components/pos/RestaurantLogo';
import { useRouter } from 'next/navigation';

const OrderTypeButton = ({
  icon: Icon,
  label,
  onClick,
  variant = 'blue'
}: {
  icon: React.ElementType;
  label: string;
  onClick: () => void;
  variant?: 'blue' | 'black';
}) => (
  <div onClick={onClick} className="flex flex-col items-center cursor-pointer group w-full max-w-[160px] sm:max-w-[220px] md:max-w-[260px] mx-auto text-black">
    <div className={cn(
        "aspect-square w-full transition-all rounded-[1.5rem] sm:rounded-[2.5rem] md:rounded-[3rem] flex items-center justify-center relative bg-primary hover:-translate-y-1 active:scale-95 border-[4px] sm:border-[6px] shrink-0",
        "border-black shadow-lg overflow-hidden"
    )}>
      <div className="absolute inset-0 flex items-center justify-center">
          <Icon className={cn(
              "w-full h-full object-contain",
              variant === 'blue' ? "text-blue-600" : "text-black"
          )} />
      </div>
    </div>
    <div className="w-full pt-2 flex items-center justify-center min-h-[1.5rem]">
        <span className="text-sm sm:text-lg md:text-2xl font-black uppercase tracking-tighter text-black leading-none text-center px-1 whitespace-nowrap">
            {label}
        </span>
    </div>
  </div>
);

export default function ClientPage() {
    const { settings, setOrderInfo } = usePos();
    const router = useRouter();
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
        setOrderInfo(prev => ({
            ...prev,
            isExternalDriver: false,
            driverId: '',
            driverName: '',
            clientName: prev?.isExternalDriver ? '' : (prev?.clientName || ''),
            phone: prev?.isExternalDriver ? '' : (prev?.phone || ''),
            address: prev?.isExternalDriver ? '' : (prev?.address || '')
        }));
    }, [setOrderInfo]);

    if (!isMounted) {
        return <div className="fixed inset-0 bg-primary" />;
    }

    const showDelivery = settings.enableDelivery !== false;

    return (
        <div className="h-screen w-screen bg-primary flex flex-col items-center p-2 sm:p-4 overflow-hidden fixed inset-0 text-black">
            <div className="flex flex-col items-center justify-evenly w-full max-w-6xl flex-1 min-h-0 py-4">
                <div className="flex flex-col items-center gap-2 sm:gap-4 flex-shrink-0">
                    <div className="w-20 h-20 sm:w-28 sm:h-28 md:w-40 md:h-40 flex items-center justify-center bg-transparent">
                        <RestaurantLogo className="w-full h-full shadow-none border-0" />
                    </div>
                    <div className="text-center">
                        <h1 className="text-2xl sm:text-4xl md:text-6xl lg:text-7xl font-serif font-black tracking-tighter text-black uppercase leading-none italic drop-shadow-sm">
                            {settings.restaurantName || "DANMARKI-V2"}
                        </h1>
                    </div>
                </div>

                <div className={cn(
                    "grid gap-6 sm:gap-12 md:gap-24 w-full items-start justify-center px-4",
                    showDelivery ? "grid-cols-3" : "grid-cols-2 max-w-3xl"
                )}>
                    <OrderTypeButton
                        icon={AtTableIcon}
                        label="À Table"
                        variant="blue"
                        onClick={() => router.push('/client/menu?type=table')}
                    />
                    <OrderTypeButton
                        icon={TakeawayIcon}
                        label="À Emporter"
                        variant="black"
                        onClick={() => router.push('/client/menu?type=takeaway')}
                    />
                    {showDelivery && (
                        <OrderTypeButton
                            icon={DeliveryIcon}
                            label="Livraison"
                            variant="blue"
                            onClick={() => router.push('/client/menu?type=delivery')}
                        />
                    )}
                </div>

                <footer className="pt-4 text-center text-black/30 font-bold uppercase text-[8px] sm:text-xs tracking-[0.3em] flex-shrink-0">
                    &copy; {new Date().getFullYear()} {settings.restaurantName || "DANMARKI-V2"} - Danmarki POS
                </footer>
            </div>
        </div>
    );
}
