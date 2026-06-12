// Fichier central pour stocker les commandes
export interface Commande {
  id: string;
  client: { nom: string; telephone: string; adresse?: string };
  produits: any[];
  total: number;
  type: string;
  statut: 'en_attente' | 'confirmee' | 'refusee';
  date: string;
}

// Stockage global (partagé entre toutes les pages)
let commandesGlobales: Commande[] = [];

// Écouter les changements
let listeners: (() => void)[] = [];

export const commandesStore = {
  getCommandes: () => commandesGlobales,
  
  ajouterCommande: (commande: Commande) => {
    commandesGlobales = [commande, ...commandesGlobales];
    listeners.forEach(listener => listener());
    console.log('📦 Nouvelle commande:', commande);
    return commande.id;
  },
  
  mettreAJourStatut: (id: string, statut: 'en_attente' | 'confirmee' | 'refusee') => {
    commandesGlobales = commandesGlobales.map(c => 
      c.id === id ? { ...c, statut } : c
    );
    listeners.forEach(listener => listener());
  },
  
  subscribe: (callback: () => void) => {
    listeners.push(callback);
    return () => {
      listeners = listeners.filter(cb => cb !== callback);
    };
  }
};