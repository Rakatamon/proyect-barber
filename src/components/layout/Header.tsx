
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Menu, Scissors } from 'lucide-react';

export default function Header() {
    const pathname = usePathname();

    // Hide header on admin routes
    if (pathname?.startsWith('/admin')) {
        return null;
    }

    return (
        <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="container flex h-16 items-center justify-between px-4">
                {/* Logo */}
                <Link href="/" className="flex items-center gap-2">
                    <Scissors className="h-6 w-6 text-primary" />
                    <span className="text-xl font-bold font-serif tracking-tight text-foreground">
                        Barbería <span className="text-primary">Estética</span>
                    </span>
                </Link>

                {/* Desktop Navigation */}
                <nav className="hidden md:flex items-center gap-6">
                    <Link href="/" className="text-sm font-medium text-foreground/80 transition-colors hover:text-primary">
                        Inicio
                    </Link>
                    <Link href="/#services" className="text-sm font-medium text-foreground/80 transition-colors hover:text-primary">
                        Servicios
                    </Link>
                    <Link href="/#barbers" className="text-sm font-medium text-foreground/80 transition-colors hover:text-primary">
                        Equipo
                    </Link>
                    <Link href="/login" className="text-sm font-medium text-foreground/80 transition-colors hover:text-primary">
                        Acceso
                    </Link>
                    <Button asChild className="bg-primary text-primary-foreground hover:bg-primary/90 font-semibold shadow-md">
                        <Link href="/book">Reservar Cita</Link>
                    </Button>
                </nav>

                {/* Mobile Navigation */}
                <div className="md:hidden">
                    <Sheet>
                        <SheetTrigger asChild>
                            <Button variant="ghost" size="icon" className="md:hidden">
                                <Menu className="h-6 w-6" />
                                <span className="sr-only">Toggle menu</span>
                            </Button>
                        </SheetTrigger>
                        <SheetContent side="right" className="w-[300px] sm:w-[400px]">
                            <nav className="flex flex-col gap-4 mt-8">
                                <Link href="/" className="text-lg font-medium hover:text-primary">
                                    Inicio
                                </Link>
                                <Link href="/#services" className="text-lg font-medium hover:text-primary">
                                    Servicios
                                </Link>
                                <Link href="/#barbers" className="text-lg font-medium hover:text-primary">
                                    Equipo
                                </Link>
                                <Link href="/login" className="text-lg font-medium hover:text-primary">
                                    Acceso Admin
                                </Link>
                                <Button asChild className="mt-4 bg-primary text-primary-foreground">
                                    <Link href="/book">Reservar Ahora</Link>
                                </Button>
                            </nav>
                        </SheetContent>
                    </Sheet>
                </div>
            </div>
        </header>
    );
}
