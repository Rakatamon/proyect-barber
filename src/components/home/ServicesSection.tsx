
import { Scissors, Award, Clock, Star } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const services = [
    {
        icon: Scissors,
        title: 'Corte Clásico',
        description: 'Corte de cabello personalizado con lavado y peinado.',
        price: '$25',
        duration: '45 min'
    },
    {
        icon: Award,
        title: 'Afeitado Premium',
        description: 'Afeitado tradicional con toallas calientes y aceites esenciales.',
        price: '$20',
        duration: '30 min'
    },
    {
        icon: Star,
        title: 'Pack Completo',
        description: 'Corte de cabello + Afeitado + Tratamiento facial express.',
        price: '$40',
        duration: '75 min'
    },
    {
        icon: Clock,
        title: 'Retoque de Barba',
        description: 'Perfilado y recorte de barba para mantener tu estilo.',
        price: '$15',
        duration: '20 min'
    }
];

export default function ServicesSection() {
    return (
        <section id="services" className="py-24 bg-muted/30">
            <div className="container px-4 md:px-6">
                <div className="flex flex-col items-center justify-center space-y-4 text-center mb-16">
                    <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-serif">Nuestros Servicios</h2>
                    <p className="max-w-[700px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                        Ofrecemos una experiencia completa de cuidado personal diseñada para el caballero moderno.
                    </p>
                </div>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    {services.map((service, index) => (
                        <Card key={index} className="group hover:border-primary/50 transition-all hover:shadow-lg bg-card/50 backdrop-blur">
                            <CardHeader>
                                <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                                    <service.icon className="h-6 w-6" />
                                </div>
                                <CardTitle className="text-xl">{service.title}</CardTitle>
                                <CardDescription className="text-sm font-medium text-primary">{service.price} • {service.duration}</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <p className="text-sm text-muted-foreground">{service.description}</p>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>
        </section>
    );
}
