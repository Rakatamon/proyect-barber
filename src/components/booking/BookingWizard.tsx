
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Calendar as CalendarIcon, Check, ChevronLeft, ChevronRight, User, Clock, Scissors, Loader2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar } from '@/components/ui/calendar';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const timeSlots = [
    '09:00', '09:45', '10:30', '11:15', '12:00', '13:30', '14:15', '15:00', '15:45', '16:30', '17:15', '18:00'
];

export default function BookingWizard() {
    const [step, setStep] = useState(1);
    const [services, setServices] = useState<any[]>([]);
    const [barbers, setBarbers] = useState<any[]>([]);
    const [selectedService, setSelectedService] = useState<string | null>(null);
    const [selectedBarber, setSelectedBarber] = useState<string | null>(null);
    const [date, setDate] = useState<Date | undefined>(new Date());
    const [selectedTime, setSelectedTime] = useState<string | null>(null);
    const [formData, setFormData] = useState({ name: '', email: '', phone: '' });

    const supabase = createClient();
    const router = useRouter();
    const [loading, setLoading] = useState(false);

    // Fetch initial data
    useEffect(() => {
        const fetchData = async () => {
            const { data: servicesData } = await supabase.from('services').select('*').eq('is_active', true);
            const { data: barbersData } = await supabase.from('barbers').select('*').eq('is_active', true);

            if (servicesData) setServices(servicesData);
            if (barbersData) setBarbers(barbersData);
        };
        fetchData();
    }, []);

    const nextStep = () => setStep((prev) => prev + 1);
    const prevStep = () => setStep((prev) => prev - 1);


    const handleBook = async () => {
        if (!date || !selectedTime || !selectedService) return;

        setLoading(true);

        // Calculate Start and End Time
        const [hours, minutes] = selectedTime.split(':').map(Number);
        const startTime = new Date(date);
        startTime.setHours(hours, minutes, 0, 0);

        const service = getService(selectedService);
        const duration = service?.duration || 30;
        const endTime = new Date(startTime.getTime() + duration * 60000);

        try {
            const appointmentData = {
                customer_name: formData.name,
                customer_email: formData.email,
                customer_phone: formData.phone,
                service_id: selectedService,
                barber_id: selectedBarber === 'any' ? null : selectedBarber, // Allow null for "Any"
                start_time: startTime.toISOString(),
                end_time: endTime.toISOString(),
                status: 'pending' // Default status
            };

            const { error } = await supabase.from('appointments').insert([appointmentData]);

            if (error) throw error;

            toast.success('¡Cita reservada con éxito!', {
                description: 'Te hemos enviado un correo con los detalles.',
            });

            // Redirect to home after short delay
            setTimeout(() => {
                router.push('/');
            }, 2000);

        } catch (error: any) {
            console.error('Error creating appointment:', error);
            toast.error('Hubo un error al reservar tu cita: ' + error.message);
        } finally {
            setLoading(false);
        }
    };

    const getService = (id: string) => services.find(s => s.id === id);
    const getBarber = (id: string) => barbers.find(b => b.id === id);

    return (
        <div className="mx-auto max-w-4xl p-4 md:py-12">
            {/* Progress */}
            <div className="mb-12">
                <div className="flex justify-between items-center text-xs md:text-sm font-semibold tracking-wider uppercase text-muted-foreground/60 mb-6">
                    <span className={cn("transition-colors duration-300", step >= 1 && "text-primary")}>1. Servicio</span>
                    <span className={cn("transition-colors duration-300", step >= 2 && "text-primary")}>2. Barbero</span>
                    <span className={cn("transition-colors duration-300", step >= 3 && "text-primary")}>3. Fecha</span>
                    <span className={cn("transition-colors duration-300", step >= 4 && "text-primary")}>4. Confirmar</span>
                </div>
                <div className="h-1.5 w-full bg-secondary/30 rounded-full overflow-hidden">
                    <div
                        className="h-full bg-primary transition-all duration-500 ease-out shadow-[0_0_10px_rgba(var(--primary),0.5)]"
                        style={{ width: `${(step / 4) * 100}%` }}
                    />
                </div>
            </div>

            <Card className="border-border/40 shadow-2xl bg-card/40 backdrop-blur-md overflow-hidden outline outline-1 outline-white/5">
                <CardHeader className="space-y-2 pb-8 pt-8 px-6 md:px-10">
                    <CardTitle className="text-3xl md:text-4xl font-serif tracking-tight">
                        {step === 1 && 'Selecciona un Servicio'}
                        {step === 2 && 'Elige a tu Profesional'}
                        {step === 3 && 'Selecciona Fecha y Hora'}
                        {step === 4 && 'Confirma tu Cita'}
                    </CardTitle>
                    <CardDescription className="text-base md:text-lg text-muted-foreground/80">
                        {step === 1 && 'Elige el tratamiento perfecto para renovar tu estilo.'}
                        {step === 2 && 'Selecciona con quién te gustaría atenderte hoy.'}
                        {step === 3 && 'Elige el momento ideal para tu sesión.'}
                        {step === 4 && 'Revisa los detalles finales antes de confirmar.'}
                    </CardDescription>
                </CardHeader>

                <CardContent className="min-h-[450px] px-6 md:px-10 pb-10">
                    {/* STEP 1: SERVICE */}
                    {step === 1 && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            {services.map((service) => (
                                <div
                                    key={service.id}
                                    onClick={() => setSelectedService(service.id)}
                                    className={cn(
                                        "group cursor-pointer rounded-xl border p-5 transition-all duration-300 hover:shadow-lg",
                                        selectedService === service.id
                                            ? "border-primary bg-primary/10 ring-1 ring-primary shadow-primary/5"
                                            : "border-border/60 bg-background/30 hover:border-primary/50 hover:bg-primary/5"
                                    )}
                                >
                                    <div className="flex justify-between items-start mb-3">
                                        <h3 className="font-bold text-lg group-hover:text-primary transition-colors">{service.name}</h3>
                                        <span className="font-black text-xl text-primary">${service.price}</span>
                                    </div>
                                    <p className="text-sm text-muted-foreground/90 mb-4 line-clamp-2 leading-relaxed">{service.description}</p>
                                    <div className="flex items-center text-xs font-medium text-muted-foreground/70 bg-secondary/50 w-fit px-2 py-1 rounded-md">
                                        <Clock className="w-3.5 h-3.5 mr-1.5" />
                                        {service.duration} min
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* STEP 2: BARBER */}
                    {step === 2 && (
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                            <div
                                onClick={() => setSelectedBarber('any')}
                                className={cn(
                                    "cursor-pointer rounded-xl border p-8 text-center transition-all duration-300 flex flex-col items-center justify-center gap-5 hover:shadow-lg",
                                    selectedBarber === 'any'
                                        ? "border-primary bg-primary/10 ring-1 ring-primary"
                                        : "border-border/60 bg-background/30 hover:border-primary/50 hover:bg-primary/5"
                                )}
                            >
                                <div className="w-20 h-20 rounded-full bg-secondary/80 flex items-center justify-center ring-4 ring-background shadow-inner">
                                    <Scissors className="w-10 h-10 text-primary" />
                                </div>
                                <div className="space-y-1">
                                    <h3 className="font-bold text-lg">Cualquiera</h3>
                                    <p className="text-sm text-muted-foreground/80">Disponibilidad rápida</p>
                                </div>
                            </div>
                            {barbers.map((barber) => (
                                <div
                                    key={barber.id}
                                    onClick={() => setSelectedBarber(barber.id)}
                                    className={cn(
                                        "group cursor-pointer rounded-xl border p-8 text-center transition-all duration-300 flex flex-col items-center justify-center gap-5 hover:shadow-lg",
                                        selectedBarber === barber.id
                                            ? "border-primary bg-primary/10 ring-1 ring-primary"
                                            : "border-border/60 bg-background/30 hover:border-primary/50 hover:bg-primary/5"
                                    )}
                                >
                                    <div className="w-20 h-20 rounded-full bg-secondary/80 flex items-center justify-center ring-4 ring-background shadow-inner group-hover:scale-105 transition-transform">
                                        <User className="w-10 h-10 text-muted-foreground" />
                                    </div>
                                    <div className="space-y-1">
                                        <h3 className="font-bold text-lg group-hover:text-primary transition-colors">{barber.name}</h3>
                                        <p className="text-xs font-bold uppercase tracking-widest text-primary/80">{barber.role}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* STEP 3: DATE & TIME */}
                    {step === 3 && (
                        <div className="flex flex-col lg:flex-row gap-10">
                            <div className="flex-1 bg-background/20 p-4 rounded-xl border border-border/40">
                                <Calendar
                                    mode="single"
                                    selected={date}
                                    onSelect={setDate}
                                    className="rounded-md mx-auto"
                                    disabled={(date) => date < new Date() || date.getDay() === 0}
                                />
                            </div>
                            <div className="flex-1 space-y-6">
                                <div>
                                    <Label className="text-sm font-bold uppercase tracking-widest text-muted-foreground mb-4 block">
                                        Horarios Disponibles
                                    </Label>
                                    <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-3 gap-3">
                                        {timeSlots.map((time) => (
                                            <Button
                                                key={time}
                                                variant={selectedTime === time ? "default" : "outline"}
                                                className={cn(
                                                    "h-12 font-bold transition-all active:scale-95",
                                                    selectedTime === time
                                                        ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20"
                                                        : "border-border/60 hover:border-primary hover:bg-primary/5"
                                                )}
                                                onClick={() => setSelectedTime(time)}
                                            >
                                                {time}
                                            </Button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* STEP 4: CONFIRMATION */}
                    {step === 4 && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                            <div className="space-y-6">
                                <h3 className="font-bold text-xl flex items-center gap-2">
                                    <User className="w-5 h-5 text-primary" />
                                    Tus Datos
                                </h3>
                                <div className="space-y-5">
                                    <div className="space-y-2">
                                        <Label htmlFor="name" className="ml-1 text-muted-foreground">Nombre Completo</Label>
                                        <Input id="name" placeholder="Ej. Juan Pérez" value={formData.name} className="h-11 bg-background/50" onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="email" className="ml-1 text-muted-foreground">Correo Electrónico</Label>
                                        <Input id="email" type="email" placeholder="juan@ejemplo.com" value={formData.email} className="h-11 bg-background/50" onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="phone" className="ml-1 text-muted-foreground">Teléfono</Label>
                                        <Input id="phone" type="tel" placeholder="+1 234 567 890" value={formData.phone} className="h-11 bg-background/50" onChange={(e) => setFormData({ ...formData, phone: e.target.value })} />
                                    </div>
                                </div>
                            </div>
                            <div className="space-y-6">
                                <h3 className="font-bold text-xl flex items-center gap-2">
                                    <Scissors className="w-5 h-5 text-primary" />
                                    Resumen
                                </h3>
                                <div className="bg-primary/5 border border-primary/20 p-8 rounded-2xl space-y-5 shadow-inner">
                                    <div className="flex justify-between items-baseline">
                                        <span className="text-sm text-muted-foreground/80 uppercase tracking-wider font-bold">Servicio</span>
                                        <span className="font-bold text-lg text-right">{getService(selectedService!)?.name}</span>
                                    </div>
                                    <div className="flex justify-between items-baseline">
                                        <span className="text-sm text-muted-foreground/80 uppercase tracking-wider font-bold">Barbero</span>
                                        <span className="font-bold text-lg text-right">{selectedBarber === 'any' ? 'Cualquiera' : getBarber(selectedBarber!)?.name}</span>
                                    </div>
                                    <Separator className="bg-primary/20" />
                                    <div className="flex justify-between items-baseline">
                                        <span className="text-sm text-muted-foreground/80 uppercase tracking-wider font-bold">Fecha</span>
                                        <span className="font-bold text-lg text-right">{date ? format(date, "d 'de' MMMM, yyyy", { locale: es }) : '-'}</span>
                                    </div>
                                    <div className="flex justify-between items-baseline">
                                        <span className="text-sm text-muted-foreground/80 uppercase tracking-wider font-bold">Hora</span>
                                        <span className="font-black text-xl text-primary">{selectedTime}</span>
                                    </div>
                                    <Separator className="bg-primary/20 h-[2px]" />
                                    <div className="flex justify-between items-center bg-background/40 p-3 rounded-lg ring-1 ring-primary/10">
                                        <span className="text-lg font-black uppercase tracking-tighter">Total</span>
                                        <span className="text-3xl font-black text-primary">${getService(selectedService!)?.price}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </CardContent>

                <CardFooter className="flex justify-between px-6 md:px-10 py-8 bg-muted/20 border-t border-border/40">
                    <Button
                        variant="ghost"
                        onClick={prevStep}
                        disabled={step === 1}
                        className="font-bold hover:bg-background h-12 px-6"
                    >
                        <ChevronLeft className="w-5 h-5 mr-2" />
                        Atrás
                    </Button>

                    {step < 4 ? (
                        <Button
                            onClick={nextStep}
                            className="bg-primary text-primary-foreground hover:bg-primary/90 font-black h-12 px-8 shadow-lg shadow-primary/10 transition-all active:scale-95"
                            disabled={
                                (step === 1 && !selectedService) ||
                                (step === 2 && !selectedBarber) ||
                                (step === 3 && (!date || !selectedTime))
                            }
                        >
                            Siguiente Paso
                            <ChevronRight className="w-5 h-5 ml-2" />
                        </Button>
                    ) : (
                        <Button
                            onClick={handleBook}
                            className="bg-primary text-primary-foreground hover:bg-primary/90 font-black h-12 px-10 shadow-xl shadow-primary/20 transition-all active:scale-[0.98]"
                            disabled={!formData.name || !formData.phone || loading}
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="w-5 h-5 mr-3 animate-spin" />
                                    Reservando...
                                </>
                            ) : (
                                <>
                                    Confirmar Reserva
                                    <Check className="w-5 h-5 ml-3" />
                                </>
                            )}
                        </Button>
                    )}
                </CardFooter>
            </Card>
        </div>
    );
}
