
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { toast } from 'sonner';

export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const router = useRouter();
    const supabase = createClient();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        const { error } = await supabase.auth.signInWithPassword({
            email,
            password,
        });

        if (error) {
            toast.error('Error al iniciar sesión: ' + error.message);
            setLoading(false);
        } else {
            toast.success('Sesión iniciada correctamente');
            router.push('/admin/dashboard'); // Redirect to dashboard or home
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center px-4 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-background to-background">
            <Card className="w-full max-w-sm border-border/50 bg-card/40 backdrop-blur-xl shadow-2xl transition-all duration-300 hover:shadow-primary/5">
                <CardHeader className="space-y-3 pb-8">
                    <CardTitle className="text-4xl font-serif text-center tracking-tight">Bienvenido</CardTitle>
                    <CardDescription className="text-center text-muted-foreground/80">
                        Ingresa tus credenciales para acceder al panel administrativo.
                    </CardDescription>
                </CardHeader>
                <form onSubmit={handleLogin}>
                    <CardContent className="grid gap-6">
                        <div className="space-y-3">
                            <Label htmlFor="email" className="text-sm font-medium tracking-wide uppercase text-muted-foreground/70 ml-1">
                                Correo Electrónico
                            </Label>
                            <Input
                                id="email"
                                type="email"
                                placeholder="admin@barberia.com"
                                className="bg-background/50 border-border/60 focus:ring-primary/20 transition-all h-11"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </div>
                        <div className="space-y-3">
                            <Label htmlFor="password" title="Contraseña" className="text-sm font-medium tracking-wide uppercase text-muted-foreground/70 ml-1">
                                Contraseña
                            </Label>
                            <Input
                                id="password"
                                type="password"
                                className="bg-background/50 border-border/60 focus:ring-primary/20 transition-all h-11"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </div>
                    </CardContent>
                    <CardFooter className="pt-8 pb-10">
                        <Button
                            className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-bold h-12 text-base transition-all active:scale-[0.98] shadow-lg shadow-primary/20"
                            type="submit"
                            disabled={loading}
                        >
                            {loading ? (
                                <span className="flex items-center gap-2">
                                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                                    Ingresando...
                                </span>
                            ) : 'Iniciar Sesión'}
                        </Button>
                    </CardFooter>
                </form>
            </Card>
        </div>
    );
}
