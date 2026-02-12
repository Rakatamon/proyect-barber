
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function Hero() {
    return (
        <section className="relative flex min-h-[85vh] flex-col items-center justify-center overflow-hidden bg-background py-20 px-4 text-center">
            {/* Background Gradient/Pattern */}
            <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-neutral-900 via-background to-background opacity-80" />

            {/* Content */}
            <div className="relative z-10 max-w-4xl space-y-8 animate-in fade-in zoom-in duration-700">
                <h1 className="font-serif text-5xl font-bold tracking-tight sm:text-7xl lg:text-8xl">
                    El Arte de la <span className="text-primary block mt-2">Masculinidad</span>
                </h1>
                <p className="mx-auto max-w-2xl text-lg text-muted-foreground sm:text-xl font-light">
                    Experimenta un servicio de barbería premium donde la tradición se encuentra con el estilo moderno.
                    Cortes precisos, afeitados clásicos y atención personalizada.
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
                    <Button asChild size="lg" className="h-14 px-8 text-lg font-semibold bg-primary text-primary-foreground hover:bg-primary/90 shadow-[0_0_20px_rgba(var(--primary),0.3)] transition-all hover:scale-105">
                        <Link href="/book">Reservar Cita</Link>
                    </Button>
                    <Button asChild variant="outline" size="lg" className="h-14 px-8 text-lg border-primary/20 hover:bg-primary/10 hover:text-primary transition-all">
                        <Link href="#services">Ver Servicios</Link>
                    </Button>
                </div>
            </div>

            {/* Decorative Elements */}
            <div className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce">
                <span className="text-muted-foreground text-sm tracking-widest uppercase">Scroll</span>
            </div>
        </section>
    );
}
