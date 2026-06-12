'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

export default function CommandesPage() {
  const [commandes, setCommandes] = useState([]);

  useEffect(() => {
    chargerCommandes();
  }, []);

  const chargerCommandes = async () => {
    const { data } = await supabase
      .from('commandes')
      .select('*')
      .order('created_at', { ascending: false });
    
    setCommandes(data || []);
  };

  const mettreAJourStatut = async (id: number, statut: string) => {
    await supabase
      .from('commandes')
      .update({ statut })
      .eq('id', id);
    
    chargerCommandes();
  };

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Commandes en ligne</h1>
      
      {commandes.map((commande: any) => (
        <div key={commande.id} className="border p-4 mb-2 rounded">
          <div className="flex justify-between">
            <div>
              <p className="font-bold">{commande.client_nom}</p>
              <p>{commande.client_telephone}</p>
              <p>Total: {commande.total} TND</p>
              <p>Statut: {commande.statut}</p>
            </div>
            <div className="flex gap-2">
              <button 
                onClick={() => mettreAJourStatut(commande.id, 'confirmée')}
                className="bg-green-500 text-white px-3 py-1 rounded"
              >
                Confirmer
              </button>
              <button 
                onClick={() => mettreAJourStatut(commande.id, 'refusée')}
                className="bg-red-500 text-white px-3 py-1 rounded"
              >
                Refuser
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}