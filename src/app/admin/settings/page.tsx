'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { createClient } from '@/lib/supabase/client';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

export default function SettingsPage() {
    const supabase = createClient();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [settings, setSettings] = useState({
        id: '',
        name: '',
        email: '',
        phone: ''
    });

    useEffect(() => {
        async function fetchSettings() {
            setLoading(true);
            const { data, error } = await supabase
                .from('business_settings')
                .select('*')
                .single();

            if (data) {
                setSettings({
                    id: data.id,
                    name: data.name || '',
                    email: data.email || '',
                    phone: data.phone || ''
                });
            } else if (error && error.code !== 'PGRST116') { // PGRST116 is "no rows returned"
                toast.error('Error al cargar configuración');
            }
            setLoading(false);
        }
        fetchSettings();
    }, []);

    const handleSave = async () => {
        setSaving(true);
        try {
            let res;
            if (settings.id) {
                res = await supabase
                    .from('business_settings')
                    .update({
                        name: settings.name,
                        email: settings.email,
                        phone: settings.phone,
                        updated_at: new Date().toISOString()
                    })
                    .eq('id', settings.id);
            } else {
                res = await supabase
                    .from('business_settings')
                    .insert([{
                        name: settings.name,
                        email: settings.email,
                        phone: settings.phone
                    }]);
            }

            if (res.error) throw res.error;
            toast.success('Configuración guardada correctamente');

            // Refresh settings in case of insert
            if (!settings.id) {
                const { data } = await supabase.from('business_settings').select('id').single();
                if (data) setSettings(prev => ({ ...prev, id: data.id }));
            }
        } catch (error: any) {
            toast.error('Error al guardar: ' + error.message);
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex h-[400px] items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="space-y-8 max-w-2xl">
            <div>
                <h1 className="text-3xl font-serif font-bold tracking-tight">Configuración</h1>
                <p className="text-muted-foreground mt-2">Gestiona la información general de tu negocio.</p>
            </div>

            <Card className="border-border/50 bg-card/50 backdrop-blur-sm shadow-xl">
                <CardHeader className="pb-6">
                    <CardTitle className="text-xl font-semibold">Información del Negocio</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="grid gap-3">
                        <Label htmlFor="companyName" className="font-medium">Nombre de la Barbería</Label>
                        <Input
                            id="companyName"
                            value={settings.name}
                            onChange={(e) => setSettings({ ...settings, name: e.target.value })}
                            className="bg-background/50 h-11"
                            placeholder="Ej. Barbería Estética"
                        />
                    </div>
                    <div className="grid gap-3">
                        <Label htmlFor="email" className="font-medium">Correo de Contacto</Label>
                        <Input
                            id="email"
                            type="email"
                            value={settings.email}
                            onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                            className="bg-background/50 h-11"
                            placeholder="contacto@barberia.com"
                        />
                    </div>
                    <div className="grid gap-3">
                        <Label htmlFor="phone" className="font-medium">Teléfono de Atención</Label>
                        <Input
                            id="phone"
                            value={settings.phone}
                            onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                            className="bg-background/50 h-11"
                            placeholder="+1 234 567 890"
                        />
                    </div>
                    <div className="pt-4">
                        <Button
                            onClick={handleSave}
                            disabled={saving}
                            className="font-bold h-11 px-8 transition-all active:scale-95 shadow-lg shadow-primary/20"
                        >
                            {saving ? (
                                <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Guardando...</>
                            ) : 'Guardar Cambios'}
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
