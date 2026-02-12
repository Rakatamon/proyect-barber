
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

type Barber = {
    id: string;
    name: string;
    bio: string;
    is_active: boolean;
};

export default function BarbersManager() {
    const [barbers, setBarbers] = useState<Barber[]>([]);
    const [loading, setLoading] = useState(true);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [currentBarber, setCurrentBarber] = useState<Partial<Barber>>({});
    const supabase = createClient();

    const fetchBarbers = async () => {
        setLoading(true);
        const { data, error } = await supabase
            .from('barbers')
            .select('*')
            .order('name');

        if (error) {
            toast.error('Error al cargar barberos');
        } else {
            setBarbers(data || []);
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchBarbers();
    }, []);

    const handleSave = async () => {
        try {
            if (currentBarber.id) {
                const { error } = await supabase.from('barbers').update(currentBarber).eq('id', currentBarber.id);
                if (error) throw error;
                toast.success('Barbero actualizado');
            } else {
                const { error } = await supabase.from('barbers').insert([currentBarber]);
                if (error) throw error;
                toast.success('Barbero creado');
            }
            setIsDialogOpen(false);
            fetchBarbers();
            setCurrentBarber({});
        } catch (e: any) {
            toast.error('Error al guardar: ' + e.message);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('¿Estás seguro de eliminar este barbero?')) return;
        const { error } = await supabase.from('barbers').delete().eq('id', id);
        if (error) {
            toast.error('Error al eliminar');
        } else {
            toast.success('Barbero eliminado');
            fetchBarbers();
        }
    };

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div className="space-y-1">
                    <h1 className="text-3xl font-serif font-bold tracking-tight">Barberos</h1>
                    <p className="text-muted-foreground">Gestiona el equipo de profesionales de tu barbería.</p>
                </div>
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogTrigger asChild>
                        <Button onClick={() => setCurrentBarber({})} className="font-bold h-11 px-6 shadow-lg shadow-primary/20 transition-all active:scale-95">
                            <Plus className="mr-2 h-5 w-5" /> Nuevo Profesional
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[500px] border-border/40 bg-card/95 backdrop-blur-xl">
                        <DialogHeader className="pb-4">
                            <DialogTitle className="text-2xl font-serif">{currentBarber.id ? 'Editar Profesional' : 'Nuevo Profesional'}</DialogTitle>
                        </DialogHeader>
                        <div className="grid gap-6 py-4">
                            <div className="grid gap-2">
                                <Label htmlFor="name" className="text-sm font-bold uppercase tracking-wider text-muted-foreground/80 ml-1">Nombre Completo</Label>
                                <Input id="name" value={currentBarber.name || ''} className="h-11 bg-background/50" placeholder="Ej. Carlos Ruiz" onChange={(e) => setCurrentBarber({ ...currentBarber, name: e.target.value })} />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="bio" className="text-sm font-bold uppercase tracking-wider text-muted-foreground/80 ml-1">Biografía o Especialidad</Label>
                                <Input id="bio" value={currentBarber.bio || ''} className="h-11 bg-background/50" placeholder="Ej. Especialista en barbas y degradados" onChange={(e) => setCurrentBarber({ ...currentBarber, bio: e.target.value })} />
                            </div>
                        </div>
                        <DialogFooter className="pt-6">
                            <Button variant="ghost" onClick={() => setIsDialogOpen(false)} className="font-bold">Cancelar</Button>
                            <Button onClick={handleSave} className="font-black px-8">Guardar Profesional</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>

            <Card className="border-border/40 shadow-2xl bg-card/40 backdrop-blur-sm overflow-hidden ring-1 ring-white/5">
                <div className="overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-muted/30 border-b border-border/40 hover:bg-muted/30">
                                <TableHead className="py-5 px-6 font-bold uppercase tracking-wider text-xs text-muted-foreground/70">Profesional</TableHead>
                                <TableHead className="py-5 px-6 font-bold uppercase tracking-wider text-xs text-muted-foreground/70">Biografía / Perfil</TableHead>
                                <TableHead className="py-5 px-6 text-right font-bold uppercase tracking-wider text-xs text-muted-foreground/70">Acciones</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {barbers.map((barber) => (
                                <TableRow key={barber.id} className="group border-b border-border/40 hover:bg-primary/5 transition-colors">
                                    <TableCell className="py-5 px-6">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center font-bold text-primary ring-2 ring-background shadow-md">
                                                {barber.name[0].toUpperCase()}
                                            </div>
                                            <span className="font-bold text-lg group-hover:text-primary transition-colors">{barber.name}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell className="py-5 px-6 text-sm text-muted-foreground font-medium">{barber.bio || 'Sin descripción'}</TableCell>
                                    <TableCell className="py-5 px-6 text-right">
                                        <div className="flex justify-end items-center gap-2">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-10 w-10 p-0 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-full"
                                                onClick={() => { setCurrentBarber(barber); setIsDialogOpen(true); }}
                                                title="Editar"
                                            >
                                                <Pencil className="h-5 w-5" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-10 w-10 p-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-full"
                                                onClick={() => handleDelete(barber.id)}
                                                title="Eliminar"
                                            >
                                                <Trash2 className="h-5 w-5" />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {!loading && barbers.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={3} className="text-center py-20">
                                        <div className="flex flex-col items-center justify-center space-y-3 opacity-40">
                                            <Plus className="w-12 h-12" />
                                            <p className="font-bold text-lg">No hay profesionales registrados.</p>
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
