'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { RestaurantLogo } from '@/components/pos/RestaurantLogo';
import { Lock, Mail } from 'lucide-react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    // Identifiants par défaut
    if (email === 'admin@danmarki.com' && password === 'admin') {
      localStorage.setItem('user', JSON.stringify({ email, role: 'admin', name: 'Administrateur' }));
      toast({ 
        title: "✅ Connexion réussie", 
        description: "Bienvenue dans l'interface POS",
        variant: "default" 
      });
      // Redirection vers le POS
      router.push('/pos');
    } else {
      toast({ 
        title: "❌ Erreur de connexion", 
        description: "Email ou mot de passe incorrect", 
        variant: "destructive" 
      });
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-primary flex items-center justify-center p-4">
      <Card className="max-w-md w-full shadow-2xl border-0">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <RestaurantLogo className="h-20 w-20" />
          </div>
          <CardTitle className="text-2xl font-black uppercase tracking-tighter">
            Connexion Administration
          </CardTitle>
          <p className="text-xs text-muted-foreground font-bold uppercase mt-2">
            Point de Vente - DANMARKI
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="email"
                  placeholder="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 h-12 font-medium"
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="password"
                  placeholder="Mot de passe"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 h-12 font-medium"
                  required
                />
              </div>
            </div>
            <Button 
              type="submit" 
              className="w-full h-12 text-base font-black uppercase bg-blue-600 hover:bg-blue-700"
              disabled={loading}
            >
              {loading ? "Connexion..." : "Se connecter au POS"}
            </Button>
          </form>
          <div className="mt-6 p-3 bg-amber-50 rounded-lg border border-amber-200">
            <p className="text-[10px] font-black uppercase text-amber-700 text-center">
              Identifiants de démonstration
            </p>
            <p className="text-[9px] font-mono text-center text-amber-600 mt-1">
              admin@danmarki.com / admin
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}