
export const supplements: Supplement[] = [
  { id: 'supp1', name: 'P.FRITES', price: 3.000 },
  { id: 'supp2', name: 'JBIN ARBI', price: 3.000 },
  { id: 'supp3', name: 'MECHOUIA', price: 0.300 },
  { id: 'supp4', name: 'F.SLICE', price: 1.000 },
  { id: 'supp5', name: 'MODZARELLA', price: 1.500 },
  { id: 'supp6', name: 'MAYONAISE', price: 0.300 },
  { id: 'supp7', name: 'KETCHUP', price: 0.300 },
  { id: 'supp8', name: 'ALGERIENNE', price: 0.300 },
  { id: 'supp9', name: 'HRISSA', price: 0.300 },
];

export const notes: Note[] = [
  { id: 'note1', name: 'SANS MAYONAISE' },
  { id: 'note2', name: 'SANS MODZARELLA' },
  { id: 'note3', name: 'SANS BLANC' },
  { id: 'note4', name: 'SANS HARISSA' },
  { id: 'note5', name: 'SANS MECHWIA' },
  { id: 'note6', name: 'SANS SALADE' },
  { id: 'note7', name: 'SANS OIGNON' },
  { id: 'note8', name: 'SANS SAL/OIGNON' },
  { id: 'note9', name: '--HARR' },
  { id: 'note10', name: '+ HARR' },
];

const pizzas: Product[] = [
  { id: 'p1', name: 'MARGHERITA', categoryId: 'cat1', price: { S: 5, M: 7, L: 9 }, supplements: [], notes: [] },
  { id: 'p2', name: 'NEPTUNE', categoryId: 'cat1', price: { S: 8, M: 10, L: 13 }, supplements: [], notes: [] },
  { id: 'p3', name: 'CHAWARMA', categoryId: 'cat1', price: { S: 8, M: 10, L: 13 }, supplements: [], notes: [] },
  { id: 'p4', name: 'ESCALOPE', categoryId: 'cat1', price: { S: 8, M: 10, L: 13 }, supplements: [], notes: [] },
  { id: 'p5', name: 'MIXTE', categoryId: 'cat1', price: { S: 9, M: 12, L: 14 }, supplements: [], notes: [] },
  { id: 'p6', name: 'PEPPERONI', categoryId: 'cat1', price: { S: 8, M: 10, L: 13 }, supplements: [], notes: [] },
  { id: 'p7', name: 'BIANCA', categoryId: 'cat1', price: { S: 10, M: 13, L: 17 }, supplements: [], notes: [] },
  { id: 'p8', name: '4 SAISONS', categoryId: 'cat1', price: { S: 10, M: 13, L: 17 }, supplements: [], notes: [] },
  { id: 'p9', name: 'SPECIAL', categoryId: 'cat1', price: { S: 10, M: 13, L: 17 }, supplements: [], notes: [] },
  { id: 'p10', name: 'ROYAL', categoryId: 'cat1', price: { S: 12, M: 15, L: 18 }, supplements: [], notes: [] },
  { id: 'p11', name: 'JAMBON', categoryId: 'cat1', price: { S: 8, M: 10, L: 13 }, supplements: [], notes: [] },
  { id: 'p12', name: 'DANMARKI', categoryId: 'cat1', price: { S: 12, M: 16, L: 20 }, supplements: [], notes: [] },
];

const makloubs: Product[] = [
    { id: 'm1', name: 'CHAWARMA', categoryId: 'cat2', price: 7.5, supplements: [], notes: [] },
    { id: 'm2', name: 'ESCALOPE', categoryId: 'cat2', price: 7.5, supplements: [], notes: [] },
    { id: 'm3', name: 'MIXTE', categoryId: 'cat2', price: 8, supplements: [], notes: [] },
    { id: 'm4', name: 'SPECIAL', categoryId: 'cat2', price: 9, supplements: [], notes: [] },
    { id: 'm5', name: 'THON', categoryId: 'cat2', price: 7.5, supplements: [], notes: [] },
    { id: 'm6', name: 'JAMBON', categoryId: 'cat2', price: 6.5, supplements: [], notes: [] },
    { id: 'm7', name: 'KWIKA', categoryId: 'cat2', price: 5.5, supplements: [], notes: [] },
];

