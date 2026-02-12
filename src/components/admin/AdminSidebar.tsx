
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { LayoutDashboard, CalendarDays, Users, Scissors, Clock, Settings, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';

const navItems = [
    { name: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Citas', href: '/admin/appointments', icon: CalendarDays },
    { name: 'Horarios', href: '/admin/schedule', icon: Clock },
    { name: 'Servicios', href: '/admin/services', icon: Scissors },
    { name: 'Barberos', href: '/admin/barbers', icon: Users },
    { name: 'Configuración', href: '/admin/settings', icon: Settings },
];


import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { toast } from 'sonner';

// ... (navItems remains same)

export default function AdminSidebar() {
    const pathname = usePathname();
    const router = useRouter();
    const supabase = createClient();

    const handleLogout = async () => {
        const { error } = await supabase.auth.signOut();
        if (error) {
            toast.error('Error al cerrar sesión');
        } else {
            router.push('/login');
            toast.success('Sesión cerrada');
        }
    };

    return (
        <div className="hidden border-r border-border/40 bg-card/50 backdrop-blur-xl md:block w-72 min-h-screen sticky top-0 overflow-y-auto">
            <div className="flex h-full max-h-screen flex-col gap-6">
                <div className="flex h-20 items-center px-8 border-b border-border/40 bg-background/50">
                    <Link href="/" className="flex items-center gap-3 group transition-transform active:scale-95">
                        <div className="p-2.5 bg-primary/10 rounded-xl group-hover:bg-primary/20 transition-colors">
                            <Scissors className="h-6 w-6 text-primary" />
                        </div>
                        <div className="flex flex-col">
                            <span className="font-serif font-black text-xl tracking-tight leading-none text-primary">BARBERÍA</span>
                            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/60 -mt-0.5">Admin Studio</span>
                        </div>
                    </Link>
                </div>

                <div className="flex-1 px-4 space-y-8">
                    <div className="space-y-2">
                        <h3 className="px-4 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/40 mb-4">Principal</h3>
                        <nav className="space-y-1">
                            {navItems.slice(0, 5).map((item) => (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={cn(
                                        "flex items-center gap-4 rounded-xl px-4 py-3.5 transition-all duration-300 font-bold group",
                                        pathname === item.href
                                            ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20"
                                            : "text-muted-foreground hover:bg-primary/5 hover:text-primary"
                                    )}
                                >
                                    <item.icon className={cn(
                                        "h-5 w-5 transition-transform group-hover:scale-110",
                                        pathname === item.href ? "text-primary-foreground" : "text-muted-foreground/50 group-hover:text-primary"
                                    )} />
                                    <span className="text-sm tracking-tight">{item.name}</span>
                                    {pathname === item.href && (
                                        <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary-foreground/50" />
                                    )}
                                </Link>
                            ))}
                        </nav>
                    </div>

                    <div className="space-y-2">
                        <h3 className="px-4 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/40 mb-4">Sistema</h3>
                        <nav className="space-y-1">
                            {navItems.slice(5).map((item) => (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={cn(
                                        "flex items-center gap-4 rounded-xl px-4 py-3.5 transition-all duration-300 font-bold group",
                                        pathname === item.href
                                            ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20"
                                            : "text-muted-foreground hover:bg-primary/5 hover:text-primary"
                                    )}
                                >
                                    <item.icon className={cn(
                                        "h-5 w-5 transition-transform group-hover:scale-110",
                                        pathname === item.href ? "text-primary-foreground" : "text-muted-foreground/50 group-hover:text-primary"
                                    )} />
                                    <span className="text-sm tracking-tight">{item.name}</span>
                                </Link>
                            ))}
                        </nav>
                    </div>
                </div>

                <div className="mt-auto p-6 border-t border-border/40 bg-muted/20">
                    <Button
                        variant="ghost"
                        className="w-full justify-start gap-3 rounded-xl h-12 px-4 text-muted-foreground hover:text-destructive hover:bg-destructive/10 font-black transition-all"
                        onClick={handleLogout}
                    >
                        <div className="p-2 rounded-lg bg-muted group-hover:bg-destructive/20">
                            <LogOut className="h-4 w-4" />
                        </div>
                        <span className="text-sm uppercase tracking-widest text-[11px]">Cerrar Sesión</span>
                    </Button>
                </div>
            </div>
        </div>
    );
}
