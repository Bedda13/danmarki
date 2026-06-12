"use client";

import React, { useState, useEffect, useRef, memo } from 'react';
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ChevronsUp, DeleteIcon, XIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

const Keyboard = memo(({ 
    onConfirm,
    value,
    setValue,
}: { 
    onConfirm: () => void,
    value: string,
    setValue: (value: string | ((prev: string) => string)) => void,
}) => {
    const [capsLock, setCapsLock] = useState(true);

    const handleKeyClick = (key: string) => {
        if (key === 'backspace') {
            setValue(v => v.slice(0, -1));
        } else if (key === 'space') {
            setValue(v => v + ' ');
        } else if (key === 'C') {
            setValue('');
        } else if (key === '.' && value.includes('.')) {
            return;
        } else {
          const char = capsLock && key.length === 1 ? key.toUpperCase() : key.toLowerCase();
          setValue(v => v + char);
        }
    };
    
    const handleNumpadKeyClick = (key: string) => {
        if (key === 'backspace') {
            setValue(v => v.slice(0, -1));
        } else if (key === 'C') {
            setValue('');
        } else if (key === '.' && value.includes('.')) {
            return;
        } else {
            setValue(v => v + key);
        }
    }

    const symbolKeys1 = ['&', 'é', '"', '\'', '(', '-', 'è', '_', 'ç', 'à'];
    const symbolKeys2 = [')', '=', '+', '@', 'X', '€', '%', '*', '!', '?'];
    const firstRowKeys = 'azertyuiop'.split('');
    const secondRowKeys = 'qsdfghjklm'.split('');
    const thirdRowKeys = 'wxcvbn'.split('');

    const calcKeys = [
        { label: '7', action: () => handleNumpadKeyClick('7') },
        { label: '8', action: () => handleNumpadKeyClick('8') },
        { label: '9', action: () => handleNumpadKeyClick('9') },
        { label: '4', action: () => handleNumpadKeyClick('4') },
        { label: '5', action: () => handleNumpadKeyClick('5') },
        { label: '6', action: () => handleNumpadKeyClick('6') },
        { label: '1', action: () => handleNumpadKeyClick('1') },
        { label: '2', action: () => handleNumpadKeyClick('2') },
        { label: '3', action: () => handleNumpadKeyClick('3') },
        { label: '0', action: () => handleNumpadKeyClick('0') },
        { label: '.', action: () => handleNumpadKeyClick('.') },
        { label: 'C', action: () => handleNumpadKeyClick('C') },
    ];

    return (
        <div className="flex gap-2 p-3 pb-24 bg-gray-900/95 backdrop-blur-sm rounded-t-2xl border-t border-cyan-500/30 shadow-[0_-20px_60px_rgba(0,0,0,0.3)]">
            {/* PARTIE GAUCHE - CLAVIER ALPHABÉTIQUE */}
            <div className="flex-1 grid grid-rows-5 gap-2">
                {/* Ligne des symboles 1 */}
                <div className="grid grid-cols-10 gap-2">
                    {symbolKeys1.map(key => (
                        <Button 
                            key={key} 
                            className="h-14 text-xl font-bold bg-cyan-600 hover:bg-cyan-700 text-white shadow-md rounded-xl p-0 transition-all active:scale-95" 
                            onClick={() => handleKeyClick(key)}
                        >
                            {key}
                        </Button>
                    ))}
                </div>
                
                {/* Ligne des symboles 2 */}
                <div className="grid grid-cols-10 gap-2">
                    {symbolKeys2.map(key => (
                        <Button 
                            key={key} 
                            className="h-14 text-xl font-bold bg-cyan-600 hover:bg-cyan-700 text-white shadow-md rounded-xl p-0 transition-all active:scale-95" 
                            onClick={() => handleKeyClick(key)}
                        >
                            {key}
                        </Button>
                    ))}
                </div>
                
                {/* Ligne AZERTYUIOP */}
                <div className="grid grid-cols-10 gap-2">
                    {firstRowKeys.map(key => (
                        <Button 
                            key={key} 
                            className="h-14 text-2xl font-bold bg-cyan-500 hover:bg-cyan-600 text-white shadow-md rounded-xl p-0 transition-all active:scale-95" 
                            onClick={() => handleKeyClick(key)}
                        >
                            {capsLock ? key.toUpperCase() : key.toLowerCase()}
                        </Button>
                    ))}
                </div>
                
                {/* Ligne QSDFGHJKL */}
                <div className="grid grid-cols-10 gap-2">
                    <div className="col-span-10 flex gap-2 justify-center">
                      {secondRowKeys.map(key => (
                          <Button 
                              key={key} 
                              className="h-14 text-2xl font-bold bg-cyan-500 hover:bg-cyan-600 text-white shadow-md rounded-xl flex-1 p-0 transition-all active:scale-95" 
                              onClick={() => handleKeyClick(key)}
                          >
                              {capsLock ? key.toUpperCase() : key.toLowerCase()}
                          </Button>
                      ))}
                    </div>
                </div>
                
                {/* Ligne WXCVBN + Espace */}
                <div className="grid grid-cols-10 gap-2">
                    <Button 
                        className={cn(
                            "h-14 text-lg font-bold transition-all rounded-xl shadow-md active:scale-95 p-0",
                            capsLock ? "bg-cyan-700 text-white" : "bg-cyan-600 text-white hover:bg-cyan-700"
                        )} 
                        onClick={() => setCapsLock(!capsLock)}
                    >
                        <ChevronsUp size={22} />
                    </Button>
                    {thirdRowKeys.map(key => (
                        <Button 
                            key={key} 
                            className="h-14 text-2xl font-bold bg-cyan-500 hover:bg-cyan-600 text-white shadow-md rounded-xl p-0 transition-all active:scale-95" 
                            onClick={() => handleKeyClick(key)}
                        >
                            {capsLock ? key.toUpperCase() : key.toLowerCase()}
                        </Button>
                    ))}
                    <Button 
                        className="h-14 text-xl font-bold bg-cyan-500 hover:bg-cyan-600 text-white shadow-md rounded-xl p-0 transition-all active:scale-95" 
                        onClick={() => handleKeyClick(',')}
                    >
                        ,
                    </Button>
                    <Button 
                        className="h-14 text-sm font-bold bg-cyan-700 hover:bg-cyan-800 text-white shadow-md rounded-xl col-span-2 uppercase tracking-tighter p-0 transition-all active:scale-95" 
                        onClick={() => handleKeyClick('space')}
                    >
                        ESPACE
                    </Button>
                </div>
            </div>
            
            {/* PARTIE DROITE - PAVÉ NUMÉRIQUE */}
            <div className="w-64 flex flex-col gap-2">
                <div className="grid grid-cols-3 grid-rows-4 gap-2 flex-1">
                    {calcKeys.map((btn, index) => (
                        <Button 
                            key={index} 
                            className={cn(
                                "h-16 text-2xl font-bold rounded-xl shadow-md transition-all active:scale-95 p-0",
                                btn.label === 'C' ? "bg-red-600 hover:bg-red-700 text-white" : "bg-cyan-400 text-black hover:bg-cyan-500"
                            )} 
                            onClick={btn.action}
                        >
                            {btn.label}
                        </Button>
                    ))}
                </div>
                <div className="flex gap-2 h-14">
                    <Button 
                        className="h-full bg-cyan-700 hover:bg-cyan-800 text-white rounded-xl shadow-md transition-all active:scale-95 basis-1/3 p-0" 
                        onClick={() => handleNumpadKeyClick('backspace')}
                    >
                        <DeleteIcon size={22}/>
                    </Button>
                    <Button 
                        className="h-full bg-emerald-600 hover:bg-emerald-700 text-white font-black uppercase text-sm tracking-tighter rounded-xl shadow-md transition-all active:scale-95 flex-1 p-0" 
                        onClick={onConfirm}
                    >
                        VALIDER
                    </Button>
                </div>
            </div>
        </div>
    );
});

