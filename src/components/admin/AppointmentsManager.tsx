
'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { toast } from 'sonner';
import { Check, X, Clock, CalendarCheck } from 'lucide-react';
import { cn } from '@/lib/utils';

type Appointment = {
    id: string;
    start_time: string;
    end_time: string;
    status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
    customer_name: string;
    customer_phone: string;
    customer_email: string;
    services: { name: string } | null;
    barbers: { name: string } | null;
    total_price: number;
};

export default function AppointmentsManager() {
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [loading, setLoading] = useState(true);
    const supabase = createClient();

    const fetchAppointments = async () => {
        setLoading(true);
        const { data, error } = await supabase
            .from('appointments')
            .select(`
        *,
        services (name),
        barbers (name)
      `)
            .order('start_time', { ascending: false });

        if (error) {
            toast.error('Error al cargar citas');
            console.error(error);
        } else {
            setAppointments(data as any[] || []);
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchAppointments();
    }, []);

    const updateStatus = async (id: string, newStatus: string) => {
        const { error } = await supabase
            .from('appointments')
            .update({ status: newStatus })
            .eq('id', id);

        if (error) {
            toast.error('Error al actualizar estado');
        } else {
            toast.success(`Cita ${newStatus === 'confirmed' ? 'confirmada' : newStatus === 'cancelled' ? 'cancelada' : 'actualizada'}`);
            fetchAppointments();
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'confirmed':
                return <Badge variant="default" className="bg-green-500/10 text-green-500 border-green-500/20 hover:bg-green-500/20 font-bold tracking-wider uppercase text-[10px]">Confirmada</Badge>;
            case 'cancelled':
                return <Badge variant="destructive" className="bg-red-500/10 text-red-500 border-red-500/20 hover:bg-red-500/20 font-bold tracking-wider uppercase text-[10px]">Cancelada</Badge>;
            case 'completed':
                return <Badge variant="secondary" className="bg-blue-500/10 text-blue-500 border-blue-500/20 hover:bg-blue-500/20 font-bold tracking-wider uppercase text-[10px]">Completada</Badge>;
            default:
                return <Badge variant="outline" className="bg-yellow-500/10 text-yellow-600 border-yellow-500/20 hover:bg-yellow-500/20 font-bold tracking-wider uppercase text-[10px]">Pendiente</Badge>;
        }
    };

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div className="space-y-1">
                    <h1 className="text-3xl font-serif font-bold tracking-tight">Gestión de Citas</h1>
                    <p className="text-muted-foreground">Administra y supervisa todas las reservas de tus clientes.</p>
                </div>
                <Button
                    variant="outline"
                    onClick={fetchAppointments}
                    disabled={loading}
                    className="font-bold border-primary/20 hover:bg-primary/5 h-11 px-6 shadow-sm"
                >
                    <Clock className={cn("w-4 h-4 mr-2", loading && "animate-spin")} />
                    Actualizar Lista
                </Button>
            </div>

            <Card className="border-border/40 shadow-2xl bg-card/40 backdrop-blur-sm overflow-hidden ring-1 ring-white/5">
                <div className="overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-muted/30 border-b border-border/40 hover:bg-muted/30">
                                <TableHead className="py-5 px-6 font-bold uppercase tracking-wider text-xs text-muted-foreground/70">Fecha y Hora</TableHead>
                                <TableHead className="py-5 px-6 font-bold uppercase tracking-wider text-xs text-muted-foreground/70">Cliente</TableHead>
                                <TableHead className="py-5 px-6 font-bold uppercase tracking-wider text-xs text-muted-foreground/70">Servicio / Personal</TableHead>
                                <TableHead className="py-5 px-6 font-bold uppercase tracking-wider text-xs text-muted-foreground/70">Estado</TableHead>
                                <TableHead className="py-5 px-6 text-right font-bold uppercase tracking-wider text-xs text-muted-foreground/70">Acciones</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {appointments.map((apt) => (
                                <TableRow key={apt.id} className="group border-b border-border/40 hover:bg-primary/5 transition-colors">
                                    <TableCell className="py-5 px-6">
                                        <div className="flex flex-col gap-0.5">
                                            <span className="font-bold text-base leading-none">
                                                {format(new Date(apt.start_time), "d 'de' MMMM", { locale: es })}
                                            </span>
                                            <span className="text-sm text-primary font-black uppercase tracking-tighter">
                                                {format(new Date(apt.start_time), 'HH:mm')} - {format(new Date(apt.end_time), 'HH:mm')}
                                            </span>
                                        </div>
                                    </TableCell>
                                    <TableCell className="py-5 px-6">
                                        <div className="flex flex-col gap-0.5">
                                            <span className="font-bold text-base group-hover:text-primary transition-colors">{apt.customer_name}</span>
                                            <span className="text-sm text-muted-foreground font-medium">{apt.customer_phone}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell className="py-5 px-6">
                                        <div className="flex flex-col gap-0.5">
                                            <span className="font-bold text-sm bg-secondary/80 w-fit px-2 py-0.5 rounded border border-white/5">
                                                {apt.services?.name || 'Servicio eliminado'}
                                            </span>
                                            <span className="text-xs text-muted-foreground font-bold tracking-wide uppercase mt-1">
                                                {apt.barbers?.name || 'No asignado'}
                                            </span>
                                        </div>
                                    </TableCell>
                                    <TableCell className="py-5 px-6">
                                        <div className="flex items-center">
                                            {getStatusBadge(apt.status)}
                                        </div>
                                    </TableCell>
                                    <TableCell className="py-5 px-6 text-right">
                                        <div className="flex justify-end items-center gap-2">
                                            {apt.status === 'pending' && (
                                                <>
                                                    <Button
                                                        size="sm"
                                                        variant="ghost"
                                                        className="h-10 w-10 p-0 text-green-500 hover:text-green-600 hover:bg-green-500/10 rounded-full"
                                                        onClick={() => updateStatus(apt.id, 'confirmed')}
                                                        title="Confirmar"
                                                    >
                                                        <Check className="h-5 w-5" />
                                                    </Button>
                                                    <Button
                                                        size="sm"
                                                        variant="ghost"
                                                        className="h-10 w-10 p-0 text-red-500 hover:text-red-600 hover:bg-red-500/10 rounded-full"
                                                        onClick={() => updateStatus(apt.id, 'cancelled')}
                                                        title="Cancelar"
                                                    >
                                                        <X className="h-5 w-5" />
                                                    </Button>
                                                </>
                                            )}
                                            {apt.status === 'confirmed' && (
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    className="font-bold border-primary/40 text-primary hover:bg-primary hover:text-primary-foreground"
                                                    onClick={() => updateStatus(apt.id, 'completed')}
                                                >
                                                    Completar
                                                </Button>
                                            )}
                                            {apt.status === 'completed' && (
                                                <Check className="h-5 w-5 text-green-500/50 mr-4" />
                                            )}
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {!loading && appointments.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center py-20">
                                        <div className="flex flex-col items-center justify-center space-y-3 opacity-40">
                                            <CalendarCheck className="w-12 h-12" />
                                            <p className="font-bold text-lg">No hay citas registradas en este momento.</p>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>
            </Card>
        </div>
    );
}
