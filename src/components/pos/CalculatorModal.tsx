"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

interface CalculatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSetValue: (value: string) => void;
  initialValue: string;
}

export function CalculatorModal({ isOpen, onClose, onSetValue, initialValue }: CalculatorModalProps) {
  const [currentValue, setCurrentValue] = React.useState('0');

  React.useEffect(() => {
    if (isOpen) {
      setCurrentValue(initialValue || '0');
    }
  }, [isOpen, initialValue]);

  const handleChange = (newValue: string) => {
    setCurrentValue(newValue);
    onSetValue(newValue);
  };

  const handleInput = (char: string) => {
    if (char === '.' && currentValue.includes('.')) return;
    const newValue = (currentValue === '0' && char !== '.') ? char : currentValue + char;
    handleChange(newValue);
  };

  const handleQuickSet = (amount: number) => {
    handleChange(String(amount));
    onClose();
  };

  const handleClear = () => {
    handleChange('0');
  };

  const handleBackspace = () => {
    const newValue = currentValue.length > 1 ? currentValue.slice(0, -1) : '0';
    handleChange(newValue);
  };

  const handleConfirm = () => {
    onClose();
  };

  const buttons = [
    { label: '20', type: 'quick', action: () => handleQuickSet(20) },
    { label: '30', type: 'quick', action: () => handleQuickSet(30) },
    { label: '40', type: 'quick', action: () => handleQuickSet(40) },
    { label: '50', type: 'quick', action: () => handleQuickSet(50) },
    { label: 'OK', type: 'op', action: handleConfirm },
    { label: '10', type: 'quick', action: () => handleQuickSet(10) },
    { label: '7', type: 'num', action: () => handleInput('7') },
    { label: '8', type: 'num', action: () => handleInput('8') },
    { label: '9', type: 'num', action: () => handleInput('9') },
    { label: '-', type: 'op', disabled: true },
    { label: '5', type: 'quick', action: () => handleQuickSet(5) },
    { label: '4', type: 'num', action: () => handleInput('4') },
    { label: '5', type: 'num', action: () => handleInput('5') },
    { label: '6', type: 'num', action: () => handleInput('6') },
    { label: '+', type: 'op', disabled: true },
    { label: 'C', type: 'num', action: handleClear },
    { label: '1', type: 'num', action: () => handleInput('1') },
    { label: '2', type: 'num', action: () => handleInput('2') },
    { label: '3', type: 'num', action: () => handleInput('3') },
    { label: '=', type: 'op', disabled: true },
    { label: '0', type: 'num', action: () => handleInput('0') },
    { label: '00', type: 'num', action: () => handleInput('00') },
    { label: '.', type: 'num', action: () => handleInput('.') },
    { label: '000', type: 'num', action: () => handleInput('000') },
    { label: '<', type: 'op', action: handleBackspace },
  ];

  const getButtonClass = (type: string) => {
    const base = "h-16 text-2xl font-bold rounded-lg shadow-md border-0";
    switch (type) {
      case 'quick': return cn(base, "bg-cyan-600 text-white hover:bg-cyan-700");
      case 'num': return cn(base, "bg-cyan-400 text-black hover:bg-cyan-500");
      case 'op': return cn(base, "bg-blue-800 text-white hover:bg-blue-900 disabled:opacity-50");
      default: return base;
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md bg-blue-900 border-blue-800 p-4 rounded-lg">
        <DialogHeader className="sr-only">
          <DialogTitle>Calculatrice</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          <div className="bg-blue-800/80 text-white text-right text-6xl font-mono p-4 rounded-lg h-24 flex items-center justify-end overflow-x-auto">
            <span>{currentValue}</span>
          </div>
          <div className="grid grid-cols-5 gap-2">
            {buttons.map((btn, index) => (
              <Button
                key={index}
                className={getButtonClass(btn.type)}
                onClick={btn.action}
                disabled={btn.disabled}
              >
                {btn.label}
              </Button>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
