
'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Pencil, Trash2, Plus } from 'lucide-react';
import { toast } from 'sonner';

type Service = {
    id: string;
    name: string;
    description: string;
    duration: number;
    price: number;
    is_active: boolean;
};

export default function ServicesManager() {
    const [services, setServices] = useState<Service[]>([]);
    const [loading, setLoading] = useState(true);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [currentService, setCurrentService] = useState<Partial<Service>>({});
    const supabase = createClient();

    // Fetch Services
    const fetchServices = async () => {
        setLoading(true);
        const { data, error } = await supabase
            .from('services')
            .select('*')
            .order('name');

        if (error) {
            toast.error('Error al cargar servicios');
        } else {
            setServices(data || []);
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchServices();
    }, []);

    // Handle Save (Create/Update)
    const handleSave = async () => {
        try {
            if (currentService.id) {
                // Update
                const { error } = await supabase
                    .from('services')
                    .update(currentService)
                    .eq('id', currentService.id);
                if (error) throw error;
                toast.success('Servicio actualizado');
            } else {
                // Create
                const { error } = await supabase
                    .from('services')
                    .insert([currentService]);
                if (error) throw error;
                toast.success('Servicio creado');
            }
            setIsDialogOpen(false);
            fetchServices();
            setCurrentService({});
        } catch (e: any) {
            toast.error('Error al guardar: ' + e.message);
        }
    };

    // Handle Delete
    const handleDelete = async (id: string) => {
        if (!confirm('¿Estás seguro de eliminar este servicio?')) return;
        const { error } = await supabase.from('services').delete().eq('id', id);
        if (error) {
            toast.error('Error al eliminar');
        } else {
            toast.success('Servicio eliminado');
            fetchServices();
        }
    };

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div className="space-y-1">
                    <h1 className="text-3xl font-serif font-bold tracking-tight">Servicios</h1>
                    <p className="text-muted-foreground">Define el menú de tratamientos y estilos para tus clientes.</p>
                </div>
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogTrigger asChild>
                        <Button onClick={() => setCurrentService({})} className="font-bold h-11 px-6 shadow-lg shadow-primary/20 transition-all active:scale-95">
                            <Plus className="mr-2 h-5 w-5" /> Nuevo Servicio
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[500px] border-border/40 bg-card/95 backdrop-blur-xl">
                        <DialogHeader className="pb-4">
                            <DialogTitle className="text-2xl font-serif">{currentService.id ? 'Editar Servicio' : 'Crear Nuevo Servicio'}</DialogTitle>
                        </DialogHeader>
                        <div className="grid gap-6 py-4">
                            <div className="grid gap-2">
                                <Label htmlFor="name" className="text-sm font-bold uppercase tracking-wider text-muted-foreground/80 ml-1">Nombre del Servicio</Label>
                                <Input id="name" value={currentService.name || ''} className="h-11 bg-background/50" placeholder="Ej. Corte Clásico" onChange={(e) => setCurrentService({ ...currentService, name: e.target.value })} />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="description" className="text-sm font-bold uppercase tracking-wider text-muted-foreground/80 ml-1">Descripción</Label>
                                <Input id="description" value={currentService.description || ''} className="h-11 bg-background/50" placeholder="Breve detalle del servicio..." onChange={(e) => setCurrentService({ ...currentService, description: e.target.value })} />
                            </div>
                            <div className="grid grid-cols-2 gap-6">
                                <div className="grid gap-2">
                                    <Label htmlFor="price" className="text-sm font-bold uppercase tracking-wider text-muted-foreground/80 ml-1">Precio ($)</Label>
                                    <Input id="price" type="number" value={currentService.price || ''} className="h-11 bg-background/50 font-mono font-bold" placeholder="0.00" onChange={(e) => setCurrentService({ ...currentService, price: parseFloat(e.target.value) })} />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="duration" className="text-sm font-bold uppercase tracking-wider text-muted-foreground/80 ml-1">Duración (min)</Label>
                                    <Input id="duration" type="number" value={currentService.duration || ''} className="h-11 bg-background/50" placeholder="30" onChange={(e) => setCurrentService({ ...currentService, duration: parseInt(e.target.value) })} />
                                </div>
                            </div>
                        </div>
                        <DialogFooter className="pt-6">
                            <Button variant="ghost" onClick={() => setIsDialogOpen(false)} className="font-bold">Cancelar</Button>
                            <Button onClick={handleSave} className="font-black px-8">Confirmar Guardado</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>

            <Card className="border-border/40 shadow-2xl bg-card/40 backdrop-blur-sm overflow-hidden ring-1 ring-white/5">
                <div className="overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-muted/30 border-b border-border/40 hover:bg-muted/30">
                                <TableHead className="py-5 px-6 font-bold uppercase tracking-wider text-xs text-muted-foreground/70">Nombre del Servicio</TableHead>
                                <TableHead className="py-5 px-6 font-bold uppercase tracking-wider text-xs text-muted-foreground/70">Descripción</TableHead>
                                <TableHead className="py-5 px-6 font-bold uppercase tracking-wider text-xs text-muted-foreground/70">Precio</TableHead>
                                <TableHead className="py-5 px-6 font-bold uppercase tracking-wider text-xs text-muted-foreground/70">Duración</TableHead>
                                <TableHead className="py-5 px-6 text-right font-bold uppercase tracking-wider text-xs text-muted-foreground/70">Acciones</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {services.map((service) => (
                                <TableRow key={service.id} className="group border-b border-border/40 hover:bg-primary/5 transition-colors">
                                    <TableCell className="py-5 px-6 font-bold text-lg group-hover:text-primary transition-colors">{service.name}</TableCell>
                                    <TableCell className="py-5 px-6 text-sm text-muted-foreground font-medium max-w-md truncate">{service.description}</TableCell>
                                    <TableCell className="py-5 px-6">
                                        <span className="font-black text-xl text-primary tracking-tighter">${service.price}</span>
                                    </TableCell>
                                    <TableCell className="py-5 px-6">
                                        <div className="flex items-center text-sm font-bold bg-secondary/80 w-fit px-3 py-1 rounded-full border border-white/5">
                                            {service.duration} min
                                        </div>
                                    </TableCell>
                                    <TableCell className="py-5 px-6 text-right">
                                        <div className="flex justify-end items-center gap-2">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-10 w-10 p-0 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-full"
                                                onClick={() => { setCurrentService(service); setIsDialogOpen(true); }}
                                                title="Editar"
                                            >
                                                <Pencil className="h-5 w-5" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-10 w-10 p-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-full"
                                                onClick={() => handleDelete(service.id)}
                                                title="Eliminar"
                                            >
                                                <Trash2 className="h-5 w-5" />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {!loading && services.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center py-20">
                                        <div className="flex flex-col items-center justify-center space-y-3 opacity-40">
                                            <Plus className="w-12 h-12" />
                                            <p className="font-bold text-lg">No hay servicios configurados aún.</p>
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
