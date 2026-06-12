
'use client';

import React, { useState } from 'react';
import { usePos } from '@/hooks/usePos';
import type { Category, CategoryName } from '@/lib/types';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Trash2, Edit2, Power } from 'lucide-react';
import CategoryFormModal from '@/components/pos/CategoryFormModal';
import { cn } from '@/lib/utils';

const getCategoryIndicatorColor = (categoryName: CategoryName) => {
  switch (categoryName?.toUpperCase()) {
    case 'PIZZA': return 'bg-[#0022ff]';
    case 'MAKLOUB': return 'bg-[#facc15]';
    case 'BAGUETTE': return 'bg-[#f472b6]';
    case 'CORNET': return 'bg-[#a3e635]';
    case 'CHAMI': return 'bg-[#fb923c]';
    case 'TACOS': return 'bg-[#ef4444]';
    case 'LIBANAIS': return 'bg-[#a855f7]';
    case 'TABOUNA': return 'bg-[#2dd4bf]';
    case 'MLAWI': return 'bg-[#22c55e]';
    case 'D. MLAWI': return 'bg-[#2563eb]';
    case 'BOISSONS': return 'bg-[#cbd5e1]';
    default: return 'bg-gray-400';
  }
};

const CategoryManager = () => {
  const { categories, addCategory, updateCategory, deleteCategory, toggleCategoryStock } = usePos();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAlertOpen, setIsAlertOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<Category | undefined>(undefined);
  const [categoryToDelete, setCategoryToDelete] = useState<string | null>(null);

  const handleOpenModal = (category?: Category) => {
    setSelectedCategory(category);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedCategory(undefined);
  };

  const handleSaveCategory = (data: { name: Category['name'], printer?: Category['printer'] }) => {
    if (selectedCategory) {
      updateCategory({ ...selectedCategory, ...data });
    } else {
      addCategory(data);
    }
  };

  const handleDeleteClick = (e: React.MouseEvent, categoryId: string) => {
    e.stopPropagation();
    setCategoryToDelete(categoryId);
    setIsAlertOpen(true);
  };

  const confirmDelete = () => {
    if (categoryToDelete) {
      deleteCategory(categoryToDelete);
    }
    setIsAlertOpen(false);
    setCategoryToDelete(null);
  };

  return (
    <div className="p-6 pb-24">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((category) => (
          <div
            key={category.id}
            className={cn(
              "bg-white rounded-xl shadow-sm border p-3 flex items-center justify-between transition-all",
              category.isOutOfStock && "border-red-200 bg-red-50/30"
            )}
          >
            <div className="flex items-center gap-3 overflow-hidden">
                <div className={cn(
                    "w-10 h-10 rounded-lg shrink-0", 
                    getCategoryIndicatorColor(category.name),
                    category.isOutOfStock && "grayscale opacity-50"
                )}></div>
                <div className="flex flex-col">
                    <div className="flex items-center gap-2">
                        <h3 className={cn("text-[15px] font-[900] uppercase text-black", category.isOutOfStock && "text-red-700")}>
                            {category.name}
                        </h3>
                        {category.isOutOfStock && (
                            <span className="text-[9px] bg-red-600 text-white px-1.5 py-0.5 rounded-full font-black uppercase tracking-tighter shadow-sm animate-pulse">
                                ÉPUISÉ
                            </span>
                        )}
                    </div>
                    <p className="text-xs text-slate-400 font-semibold uppercase">{category.printer || 'N/A'}</p>
                </div>
            </div>
            <div className="flex items-center gap-1">
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => toggleCategoryStock(category.id)}
                    className={cn("hover:bg-opacity-20", category.isOutOfStock ? "text-red-600 hover:bg-red-100" : "text-green-500 hover:bg-green-100")}
                    >
                    <Power size={20} />
                </Button>
                <Button variant="ghost" size="icon" className="text-slate-400 hover:text-blue-600 hover:bg-blue-50" onClick={() => handleOpenModal(category)}>
                    <Edit2 size={20} />
                </Button>
                <Button variant="ghost" size="icon" className="text-slate-400 hover:text-red-600 hover:bg-red-50" onClick={(e) => handleDeleteClick(e, category.id)}>
                    <Trash2 size={20} />
                </Button>
            </div>
          </div>
        ))}
      </div>

      <CategoryFormModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onSave={handleSaveCategory}
        category={selectedCategory}
      />

      <AlertDialog open={isAlertOpen} onOpenChange={setIsAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Êtes-vous sûr ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action est irréversible. La suppression d'une catégorie n'est possible que si aucun produit n'y est associé.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive hover:bg-destructive/90">
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default CategoryManager;
