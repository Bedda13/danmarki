
'use client';

import React, { useState } from 'react';
import { usePos } from '@/hooks/usePos';
import type { Note } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Trash2, Edit2 } from 'lucide-react';
import NoteFormModal from './NoteFormModal';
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
import { useKeyboard } from '@/contexts/KeyboardContext';
import { useToast } from '@/hooks/use-toast';

const NoteManager = () => {
  const { notes, addNote, deleteNote } = usePos();
  const { toast } = useToast();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAlertOpen, setIsAlertOpen] = useState(false);
  const [selectedNote, setSelectedNote] = useState<Note | undefined>(undefined);
  const [noteToDelete, setNoteToDelete] = useState<string | null>(null);

  const [newNoteName, setNewNoteName] = useState('');
  const { openKeyboard } = useKeyboard();

  const handleOpenModal = (note?: Note) => {
    setSelectedNote(note);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedNote(undefined);
  };

  const handleDeleteClick = (e: React.MouseEvent, noteId: string) => {
    e.stopPropagation();
    setNoteToDelete(noteId);
    setIsAlertOpen(true);
  };

  const confirmDelete = () => {
    if (noteToDelete) {
      deleteNote(noteToDelete);
    }
    setIsAlertOpen(false);
    setNoteToDelete(null);
  };
  
  const handleAddNote = () => {
    const name = newNoteName.trim();
    if (!name || name.length < 2) {
      toast({ title: 'Erreur', description: 'Le nom de la note est requis.', variant: 'destructive' });
      return;
    }
    addNote({ name });
    setNewNoteName('');
  };

  return (
    <div className="p-6 space-y-6">
      <div className="bg-white p-3 rounded-xl shadow-sm border flex items-center gap-2">
        <Input
          placeholder="TEXTE DE LA NOTE..."
          className="bg-slate-50 border-0 h-12 text-base"
          value={newNoteName}
          readOnly
          onClick={() => openKeyboard({
            initialValue: newNoteName,
            label: "Texte de la note",
            onFinalValue: setNewNoteName
          })}
        />
        <Button size="lg" className="h-12 bg-blue-600 hover:bg-blue-700" onClick={handleAddNote}>
          <Plus />
        </Button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {notes.map((note) => (
          <div
            key={note.id}
            className="bg-white rounded-xl shadow-sm border p-3 flex items-center justify-between transition-all"
          >
            <h3 className="font-bold uppercase text-slate-800">{note.name}</h3>
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="icon" className="text-slate-400 hover:text-blue-600 hover:bg-blue-50" onClick={() => handleOpenModal(note)}>
                <Edit2 size={20} />
              </Button>
              <Button variant="ghost" size="icon" className="text-slate-400 hover:text-red-600 hover:bg-red-50" onClick={(e) => handleDeleteClick(e, note.id)}>
                <Trash2 size={20} />
              </Button>
            </div>
          </div>
        ))}
      </div>

      <NoteFormModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        note={selectedNote}
      />

       <AlertDialog open={isAlertOpen} onOpenChange={setIsAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Êtes-vous sûr ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action est irréversible et supprimera définitivement la note.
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

export default NoteManager;
