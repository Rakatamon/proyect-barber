
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { createClient } from '@/lib/supabase/client';
import { Loader2 } from 'lucide-react';

const DAYS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

export default function ScheduleManager() {
    const supabase = createClient();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [settingsId, setSettingsId] = useState<string | null>(null);

    const [schedule, setSchedule] = useState(
        DAYS.map(day => ({
            day,
            isOpen: day !== 'Domingo',
            start: '09:00',
            end: '18:00'
        }))
    );

    useEffect(() => {
        async function fetchSchedule() {
            setLoading(true);
            const { data } = await supabase
                .from('business_settings')
                .select('id, schedule')
                .single();

            if (data) {
                setSettingsId(data.id);
                if (data.schedule && Array.isArray(data.schedule)) {
                    setSchedule(data.schedule);
                }
            }
            setLoading(false);
        }
        fetchSchedule();
    }, []);

    const handleSave = async () => {
        setSaving(true);
        try {
            if (settingsId) {
                const { error } = await supabase
                    .from('business_settings')
                    .update({ schedule, updated_at: new Date().toISOString() })
                    .eq('id', settingsId);
                if (error) throw error;
            } else {
                const { error } = await supabase
                    .from('business_settings')
                    .insert([{ schedule }]);
                if (error) throw error;
            }
            toast.success('Horarios actualizados correctamente');
        } catch (error: any) {
            toast.error('Error al guardar: ' + error.message);
        } finally {
            setSaving(false);
        }
    };

    const toggleDay = (index: number) => {
        const newSchedule = [...schedule];
        newSchedule[index].isOpen = !newSchedule[index].isOpen;
        setSchedule(newSchedule);
    };

    const updateTime = (index: number, type: 'start' | 'end', value: string) => {
        const newSchedule = [...schedule];
        newSchedule[index][type] = value;
        setSchedule(newSchedule);
    };

    if (loading) {
        return (
            <div className="flex h-[400px] items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="space-y-8 max-w-3xl">
            <div className="space-y-1">
                <h1 className="text-3xl font-serif font-bold tracking-tight">Horario de Atención</h1>
                <p className="text-muted-foreground">Configura los días y horas de disponibilidad para tu negocio.</p>
            </div>

            <Card className="border-border/40 shadow-2xl bg-card/40 backdrop-blur-sm overflow-hidden ring-1 ring-white/5">
                <CardHeader className="pb-8 pt-8 px-6 md:px-10 border-b border-border/40">
                    <CardTitle className="text-xl font-bold">Gestión de Horarios</CardTitle>
                    <CardDescription>Los cambios afectarán la disponibilidad en el calendario de reservas.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-0 p-0">
                    <div className="divide-y divide-border/40">
                        {schedule.map((slot, index) => (
                            <div key={slot.day} className="flex flex-col sm:flex-row sm:items-center justify-between px-6 md:px-10 py-6 hover:bg-primary/5 transition-colors group">
                                <div className="flex items-center gap-6 mb-4 sm:mb-0">
                                    <Label className="w-24 font-bold text-lg">{slot.day}</Label>
                                    <div className="flex items-center gap-3 bg-secondary/50 px-3 py-1.5 rounded-full border border-white/5">
                                        <Switch
                                            checked={slot.isOpen}
                                            onCheckedChange={() => toggleDay(index)}
                                            className="data-[state=checked]:bg-primary"
                                        />
                                        <span className={cn(
                                            "text-xs font-black uppercase tracking-widest",
                                            slot.isOpen ? "text-primary" : "text-muted-foreground/60"
                                        )}>
                                            {slot.isOpen ? 'Abierto' : 'Cerrado'}
                                        </span>
                                    </div>
                                </div>

                                {slot.isOpen ? (
                                    <div className="flex items-center gap-3 animate-in fade-in slide-in-from-right-2 duration-300">
                                        <div className="flex items-center gap-2">
                                            <span className="text-[10px] font-bold uppercase tracking-tighter text-muted-foreground/60">Apertura</span>
                                            <Select value={slot.start} onValueChange={(val) => updateTime(index, 'start', val)}>
                                                <SelectTrigger className="w-[110px] h-10 font-bold bg-background/50 border-border/40">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent className="bg-card/95 backdrop-blur-xl">
                                                    <SelectItem value="08:00">08:00 AM</SelectItem>
                                                    <SelectItem value="09:00">09:00 AM</SelectItem>
                                                    <SelectItem value="10:00">10:00 AM</SelectItem>
                                                    <SelectItem value="11:00">11:00 AM</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div className="w-4 h-[1px] bg-border/60" />
                                        <div className="flex items-center gap-2">
                                            <span className="text-[10px] font-bold uppercase tracking-tighter text-muted-foreground/60">Cierre</span>
                                            <Select value={slot.end} onValueChange={(val) => updateTime(index, 'end', val)}>
                                                <SelectTrigger className="w-[110px] h-10 font-bold bg-background/50 border-border/40">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent className="bg-card/95 backdrop-blur-xl">
                                                    <SelectItem value="17:00">05:00 PM</SelectItem>
                                                    <SelectItem value="18:00">06:00 PM</SelectItem>
                                                    <SelectItem value="19:00">07:00 PM</SelectItem>
                                                    <SelectItem value="20:00">08:00 PM</SelectItem>
                                                    <SelectItem value="21:00">09:00 PM</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="h-10 flex items-center">
                                        <span className="text-sm font-medium italic text-muted-foreground/40">No hay servicio este día</span>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                    <div className="p-8 bg-muted/20 border-t border-border/40 flex justify-end">
                        <Button
                            onClick={handleSave}
                            disabled={saving}
                            className="font-black h-12 px-10 shadow-xl shadow-primary/20 transition-all active:scale-95"
                        >
                            {saving ? (
                                <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Guardando...</>
                            ) : 'Guardar Configuración de Horario'}
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