Keyboard.displayName = "Keyboard";

interface KeyboardDialogProps {
    isOpen: boolean;
    onClose: () => void;
    config: {
        initialValue: string;
        onValueChange?: (value: string) => void;
        onFinalValue?: (value: string) => void;
        label: string;
        as?: 'input' | 'textarea';
    } | null;
}

export const KeyboardDialog: React.FC<KeyboardDialogProps> = ({ isOpen, onClose, config }) => {
    const [currentValue, setCurrentValue] = useState('');
    const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);
    const activeLabelRef = useRef<string | null>(null);

    useEffect(() => {
        if (isOpen && config) {
            if (activeLabelRef.current !== config.label) {
                setCurrentValue(config.initialValue);
                activeLabelRef.current = config.label;
            }
            setTimeout(() => {
                inputRef.current?.focus();
                if(inputRef.current) {
                    const len = inputRef.current.value.length;
                    inputRef.current.setSelectionRange(len, len);
                }
            }, 100);
        } else if (!isOpen) {
            activeLabelRef.current = null;
        }
    }, [isOpen, config]);

    const handleValueChange = (newValue: string | ((prev: string) => string)) => {
        const updatedValue = typeof newValue === 'function' ? newValue(currentValue) : newValue;
        setCurrentValue(updatedValue);
        if (config?.onValueChange) config.onValueChange(updatedValue);
    };
    
    if (!config) return null;

    const handleConfirm = () => {
        if (config.onFinalValue) config.onFinalValue(currentValue);
        onClose();
    };

    const InputComponent = config.as === 'textarea' ? Textarea : Input;

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent 
                className="bottom-0 top-auto translate-y-0 w-full max-w-7xl mx-auto p-0 flex flex-col gap-0 border-0 bg-transparent shadow-none overflow-hidden rounded-t-2xl" 
                isTransparent={true} 
                hideCloseButton={true}
            >
                <DialogTitle className="sr-only">{config.label}</DialogTitle>
                
                {/* Zone de saisie */}
                <div className="p-3 rounded-t-2xl bg-gray-900 border-t border-x border-cyan-500/30 relative">
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 z-10">
                        <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-10 w-10 text-cyan-400 hover:text-cyan-300 hover:bg-cyan-950/50 rounded-xl" 
                            onClick={onClose}
                        >
                            <XIcon size={22} />
                        </Button>
                    </div>
                    <InputComponent
                        ref={inputRef as any}
                        value={currentValue}
                        placeholder={config.label.toUpperCase()}
                        onChange={(e: any) => handleValueChange(e.target.value)}
                        className="text-xl h-14 font-black border-2 border-cyan-500/50 focus-visible:ring-cyan-500 bg-gray-800 text-white pr-14 uppercase italic shadow-inner rounded-xl placeholder:text-cyan-400/50"
                    />
                </div>
                
                {/* Clavier */}
                <div className="mt-auto">
                    <Keyboard onConfirm={handleConfirm} value={currentValue} setValue={handleValueChange} />
                </div>
            </DialogContent>
        </Dialog>
    )
}