const baguettes: Product[] = [
    { id: 'b1', name: 'CHAWARMA', categoryId: 'cat3', price: 8, supplements: [], notes: [] },
    { id: 'b2', name: 'ESCALOPE', categoryId: 'cat3', price: 8, supplements: [], notes: [] },
    { id: 'b3', name: 'SPECIAL', categoryId: 'cat3', price: 11, supplements: [], notes: [] },
    { id: 'b4', name: 'JAMBON', categoryId: 'cat3', price: 7, supplements: [], notes: [] },
    { id: 'b5', name: 'THON', categoryId: 'cat3', price: 8, supplements: [], notes: [] },
];

const cornets: Product[] = [
    { id: 'co1', name: 'CHAWARMA', categoryId: 'cat4', price: 9, supplements: [], notes: [] },
    { id: 'co2', name: 'ESCALOPE', categoryId: 'cat4', price: 9, supplements: [], notes: [] },
    { id: 'co3', name: 'MIXTE', categoryId: 'cat4', price: 9.5, supplements: [], notes: [] },
    { id: 'co4', name: 'SPECIAL', categoryId: 'cat4', price: 10, supplements: [], notes: [] },
];

const chamis: Product[] = [
    { id: 'ch1', name: 'CHAWARMA', categoryId: 'cat5', price: 6.5, supplements: [], notes: [] },
    { id: 'ch2', name: 'ESCALOPE', categoryId: 'cat5', price: 6.5, supplements: [], notes: [] },
    { id: 'ch3', name: 'MIXTE', categoryId: 'cat5', price: 7.5, supplements: [], notes: [] },
    { id: 'ch4', name: 'SPECIAL', categoryId: 'cat5', price: 8, supplements: [], notes: [] },
    { id: 'ch5', name: 'THON', categoryId: 'cat5', price: 6.5, supplements: [], notes: [] },
    { id: 'ch6', name: 'JAMBON', categoryId: 'cat5', price: 6, supplements: [], notes: [] },
    { id: 'ch7', name: 'KWIKA', categoryId: 'cat5', price: 4.5, supplements: [], notes: [] },
    { id: 'ch8', name: 'KWIKA SALAMI', categoryId: 'cat5', price: 5, supplements: [], notes: [] },
];

const tacos: Product[] = [
    { id: 'taco1', name: 'CHAWARMA', categoryId: 'cat6', price: 9.5, supplements: [], notes: [] },
    { id: 'taco2', name: 'ESCALOPE', categoryId: 'cat6', price: 9.5, supplements: [], notes: [] },
    { id: 'taco3', name: 'MIXTE', categoryId: 'cat6', price: 10, supplements: [], notes: [] },
    { id: 'taco4', name: 'SPECIAL', categoryId: 'cat6', price: 11, supplements: [], notes: [] },
    { id: 'taco5', name: 'THON', categoryId: 'cat6', price: 9, supplements: [], notes: [] },
    { id: 'taco6', name: 'JAMBON', categoryId: 'cat6', price: 8.5, supplements: [], notes: [] },
];

const libanais: Product[] = [
    { id: 'l1', name: 'CHAWARMA', categoryId: 'cat7', price: 9, supplements: [], notes: [] },
    { id: 'l2', name: 'ESCALOPE', categoryId: 'cat7', price: 9, supplements: [], notes: [] },
    { id: 'l3', name: 'MIXTE', categoryId: 'cat7', price: 9, supplements: [], notes: [] },
    { id: 'l4', name: 'SPECIAL', categoryId: 'cat7', price: 10, supplements: [], notes: [] },
    { id: 'l5', name: 'THON', categoryId: 'cat7', price: 8, supplements: [], notes: [] },
    { id: 'l6', name: 'JAMBON', categoryId: 'cat7', price: 7.5, supplements: [], notes: [] },
];

const tabounas: Product[] = [
    { id: 'tab1', name: 'CHAWARMA', categoryId: 'cat8', price: 6, supplements: [], notes: [] },
    { id: 'tab2', name: 'ESCALOPE', categoryId: 'cat8', price: 6, supplements: [], notes: [] },
    { id: 'tab3', name: 'MIXTE', categoryId: 'cat8', price: 7, supplements: [], notes: [] },
    { id: 'tab4', name: 'SPECIAL', categoryId: 'cat8', price: 7, supplements: [], notes: [] },
    { id: 'tab5', name: 'THON', categoryId: 'cat8', price: 6, supplements: [], notes: [] },
    { id: 'tab6', name: 'JAMBON', categoryId: 'cat8', price: 5.5, supplements: [], notes: [] },
];

