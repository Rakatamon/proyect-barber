
'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, DollarSign, CalendarCheck, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

export default function DashboardStats() {
    const [stats, setStats] = useState({
        income: 0,
        pending: 0,
        customers: 0,
        occupancy: 0 // Placeholder logic for now
    });
    const [recentAppointments, setRecentAppointments] = useState<any[]>([]);
    const supabase = createClient();

    useEffect(() => {
        async function fetchStats() {
            // 1. Pending Appointments
            const { count: pendingCount, error: pendingError } = await supabase
                .from('appointments')
                .select('*', { count: 'exact', head: true })
                .eq('status', 'pending');

            if (pendingError) console.error(pendingError);

            // 2. Total Income (Completed Appointments * Service Price)
            // This is complex in SQL client side without a function, so we'll fetch completed appointments and sum in JS for MVP scale
            const { data: completedApts, error: incomeError } = await supabase
                .from('appointments')
                .select('*, services(price)')
                .eq('status', 'completed');

            let totalIncome = 0;
            if (completedApts) {
                totalIncome = completedApts.reduce((sum, apt: any) => sum + (apt.services?.price || 0), 0);
            }

            // 3. Total Customers (Unique emails in appointments + profiles)
            // For MVP just counting appointments with unique emails or just total appointments
            const { count: customersCount } = await supabase
                .from('appointments') // In real app, query 'profiles'
                .select('*', { count: 'exact', head: true });


            // 4. Recent Appointments
            const { data: recent } = await supabase
                .from('appointments')
                .select('*, services(name), barbers(name)')
                .order('created_at', { ascending: false })
                .limit(5);

            setStats({
                income: totalIncome,
                pending: pendingCount || 0,
                customers: customersCount || 0,
                occupancy: 85 // Static for demo
            });
            setRecentAppointments(recent || []);
        }

        fetchStats();
    }, []);

    return (
        <div className="space-y-8">
            <div className="flex flex-col gap-1">
                <h1 className="text-3xl font-serif font-bold tracking-tight">Panel de Control</h1>
                <p className="text-muted-foreground">Bienvenido de nuevo al centro de mando de tu barbería.</p>
            </div>

            {/* KPI Cards */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                <Card className="border-border/50 bg-card/50 backdrop-blur-sm shadow-xl transition-all duration-300 hover:shadow-primary/5 hover:border-primary/20 group">
                    <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0 text-muted-foreground">
                        <span className="text-xs font-bold uppercase tracking-widest">Ingresos</span>
                        <div className="p-2 bg-primary/10 rounded-lg group-hover:scale-110 transition-transform">
                            <DollarSign className="h-4 w-4 text-primary" />
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-black tracking-tighter">${stats.income}</div>
                        <p className="text-xs text-muted-foreground mt-1 font-medium">Citas completadas</p>
                    </CardContent>
                </Card>

                <Card className="border-border/50 bg-card/50 backdrop-blur-sm shadow-xl transition-all duration-300 hover:shadow-primary/5 hover:border-primary/20 group">
                    <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0 text-muted-foreground">
                        <span className="text-xs font-bold uppercase tracking-widest">Pendientes</span>
                        <div className="p-2 bg-primary/10 rounded-lg group-hover:scale-110 transition-transform">
                            <CalendarCheck className="h-4 w-4 text-primary" />
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-black tracking-tighter">{stats.pending}</div>
                        <p className="text-xs text-muted-foreground mt-1 font-medium italic">Requieren acción</p>
                    </CardContent>
                </Card>

                <Card className="border-border/50 bg-card/50 backdrop-blur-sm shadow-xl transition-all duration-300 hover:shadow-primary/5 hover:border-primary/20 group">
                    <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0 text-muted-foreground">
                        <span className="text-xs font-bold uppercase tracking-widest">Clientela</span>
                        <div className="p-2 bg-primary/10 rounded-lg group-hover:scale-110 transition-transform">
                            <Users className="h-4 w-4 text-primary" />
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-black tracking-tighter">{stats.customers}</div>
                        <p className="text-xs text-muted-foreground mt-1 font-medium">Usuarios totales</p>
                    </CardContent>
                </Card>

                <Card className="border-border/50 bg-card/50 backdrop-blur-sm shadow-xl transition-all duration-300 hover:shadow-primary/5 hover:border-primary/20 group">
                    <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0 text-muted-foreground">
                        <span className="text-xs font-bold uppercase tracking-widest">Eficiencia</span>
                        <div className="p-2 bg-primary/10 rounded-lg group-hover:scale-110 transition-transform">
                            <Clock className="h-4 w-4 text-primary" />
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-black tracking-tighter">{stats.occupancy}%</div>
                        <p className="text-xs text-muted-foreground mt-1 font-medium text-primary">Excelente rendimiento</p>
                    </CardContent>
                </Card>
            </div>

            {/* Recent Appointments */}
            <div className="grid gap-6">
                <Card className="border-border/40 shadow-2xl bg-card/40 backdrop-blur-sm overflow-hidden ring-1 ring-white/5">
                    <CardHeader className="pb-8 pt-8 px-6 md:px-10 border-b border-border/40">
                        <div className="flex items-center justify-between">
                            <div>
                                <CardTitle className="text-2xl font-serif">Actividad Reciente</CardTitle>
                                <p className="text-muted-foreground text-sm mt-1">Últimas interacciones con clientes.</p>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="px-0">
                        <div className="divide-y divide-border/40">
                            {recentAppointments.length === 0 ? (
                                <div className="p-12 text-center">
                                    <p className="text-muted-foreground font-medium italic">No hay actividad reciente registrada.</p>
                                </div>
                            ) : null}
                            {recentAppointments.map((apt) => (
                                <div key={apt.id} className="flex items-center justify-between px-6 md:px-10 py-5 hover:bg-primary/5 transition-colors group">
                                    <div className="flex items-center gap-5">
                                        <div className="w-12 h-12 rounded-full bg-secondary/80 flex items-center justify-center font-bold text-lg text-primary ring-2 ring-background shadow-lg">
                                            {apt.customer_name[0].toUpperCase()}
                                        </div>
                                        <div className="flex flex-col gap-0.5">
                                            <span className="font-bold text-lg group-hover:text-primary transition-colors">{apt.customer_name}</span>
                                            <span className="text-sm text-muted-foreground font-medium flex items-center gap-2">
                                                <span className="text-primary/70">{apt.services?.name}</span>
                                                <span className="w-1 h-1 rounded-full bg-border" />
                                                <span>{apt.barbers?.name}</span>
                                            </span>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <span className={cn(
                                            "inline-flex items-center rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider",
                                            apt.status === 'confirmed' ? 'bg-green-500/10 text-green-500' :
                                                apt.status === 'completed' ? 'bg-blue-500/10 text-blue-500' :
                                                    'bg-yellow-500/10 text-yellow-500'
                                        )}>
                                            {apt.status}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
