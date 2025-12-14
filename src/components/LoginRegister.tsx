import { useState, useEffect } from 'react';
import api from '../services/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Lock, Mail, User, Heart } from 'lucide-react';

export type AuthMode = 'login' | 'register';

export interface LoginSuccessPayload {
  name: string;
  email: string;
  id?: number | null;
  mode: AuthMode;
}

interface LoginRegisterProps {
  onLogin: (payload: LoginSuccessPayload) => void;
}

export function LoginRegister({ onLogin }: LoginRegisterProps) {
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [registerName, setRegisterName] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');

  // Ensure fields start empty and help prevent browser autofill
  // Clear any prefilled values on mount and disable autocomplete on forms/inputs
  useEffect(() => {
    setLoginEmail('');
    setLoginPassword('');
    setRegisterName('');
    setRegisterEmail('');
    setRegisterPassword('');
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    (async () => {
      try {
        const res = await api.login(loginEmail, loginPassword);
        const user = res.user || {};
        const displayName = user.name ?? loginEmail.split('@')[0];
        const displayEmail = user.email ?? loginEmail;
        onLogin({ name: displayName, email: displayEmail, id: user.id ?? null, mode: 'login' });
      } catch (err: any) {
        alert('Login failed: ' + (err?.message ?? String(err)));
      }
    })();
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    (async () => {
      try {
        await api.register(registerName, registerEmail, registerPassword);
        // Automatically log the user in after successful registration
        const res = await api.login(registerEmail, registerPassword);
        const user = res.user || {};
        const displayName = user.name ?? registerName.split(' ')[0];
        const displayEmail = user.email ?? registerEmail;
        onLogin({ name: displayName, email: displayEmail, id: user.id ?? null, mode: 'register' });
      } catch (err: any) {
        alert('Registration failed: ' + (err?.message ?? String(err)));
      }
    })();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-blue-50 to-yellow-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-2xl border-blue-300">
        <CardHeader className="text-center bg-gradient-to-r from-blue-100 to-yellow-100 rounded-t-lg">
          <div className="flex justify-center mb-4">
            <div className="p-4 bg-blue-600 rounded-full">
              <Heart className="size-12 text-white" />
            </div>
          </div>
          <CardTitle className="text-2xl">Enlora Care</CardTitle>
          <CardDescription>Your comprehensive cancer care companion</CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          <Tabs defaultValue="login">
            <TabsList className="grid grid-cols-2 w-full mb-6">
              <TabsTrigger value="login">Login</TabsTrigger>
              <TabsTrigger value="register">Register</TabsTrigger>
            </TabsList>

            <TabsContent value="login">
              <form onSubmit={handleLogin} className="space-y-4" autoComplete="off">
                <div className="space-y-2">
                  <Label htmlFor="login-email">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 size-4 text-slate-500" />
                    <Input
                      id="login-email"
                      type="email"
                      placeholder="your@email.com"
                      autoComplete="off"
                      className="pl-10"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="login-password">Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 size-4 text-slate-500" />
                    <Input
                      id="login-password"
                      type="password"
                      placeholder="••••••••"
                      autoComplete="off"
                      className="pl-10"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700">
                  Sign In
                </Button>

                <div className="text-center">
                  <a href="#" className="text-sm text-blue-600 hover:underline">
                    Forgot password?
                  </a>
                </div>
              </form>
            </TabsContent>

            <TabsContent value="register">
              <form onSubmit={handleRegister} className="space-y-4" autoComplete="off">
                <div className="space-y-2">
                  <Label htmlFor="register-name">Full Name</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 size-4 text-slate-500" />
                    <Input
                      id="register-name"
                      type="text"
                      placeholder="John Doe"
                      autoComplete="off"
                      className="pl-10"
                      value={registerName}
                      onChange={(e) => setRegisterName(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="register-email">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 size-4 text-slate-500" />
                    <Input
                      id="register-email"
                      type="email"
                      placeholder="your@email.com"
                      autoComplete="off"
                      className="pl-10"
                      value={registerEmail}
                      onChange={(e) => setRegisterEmail(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="register-password">Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 size-4 text-slate-500" />
                    <Input
                      id="register-password"
                      type="password"
                      placeholder="••••••••"
                      autoComplete="off"
                      className="pl-10"
                      value={registerPassword}
                      onChange={(e) => setRegisterPassword(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <Button type="submit" className="w-full bg-yellow-500 hover:bg-yellow-600">
                  Create Account
                </Button>

                <p className="text-xs text-center text-slate-600">
                  By registering, you agree to our Terms of Service and Privacy Policy
                </p>
              </form>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}