const mlawis: Product[] = [
    { id: 'ml1', name: 'CHAWARMA', categoryId: 'cat9', price: 6.5, supplements: [], notes: [] },
    { id: 'ml2', name: 'ESCALOPE', categoryId: 'cat9', price: 6.5, supplements: [], notes: [] },
    { id: 'ml3', name: 'MIXTE', categoryId: 'cat9', price: 7.5, supplements: [], notes: [] },
    { id: 'ml4', name: 'SPECIAL', categoryId: 'cat9', price: 8, supplements: [], notes: [] },
    { id: 'ml5', name: 'THON', categoryId: 'cat9', price: 6.5, supplements: [], notes: [] },
    { id: 'ml6', name: 'JAMBON', categoryId: 'cat9', price: 6, supplements: [], notes: [] },
    { id: 'ml7', name: 'KWIKA', categoryId: 'cat9', price: 4.5, supplements: [], notes: [] },
    { id: 'ml8', name: 'KWIKA SALAMI', categoryId: 'cat9', price: 5, supplements: [], notes: [] },
    { id: 'ml9', name: 'SALAMI', categoryId: 'cat9', price: 3.5, supplements: [], notes: [] },
];

const doubleMlawis: Product[] = [
    { id: 'dml1', name: 'CHAWARMA', categoryId: 'cat10', price: 7, supplements: [], notes: [] },
    { id: 'dml2', name: 'ESCALOPE', categoryId: 'cat10', price: 7, supplements: [], notes: [] },
    { id: 'dml3', name: 'MIXTE', categoryId: 'cat10', price: 8, supplements: [], notes: [] },
    { id: 'dml4', name: 'SPECIAL', categoryId: 'cat10', price: 8.5, supplements: [], notes: [] },
    { id: 'dml5', name: 'THON', categoryId: 'cat10', price: 7, supplements: [], notes: [] },
    { id: 'dml6', name: 'JAMBON', categoryId: 'cat10', price: 6.5, supplements: [], notes: [] },
    { id: 'dml7', name: 'KWIKA', categoryId: 'cat10', price: 5, supplements: [], notes: [] },
    { id: 'dml8', name: 'KWIKA SALAMI', categoryId: 'cat10', price: 5.5, supplements: [], notes: [] },
    { id: 'dml9', name: 'SALAMI', categoryId: 'cat10', price: 4, supplements: [], notes: [] },
];

export const boissons: Product[] = [
    { id: 'drink1', name: 'EAU 0.5L', categoryId: 'cat11', price: 1.000, supplements: [], notes: [] },
    { id: 'drink2', name: 'EAU 1.5L', categoryId: 'cat11', price: 1.500, supplements: [], notes: [] },
    { id: 'drink3', name: 'BOGA BIDHA', categoryId: 'cat11', price: 2.000, supplements: [], notes: [] },
    { id: 'drink4', name: 'BOGA CIDRE', categoryId: 'cat11', price: 2.000, supplements: [], notes: [] },
    { id: 'drink5', name: 'BOGA MENTHE', categoryId: 'cat11', price: 2.000, supplements: [], notes: [] },
    { id: 'drink6', name: 'BOGA CITRON', categoryId: 'cat11', price: 2.000, supplements: [], notes: [] },
    { id: 'drink7', name: 'COCA', categoryId: 'cat11', price: 2.000, supplements: [], notes: [] },
    { id: 'drink8', name: 'COCA ZERO', categoryId: 'cat11', price: 2.000, supplements: [], notes: [] },
    { id: 'drink9', name: 'FANTA', categoryId: 'cat11', price: 2.000, supplements: [], notes: [] },
    { id: 'drink10', name: 'APLLA', categoryId: 'cat11', price: 2.000, supplements: [], notes: [] },
    { id: 'drink11', name: '7UP', categoryId: 'cat11', price: 2.000, supplements: [], notes: [] },
    { id: 'drink12', name: 'SPRITE', categoryId: 'cat11', price: 2.000, supplements: [], notes: [] },
    { id: 'drink13', name: 'SCHEPPES', categoryId: 'cat11', price: 2.000, supplements: [], notes: [] },
    { id: 'drink14', name: 'GAZOUZ', categoryId: 'cat11', price: 1.200, supplements: [], notes: [] },
    { id: 'drink15', name: 'VIVA CITRON', categoryId: 'cat11', price: 2.000, supplements: [], notes: [] },
    { id: 'drink16', name: 'VIVA PECHE', categoryId: 'cat11', price: 2.000, supplements: [], notes: [] },
    { id: 'drink17', name: 'PEPSI', categoryId: 'cat11', price: 2.000, supplements: [], notes: [] },
    { id: 'drink18', name: 'PEPSI ZERO', categoryId: 'cat11', price: 2.000, supplements: [], notes: [] },
];

