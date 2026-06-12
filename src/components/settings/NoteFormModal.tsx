
"use client";

import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { Note } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { usePos } from '@/hooks/usePos';
import { useKeyboard } from '@/contexts/KeyboardContext';

const noteSchema = z.object({
  name: z.string().min(2, "Le nom de la note est requis.").transform(val => val.toUpperCase()),
});

type NoteFormData = z.infer<typeof noteSchema>;

interface NoteFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  note?: Note;
}

const NoteFormModal = ({ isOpen, onClose, note }: NoteFormModalProps) => {
  const { addNote, updateNote } = usePos();
  const { openKeyboard } = useKeyboard();

  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm<NoteFormData>({
    resolver: zodResolver(noteSchema),
  });

  const nameValue = watch('name');

  useEffect(() => {
    if (isOpen) {
      reset({
        name: note?.name || '',
      });
    }
  }, [isOpen, note, reset]);

  const onSubmit = (data: NoteFormData) => {
    if (note) {
      updateNote({ ...note, ...data });
    } else {
      addNote(data);
    }
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{note ? 'Modifier la note' : 'Ajouter une note'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Texte de la note</Label>
            <Input 
                id="name" 
                {...register('name')} 
                placeholder="Ex: SANS OIGNON" 
                readOnly
                value={nameValue}
                onClick={() => openKeyboard({
                    initialValue: nameValue,
                    label: "Texte de la note",
                    onFinalValue: (value) => setValue('name', value)
                })}
                className="cursor-pointer"
            />
            {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="secondary">Annuler</Button>
            </DialogClose>
            <Button type="submit">Enregistrer</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default NoteFormModal;
