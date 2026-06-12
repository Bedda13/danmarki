'use client';

import * as React from 'react';
import {
  type OrderItem,
  type ProductWithCategory,
  type OrderType,
  type OrderInfo,
  type SavedOrder,
  type ProductSize,
  type Note,
  type Supplement,
  type RestaurantSettings,
  type SavedCustomer,
  type Category,
  type Product,
  type Driver,
  type PrintType,
  type CategoryName,
  type TableStatus,
  type PurchaseInvoice,
} from '@/lib/types';
import { useToast } from "@/hooks/use-toast";
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { gridProducts as initialProducts, supplements as initialSupplements, notes as initialNotes } from '@/lib/data';

const DEFAULT_SETTINGS: RestaurantSettings = { 
  restaurantName: 'DANMARKI', 
  address: 'RUE DE PALESTINE 2240 NEFTA, TUNISIE', 
  phone: '+216 58960881', 
  ticketFooter: 'Parce que vous meritez le meilleur\n❤️bientôt', 
  deliveryFee: 2.000, 
  taxRate: 0, 
  enableTax: false,
  automaticPrinting: true, 
  activePrinters: ['client', 'cuisine1', 'cuisine2', 'bar'],
};

const BASE_CATEGORIES: Category[] = [
    { id: 'cat1', name: 'PIZZA', printer: 'cuisine1' },
    { id: 'cat2', name: 'MAKLOUB', printer: 'cuisine1' },
    { id: 'cat3', name: 'BAGUETTE', printer: 'cuisine1' },
    { id: 'cat4', name: 'CORNET', printer: 'cuisine1' },
    { id: 'cat5', name: 'CHAMI', printer: 'cuisine2' },
    { id: 'cat6', name: 'TACOS', printer: 'cuisine2' },
    { id: 'cat7', name: 'LIBANAIS', printer: 'cuisine2' },
    { id: 'cat8', name: 'TABOUNA', printer: 'cuisine2' },
    { id: 'cat9', name: 'MLAWI', printer: 'cuisine2' },
    { id: 'cat10', name: 'D. MLAWI', printer: 'cuisine2' },
    { id: 'cat11', name: 'BOISSONS', printer: 'bar' },
];

const INITIAL_ORDER_INFO: OrderInfo = {
    tableNumber: '',
    clientName: '',
    phone: '',
    address: '',
    reservationTime: '',
    isExternalDriver: false,
    driverId: '',
    driverName: ''
};

// Données mock pour le build statique
const MOCK_TABLES: TableStatus[] = [
  { id: '1', name: 'Table 1', isOccupied: false },
  { id: '2', name: 'Table 2', isOccupied: false },
  { id: '3', name: 'Table 3', isOccupied: false },
  { id: '4', name: 'Table 4', isOccupied: false },
  { id: '5', name: 'Table 5', isOccupied: false },
  { id: '6', name: 'Table 6', isOccupied: false },
];

const MOCK_DRIVERS: Driver[] = [
  { id: '1', name: 'Livreur 1', phone: '12345678', type: 'internal' },
  { id: '2', name: 'Livreur 2', phone: '87654321', type: 'internal' },
];

const MOCK_ORDERS: SavedOrder[] = [];

export const PosContext = React.createContext<any>(null);

