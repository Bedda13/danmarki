// src/lib/commandesStore.ts

export interface Commande {
  id: string;
  client: {
    nom: string;
    telephone: string;
    adresse?: string;
    table?: string;
  };
  produits: any[];
  total: number;
  type: 'table' | 'takeaway' | 'delivery';
  statut: 'en_attente' | 'confirmee' | 'refusee';
  date: string;
  source: 'client' | 'driver';
}

// Stockage
let commandes: Commande[] = [];
let listeners: (() => void)[] = [];

// Charger depuis localStorage au démarrage
if (typeof window !== 'undefined') {
  const saved = localStorage.getItem('commandes_pos');
  if (saved) {
    try {
      commandes = JSON.parse(saved);
    } catch (e) {}
  }
}

// Sauvegarder dans localStorage
const saveToLocalStorage = () => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('commandes_pos', JSON.stringify(commandes));
    // Déclencher un événement pour informer les autres onglets
    window.dispatchEvent(new Event('storage'));
  }
};

// Notifier les écouteurs
const notifyListeners = () => {
  listeners.forEach(listener => listener());
  saveToLocalStorage();
};

export const commandesStore = {
  // Obtenir toutes les commandes
  getCommandes: (): Commande[] => [...commandes],
  
  // Obtenir les commandes en attente
  getCommandesEnAttente: (): Commande[] => commandes.filter(c => c.statut === 'en_attente'),
  
  // Ajouter une commande
  ajouterCommande: (commande: Omit<Commande, 'statut'>): string => {
    const newCommande: Commande = {
      ...commande,
      statut: 'en_attente'
    };
    commandes = [newCommande, ...commandes];
    notifyListeners();
    console.log('📦 Nouvelle commande ajoutée:', newCommande);
    return newCommande.id;
  },
  
  // Mettre à jour le statut
  updateStatut: (id: string, statut: 'en_attente' | 'confirmee' | 'refusee') => {
    commandes = commandes.map(c => 
      c.id === id ? { ...c, statut } : c
    );
    notifyListeners();
  },
  
  // Supprimer une commande
  supprimerCommande: (id: string) => {
    commandes = commandes.filter(c => c.id !== id);
    notifyListeners();
  },
  
  // Écouter les changements
  subscribe: (callback: () => void) => {
    listeners.push(callback);
    return () => {
      listeners = listeners.filter(cb => cb !== callback);
    };
  }
};