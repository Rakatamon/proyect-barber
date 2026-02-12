
import Link from 'next/link';
import { Scissors } from 'lucide-react';

export default function Footer() {
    return (
        <footer className="border-t bg-card text-card-foreground">
            <div className="container flex flex-col items-center justify-between gap-4 py-10 md:h-24 md:flex-row md:py-0 px-4">
                <div className="flex flex-col items-center gap-4 px-8 md:flex-row md:gap-2 md:px-0">
                    <Scissors className="h-6 w-6 text-primary" />
                    <p className="text-center text-sm leading-loose md:text-left">
                        © {new Date().getFullYear()} Barbería Estética. Todos los derechos reservados.
                    </p>
                </div>
                <div className="flex gap-4">
                    <Link href="#" className="text-sm font-medium hover:text-primary">Instagram</Link>
                    <Link href="#" className="text-sm font-medium hover:text-primary">Facebook</Link>
                </div>
            </div>
        </footer>
    );
}