export function PosProvider({ children }: { children: React.ReactNode }) {
  const { toast } = useToast();

  const [orderItems, setOrderItems] = useLocalStorage<OrderItem[]>('orderItems', []);
  const [orderType, setOrderType] = useLocalStorage<OrderType>('orderType', 'table');
  const [orderInfo, setOrderInfo] = useLocalStorage<OrderInfo>('orderInfo', INITIAL_ORDER_INFO);
  const [orderNumber, setOrderNumber] = useLocalStorage('orderNumber', 100);
  const [receivedAmount, setReceivedAmount] = React.useState('');
  const [paymentMethod, setPaymentMethod] = React.useState<'Espèces' | 'Carte Bancaire'>('Espèces');
  const [selectedProduct, setSelectedProduct] = React.useState<ProductWithCategory | null>(null);
  const [printJobs, setPrintJobs] = React.useState<PrintType[]>([]);
  const [printOrder, setPrintOrder] = React.useState<SavedOrder | null>(null);

  // États mock
  const [orderHistory, setOrderHistory] = React.useState<SavedOrder[]>(MOCK_ORDERS);
  const [tables, setTables] = React.useState<TableStatus[]>(MOCK_TABLES);
  const [settings, setSettings] = React.useState<RestaurantSettings>(DEFAULT_SETTINGS);
  const [internalDrivers, setInternalDrivers] = React.useState<Driver[]>(MOCK_DRIVERS.filter(d => d.type === 'internal'));
  const [externalDrivers, setExternalDrivers] = React.useState<Driver[]>(MOCK_DRIVERS.filter(d => d.type === 'external'));
  const [savedCustomers, setSavedCustomers] = React.useState<SavedCustomer[]>([]);
  const [purchaseInvoices, setPurchaseInvoices] = React.useState<PurchaseInvoice[]>([]);

  const categories = React.useMemo(() => BASE_CATEGORIES, []);
  
  const products = React.useMemo(() => {
    const data = initialProducts.filter(p => p !== null) as Product[];
    return data.map(p => {
      const cat = categories.find(c => c.id === p.categoryId);
      return { 
        ...p, 
        categoryName: (cat?.name || '') as CategoryName, 
        isOutOfStock: p.isOutOfStock || false,
        categoryIsOutOfStock: cat?.isOutOfStock || false
      };
    });
  }, [categories]);
  
  const supplements = React.useMemo(() => initialSupplements, []);
  const notes = React.useMemo(() => initialNotes, []);

  const webOrders = React.useMemo(() => orderHistory.filter(o => o.status === 'pending'), [orderHistory]);

  const clearOrder = () => { 
    setOrderItems([]); 
    setOrderInfo({ ...INITIAL_ORDER_INFO }); 
    setReceivedAmount(''); 
    setPaymentMethod('Espèces');
  };
  
  const total = orderItems.reduce((acc, i) => {
      const bp = i.size?.price ?? (Number(i.price) || 0);
      const sp = (i.supplements || []).reduce((sacc, s) => sacc + (s.supplement.price * s.quantity), 0);
      return acc + (bp * i.quantity) + sp;
  }, 0);

  const taxAmount = (settings.enableTax && settings.taxRate) 
      ? (total * settings.taxRate) / 100 
      : 0;

  const grandTotal = total + taxAmount + ((orderType === 'delivery' && !orderInfo.isExternalDriver) ? (settings.deliveryFee || 0) : 0);
  const change = (parseFloat(receivedAmount) || 0) > grandTotal ? (parseFloat(receivedAmount) || 0) - grandTotal : 0;

  const resetToDefaults = async () => {
    setSettings(DEFAULT_SETTINGS);
    toast({ title: "DONNÉES RÉINITIALISÉES", description: "Le menu a été rechargé depuis data.ts" });
  };

  const exportDataAsCode = () => {
    const formattedProducts = products.map(p => {
        const { categoryName, isOutOfStock, categoryIsOutOfStock, ...cleanProduct } = p as any;
        return JSON.stringify(cleanProduct, null, 4);
    }).join(',\n    ');

    const code = `export const gridProducts = [${formattedProducts}];`;
    return code;
  };

  const purgeFirestoreData = async () => {
    localStorage.clear();
    sessionStorage.clear();
    setOrderItems([]);
    setOrderHistory([]);
    toast({ title: "BASE VIDÉE", description: "Toutes les données ont été effacées." });
    window.location.reload();
  };

  const finalizePayment = () => {
      if (orderItems.length === 0) return;
      const id = `order-${orderNumber}-${Date.now()}`;
      const saved: SavedOrder = { 
          id, orderNumber, date: new Date().toISOString(), 
          items: orderItems as any, total: grandTotal, 
          taxAmount,
          orderType, status: 'confirmed', 
          receivedAmount: parseFloat(receivedAmount) || 0, 
          change, clientName: orderInfo.clientName, 
          phone: orderInfo.phone, address: orderInfo.address,
          paymentMethod
      };
      setOrderHistory(prev => [saved, ...prev]);
      setOrderNumber(n => n + 1); 
      clearOrder();
      toast({ title: "PAIEMENT VALIDÉ" });
  };

  const submitClientOrder = React.useCallback(() => {
    if (orderItems.length === 0) {
      toast({ title: "Panier vide", description: "Ajoutez des produits à votre commande.", variant: "destructive" });
      return null;
    }
    
    try {
      const id = `order-${orderNumber}-${Date.now()}`;
      const saved: SavedOrder = { 
        id, orderNumber, date: new Date().toISOString(), 
        items: orderItems as any, total: grandTotal, taxAmount,
        orderType, status: 'pending', 
        receivedAmount: 0, change: 0, 
        clientName: orderInfo.clientName || 'Client', 
        phone: orderInfo.phone || '', address: orderInfo.address || '',
        tableNumber: orderInfo.tableNumber || '', reservationTime: orderInfo.reservationTime || '',
        isExternalDriver: !!orderInfo.isExternalDriver,
        driverId: orderInfo.driverId || '', driverName: orderInfo.driverName || ''
      };
      
      setOrderHistory(prev => [...prev, saved]);
      setOrderNumber(n => n + 1); 
      clearOrder();
      toast({ title: "COMMANDE REÇUE", description: "Votre commande est en attente de confirmation." });
      return id;
    } catch (error) {
      toast({ title: "ERREUR", description: "Impossible de soumettre la commande.", variant: "destructive" });
      return null;
    }
  }, [orderItems, orderNumber, grandTotal, taxAmount, orderType, orderInfo, clearOrder, toast, setOrderNumber]);

  const loadWebOrder = (id: string) => {
      const o = orderHistory.find(ord => ord.id === id);
      if (!o) return;
      setOrderItems(o.items);
      setOrderInfo({ 
        tableNumber: o.tableNumber || '', clientName: o.clientName || '', 
        phone: o.phone || '', address: o.address || '', 
        reservationTime: o.reservationTime || '', 
        isExternalDriver: o.isExternalDriver || false, 
        driverId: o.driverId || '', driverName: o.driverName || '' 
      });
      setPaymentMethod((o.paymentMethod as any) || 'Espèces');
      setOrderHistory(prev => prev.map(ord => ord.id === id ? { ...ord, status: 'confirmed' } : ord));
  };

  const rejectWebOrder = (id: string) => {
      setOrderHistory(prev => prev.map(ord => ord.id === id ? { ...ord, status: 'rejected' } : ord));
  };

  const updateSettings = (s: any) => setSettings(prev => ({ ...prev, ...s }));

  const toggleTableStatus = (id: string) => {
      setTables(prev => prev.map(t => t.id === id ? { ...t, isOccupied: !t.isOccupied } : t));
  };

  const addDriver = (d: any) => {
      if (d.type === 'internal') {
        setInternalDrivers(prev => [...prev, { ...d, id: `int-${Date.now()}` }]);
      } else {
        setExternalDrivers(prev => [...prev, { ...d, id: `ext-${Date.now()}` }]);
      }
  };

  const updateDriver = (d: any) => {
      if (d.type === 'internal') {
        setInternalDrivers(prev => prev.map(drv => drv.id === d.id ? d : drv));
      } else {
        setExternalDrivers(prev => prev.map(drv => drv.id === d.id ? d : drv));
      }
  };

  const deleteDriver = (id: string) => {
      setInternalDrivers(prev => prev.filter(d => d.id !== id));
      setExternalDrivers(prev => prev.filter(d => d.id !== id));
  };

  const addCustomer = (c: any) => setSavedCustomers(prev => [...prev, c]);
  const deleteCustomer = (n: string) => setSavedCustomers(prev => prev.filter(c => c.clientName !== n));
  
  const addTable = (name: string) => {
      const id = `table-${Date.now()}`;
      setTables(prev => [...prev, { id, name, isOccupied: false }]);
  };
  
  const deleteTable = (id: string) => setTables(prev => prev.filter(t => t.id !== id));

  const addProduct = (p: any) => toast({ title: "PRODUIT AJOUTÉ", description: `${p.name} a été créé.` });
  const updateProduct = (p: any) => toast({ title: "PRODUIT MODIFIÉ", description: `${p.name} mis à jour.` });
  const deleteProduct = (id: string) => toast({ title: "PRODUIT SUPPRIMÉ" });
  const toggleProductStock = (id: string) => toast({ title: "STOCK ACTUALISÉ" });

  const addCategory = (c: any) => toast({ title: "CATÉGORIE AJOUTÉE", description: `${c.name} a été créée.` });
  const updateCategory = (c: any) => toast({ title: "CATÉGORIE MODIFIÉE", description: `${c.name} mise à jour.` });
  const deleteCategory = (id: string) => toast({ title: "CATÉGORIE SUPPRIMÉE" });
  const toggleCategoryStock = (id: string) => toast({ title: "STOCK ACTUALISÉ" });

  const addPurchaseInvoice = (i: Omit<PurchaseInvoice, 'id'>) => {
      const id = `inv-${Date.now()}`;
      setPurchaseInvoices(prev => [...prev, { ...i, id }]);
      toast({ title: "FACTURE AJOUTÉE", description: `${i.supplier} - ${i.amount.toFixed(3)}` });
  };
  
  const deletePurchaseInvoice = (id: string) => {
      setPurchaseInvoices(prev => prev.filter(inv => inv.id !== id));
      toast({ title: "FACTURE SUPPRIMÉE" });
  };

  const addSupplement = (s: any) => toast({ title: "SUPPLÉMENT AJOUTÉ", description: `${s.name} a été créé.` });
  const updateSupplement = (s: any) => toast({ title: "SUPPLÉMENT MODIFIÉ", description: `${s.name} mis à jour.` });
  const deleteSupplement = (id: string) => toast({ title: "SUPPLÉMENT SUPPRIMÉ" });
  const toggleSupplementStock = (id: string) => toast({ title: "STOCK ACTUALISÉ" });

  const addNote = (n: any) => toast({ title: "NOTE AJOUTÉE", description: `${n.name} a été créée.` });
  const updateNote = (n: any) => toast({ title: "NOTE MODIFIÉE", description: `${n.name} mise à jour.` });
  const deleteNote = (id: string) => toast({ title: "NOTE SUPPRIMÉE" });

  const addToOrder = (p: any, s: any) => setOrderItems(prev => [...prev, { ...p, quantity: 1, size: s, supplements: [], notes: [], instanceId: `prod-${Date.now()}` }]);
  const addCustomizedToOrder = (d: any) => setOrderItems(prev => [...prev, { ...d, instanceId: `custom-${Date.now()}` }]);
  const removeFromOrder = (iid: string) => setOrderItems(prev => prev.filter(i => i.instanceId !== iid));
  const updateQuantity = (iid: string, q: number) => setOrderItems(prev => q <= 0 ? prev.filter(i => i.instanceId !== iid) : prev.map(i => i.instanceId === iid ? { ...i, quantity: q } : i));
  
  const updateSupplementQuantity = (iid: string, sid: string, q: number) => setOrderItems(prev => prev.map(item => {
      if (item.instanceId === iid) {
          const existing = item.supplements?.find((s: any) => s.supplement.id === sid);
          if (existing) return { ...item, supplements: q > 0 ? item.supplements.map((s: any) => s.supplement.id === sid ? { ...s, quantity: q } : s) : item.supplements.filter((s: any) => s.supplement.id !== sid) };
          const sToAdd = supplements.find(s => s.id === sid);
          return sToAdd && q > 0 ? { ...item, supplements: [...(item.supplements || []), { supplement: sToAdd, quantity: q }] } : item;
      }
      return item;
  }));
  
  const updateNoteQuantity = (iid: string, nid: string, q: number) => setOrderItems(prev => prev.map(item => {
      if (item.instanceId === iid) {
          const existing = item.notes?.find((n: any) => n.note.id === nid);
          if (existing) return { ...item, notes: q > 0 ? item.notes.map((n: any) => n.note.id === nid ? { ...n, quantity: q } : n) : item.notes.filter((n: any) => n.note.id !== nid) };
          const nToAdd = notes.find(n => n.id === nid);
          return nToAdd && q > 0 ? { ...item, notes: [...(item.notes || []), { note: nToAdd, quantity: q }] } : item;
      }
      return item;
  }));

  return (
    <PosContext.Provider value={{
      loading: false,
      user: null,
      orderItems, orderType, orderInfo, receivedAmount, paymentMethod, selectedProduct, printJobs, printOrder,
      total, taxAmount, grandTotal, change,
      setOrderItems, setOrderType, setOrderInfo, setReceivedAmount, setPaymentMethod,
      selectProduct: setSelectedProduct, setPrintJobs, setPrintOrder,
      addToOrder, addCustomizedToOrder, removeFromOrder, updateQuantity, updateSupplementQuantity, updateNoteQuantity, clearOrder,
      submitClientOrder, loadWebOrder, rejectWebOrder, finalizePayment,
      settings, orderHistory, webOrders, internalDrivers, externalDrivers, savedCustomers, tables, categories, products, supplements, notes, purchaseInvoices,
      updateSettings, toggleTableStatus, addDriver, updateDriver, deleteDriver, addCustomer, deleteCustomer, addTable, deleteTable,
      purgeFirestoreData, resetToDefaults, exportDataAsCode,
      addProduct, updateProduct, deleteProduct, toggleProductStock,
      addCategory, updateCategory, deleteCategory, toggleCategoryStock,
      addPurchaseInvoice, deletePurchaseInvoice,
      addSupplement, updateSupplement, deleteSupplement, toggleSupplementStock,
      addNote, updateNote, deleteNote,
    }}>
      {children}
    </PosContext.Provider>
  );
}