export const gridProducts: (Product | null)[] = [
    ...pizzas,
    ...makloubs,
    ...baguettes,
    ...cornets,
    ...chamis,
    ...tacos,
    ...libanais,
    tabounas[0], tabounas[1], tabounas[2], ...mlawis,
    tabounas[3], tabounas[4], tabounas[5], ...doubleMlawis,
    ...boissons,
];

export type CategoryName =
  | 'PIZZA'
  | 'MAKLOUB'
  | 'BAGUETTE'
  | 'CORNET'
  | 'CHAMI'
  | 'TACOS'
  | 'LIBANAIS'
  | 'TABOUNA'
  | 'MLAWI'
  | 'D. MLAWI'
  | 'BOISSONS'
  | (string & {});

export type PrinterName = 'cuisine1' | 'cuisine2' | 'bar' | 'client';

export type PrintType = 'client' | PrinterName;

export interface Category {
  id: string;
  name: CategoryName;
  printer?: PrinterName;
  isOutOfStock?: boolean;
}

export interface TableStatus {
  id: string;
  name: string;
  isOccupied: boolean;
  lastOrderId?: string;
}

export interface Supplement {
  id: string;
  name: string;
  price: number;
  isOutOfStock?: boolean;
}

export interface Note {
  id: string;
  name: string;
}

export interface ProductSize {
    name: string;
    price: number;
}

export interface Product {
  id: string;
  name: string;
  price: number | Record<string, number>;
  categoryId: string;
  category?: string; // Support for raw data import
  kitchen?: string;  // Support for raw data import
  sizes?: ProductSize[];
  supplements: Supplement[];
  notes: Note[];
  printer?: PrinterName;
  isOutOfStock?: boolean;
}

export interface ProductWithCategory extends Product {
  categoryName: CategoryName;
  categoryIsOutOfStock?: boolean;
}

export interface OrderItemSupplement {
  supplement: Supplement;
  quantity: number;
}

export interface OrderItemNote {
  note: Note;
  quantity: number;
}

export interface OrderItem extends ProductWithCategory {
  instanceId: string;
  quantity: number;
  subtotal: number;
  supplements: OrderItemSupplement[];
  notes: OrderItemNote[];
  specialNotes?: string;
  size?: ProductSize;
}

export type OrderType = 'table' | 'takeaway' | 'delivery' | 'web';

export interface OrderInfo {
  tableNumber: string;
  clientName: string;
  phone: string;
  address: string;
  reservationTime?: string;
  sourceOrderId?: string;
  isExternalDriver?: boolean;
  driverId?: string;
  driverName?: string;
}

export interface SavedCustomer {
  clientName: string;
  phone: string;
  address: string;
}

export interface SavedOrder {
  id: string;
  orderNumber: number;
  date: string;
  items: OrderItem[];
  total: number;
  taxAmount?: number;
  orderType: OrderType;
  status: 'pending' | 'confirmed' | 'rejected';
  tableNumber?: string;
  clientName?: string;
  phone?: string;
  address?: string;
  reservationTime?: string;
  receivedAmount: number;
  change: number;
  paymentMethod?: string;
  isExternalDriver?: boolean;
  driverId?: string;
  driverName?: string;
}

export interface RestaurantSettings {
  restaurantName: string;
  address: string;
  phone: string;
  ticketFooter: string;
  publicAppUrl?: string;
  automaticPrinting?: boolean;
  enableDelivery?: boolean;
  hideOutOfStock?: boolean;
  activePrinters?: string[];
  currency?: string;
  deliveryFee?: number;
  taxRate?: number;
  enableTax?: boolean;
}

export type DriverType = 'internal' | 'external';

export interface Driver {
  id: string;
  name: string;
  phone: string;
  type: DriverType;
}

export interface PurchaseInvoice {
  id: string;
  date: string;
  supplier: string;
  amount: number;
  category: string;
  invoiceNumber?: string;
  note?: string;
}

export const PURCHASE_CATEGORIES = [
  'Marchandises / Ingrédients',
  'Loyer / Charges',
  'Électricité / Eau / Gaz',
  'Salaires / Personnel',
  'Équipement / Matériel',
  'Marketing / Publicité',
  'Entretien / Réparation',
  'Autres'
];
