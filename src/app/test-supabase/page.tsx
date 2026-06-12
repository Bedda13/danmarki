'use client';

import { supabase } from '@/lib/supabase';
import { useState } from 'react';

export default function TestSupabase() {
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);

  const testConnection = async () => {
    setLoading(true);
    setResult('Test en cours...');
    
    try {
      // Test d'insertion
      const { data, error } = await supabase
        .from('commandes_en_ligne')
        .insert([{
          client_nom: 'Test Client',
          client_telephone: '12345678',
          produits: [{ nom: 'Test Pizza', quantite: 1, prix: 12.5 }],
          total: 12.5,
          type_commande: 'test',
          source: 'test'
        }])
        .select();

      if (error) throw error;
      
      setResult(`✅ Succès! Commande ajoutée avec ID: ${data[0].id}`);
      
      // Récupérer les commandes
      const { data: orders } = await supabase
        .from('commandes_en_ligne')
        .select('*')
        .order('created_at', { ascending: false });
      
      console.log('Commandes dans Supabase:', orders);
      
    } catch (err: any) {
      console.error('Erreur:', err);
      setResult(`❌ Erreur: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Test Supabase</h1>
      <button 
        onClick={testConnection} 
        disabled={loading}
        className="bg-blue-600 text-white px-4 py-2 rounded disabled:opacity-50"
      >
        {loading ? "Test en cours..." : "Tester Supabase"}
      </button>
      <pre className="mt-4 p-4 bg-gray-100 rounded whitespace-pre-wrap">
        {result}
      </pre>
    </div>
  );
}