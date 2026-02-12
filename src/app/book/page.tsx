
import BookingWizard from '@/components/booking/BookingWizard';

export default function BookPage() {
    return (
        <div className="min-h-screen bg-muted/20 py-12">
            <div className="container mx-auto px-4">
                <div className="text-center mb-10">
                    <h1 className="text-4xl font-bold font-serif mb-4">Reserva tu Cita</h1>
                    <p className="text-muted-foreground text-lg">Unos pocos pasos para tu próximo estilo.</p>
                </div>
                <BookingWizard />
            </div>
        </div>
    );
}
