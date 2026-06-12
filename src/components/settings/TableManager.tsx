'use client';

import React, { useState, useEffect } from 'react';
import { usePos } from '@/hooks/usePos';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Plus, Trash2, Power, LayoutGrid } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useKeyboard } from '@/contexts/KeyboardContext';

const TableManager = () => {
  const { tables, addTable, deleteTable, toggleTableStatus } = usePos();
  const { openKeyboard } = useKeyboard();
  const [newTableName, setNewTableName] = useState('');
  const [isInitializing, setIsInitializing] = useState(false);

  // Ajout automatique des 50 tables manquantes (par ordre numérique)
  useEffect(() => {
    const initializeTables = async () => {
      if (isInitializing) return;
      setIsInitializing(true);

      // Noms existants
      const existingNames = new Set(tables.map(t => t.name));
      const missingTables = [];

      for (let i = 1; i <= 50; i++) {
        const name = `Table ${i}`;
        if (!existingNames.has(name)) {
          missingTables.push(name);
        }
      }

      // Ajout des tables manquantes (une par une, mais sans bloquer l'UI)
      for (const name of missingTables) {
        await addTable(name);
      }

      setIsInitializing(false);
    };

    if (tables.length < 50 && !isInitializing) {
      initializeTables();
    }
  }, [tables, addTable, isInitializing]);

  // Tri des tables par ordre numérique (Table 1, Table 2, ..., Table 50)
  const sortedTables = [...tables].sort((a, b) => {
    const numA = parseInt(a.name.replace(/\D/g, ''), 10);
    const numB = parseInt(b.name.replace(/\D/g, ''), 10);
    return numA - numB;
  });

  const handleAddTable = () => {
    if (newTableName.trim()) {
      addTable(newTableName.trim());
      setNewTableName('');
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="bg-white p-3 rounded-xl shadow-sm border flex items-center gap-2 max-w-md">
        <Input
          placeholder="NOM DE LA TABLE (ex: Table 1)..."
          value={newTableName}
          readOnly
          onClick={() => openKeyboard({
            initialValue: newTableName,
            label: "Nom de la table",
            onFinalValue: setNewTableName
          })}
          className="bg-slate-50 border-0 h-12"
        />
        <Button size="lg" className="h-12 bg-blue-600 hover:bg-blue-700" onClick={handleAddTable}>
          <Plus />
        </Button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {sortedTables.map((table) => (
          <Card 
            key={table.id}
            className={cn(
              "relative overflow-hidden transition-all border-2",
              table.isOccupied ? "border-red-200 bg-red-50" : "border-green-100 bg-white"
            )}
          >
            <CardContent className="p-4 flex flex-col items-center justify-center text-center gap-2">
              <LayoutGrid size={24} className={table.isOccupied ? "text-red-400" : "text-green-400"} />
              <h3 className="font-bold uppercase text-slate-800 text-sm">{table.name}</h3>
              <p className={cn(
                "text-[10px] font-black uppercase px-2 py-0.5 rounded-full",
                table.isOccupied ? "bg-red-600 text-white" : "bg-green-100 text-green-700"
              )}>
                {table.isOccupied ? "OCCUPÉE" : "LIBRE"}
              </p>
              
              <div className="flex gap-1 mt-2">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={() => toggleTableStatus(table.id)}
                  className={table.isOccupied ? "text-red-600 hover:bg-red-100" : "text-green-600 hover:bg-green-100"}
                >
                  <Power size={18} />
                </Button>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={() => deleteTable(table.id)}
                  className="text-slate-400 hover:text-red-600 hover:bg-red-50"
                >
                  <Trash2 size={18} />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      
      {tables.length === 0 && (
        <div className="text-center py-12 text-muted-foreground border-2 border-dashed rounded-xl">
          Aucune table configurée. Ajoutez vos tables pour permettre aux clients de les sélectionner.
        </div>
      )}
    </div>
  );
};

export default TableManager;