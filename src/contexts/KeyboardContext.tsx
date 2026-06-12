'use client';

import * as React from 'react';
import { KeyboardDialog } from '@/components/pos/KeyboardDialog';

type KeyboardConfigOptions = {
  initialValue: string;
  onValueChange?: (value: string) => void;
  onFinalValue?: (value: string) => void;
  label: string;
  as?: 'input' | 'textarea';
}

interface KeyboardContextType {
  openKeyboard: (config: KeyboardConfigOptions) => void;
  closeKeyboard: () => void;
}

export const KeyboardContext = React.createContext<KeyboardContextType | null>(null);

export const KeyboardProvider = ({ children }: { children: React.ReactNode }) => {
  const [isOpen, setIsOpen] = React.useState(false);
  const [config, setConfig] = React.useState<KeyboardConfigOptions | null>(null);

  const openKeyboard = (newConfig: KeyboardConfigOptions) => {
    setConfig(newConfig);
    setIsOpen(true);
  };

  const closeKeyboard = React.useCallback(() => {
    setIsOpen(false);
    // Setting config to null after a delay to allow for fade-out animation
    setTimeout(() => setConfig(null), 300);
  }, []);

  return (
    <KeyboardContext.Provider value={{ openKeyboard, closeKeyboard }}>
      {children}
      <KeyboardDialog 
        isOpen={isOpen}
        onClose={closeKeyboard}
        config={config}
      />
    </KeyboardContext.Provider>
  );
};

export const useKeyboard = () => {
  const context = React.useContext(KeyboardContext);
  if (!context) {
    throw new Error('useKeyboard must be used within a KeyboardProvider');
  }
  return context;
};