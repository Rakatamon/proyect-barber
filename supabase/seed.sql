
-- SEED DATA for BarberApp

-- INSERT SERVICES
INSERT INTO public.services (name, description, duration, price, image_url, is_active)
VALUES
  ('Corte Clásico', 'Corte de cabello tradicional con tijera y máquina, lavado incluido.', 45, 25.00, 'https://images.unsplash.com/photo-1599351431202-6e0000000000?w=800&q=80', true),
  ('Afeitado Premium', 'Afeitado con navaja, toallas calientes y aceites esenciales.', 30, 20.00, 'https://images.unsplash.com/photo-1503951914875-452162b7f30a?w=800&q=80', true),
  ('Barba y Cabello', 'Servicio completo: corte de cabello y perfilado de barba.', 60, 40.00, 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?w=800&q=80', true),
  ('Corte Infantil', 'Corte de cabello para niños menores de 12 años.', 30, 18.00, 'https://images.unsplash.com/photo-1599351431673-000000000000?w=800&q=80', true);

-- INSERT BARBERS
-- Note: User IDs are NULL here. In a real scenario, you'd link these to actual auth users.
INSERT INTO public.barbers (name, bio, image_url, is_active)
VALUES
  ('Carlos Ruiz', 'Maestro barbero con más de 10 años de experiencia en cortes clásicos.', 'https://images.unsplash.com/photo-1583900985737-6d1e2165f1e8?w=800&q=80', true),
  ('Ana López', 'Especialista en estilismo moderno y tratamientos faciales.', 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=800&q=80', true),
  ('David Kim', 'Experto en degradados y diseños urbanos.', 'https://images.unsplash.com/photo-1531384441138-2736e62e0919?w=800&q=80', true);

-- INSERT WORKING HOURS (Default: Mon-Fri 9-6 for all)
INSERT INTO public.working_hours (barber_id, day_of_week, start_time, end_time, is_off)
SELECT id, day, '09:00:00', '18:00:00', false
FROM public.barbers
CROSS JOIN generate_series(1, 5) AS day; -- 1=Mon, 5=Fri

-- INSERT SAMPLE APPOINTMENTS (Optional, requires valid customer_id usually, but we allow null for guests)
-- Inserting a few fake guest appointments
INSERT INTO public.appointments (barber_id, service_id, start_time, end_time, status, customer_name, customer_phone, customer_email)
SELECT 
  (SELECT id FROM public.barbers LIMIT 1),
  (SELECT id FROM public.services LIMIT 1),
  NOW() + interval '1 day',
  NOW() + interval '1 day 45 minutes',
  'pending',
  'Juan Pérez',
  '555-0101',
  'juan.perez@example.com';

INSERT INTO public.appointments (barber_id, service_id, start_time, end_time, status, customer_name, customer_phone, customer_email)
SELECT 
  (SELECT id FROM public.barbers OFFSET 1 LIMIT 1),
  (SELECT id FROM public.services OFFSET 1 LIMIT 1),
  NOW() + interval '2 days 10 hours',
  NOW() + interval '2 days 10 hours 30 minutes',
  'confirmed',
  'María Gómez',
  '555-0102',
  'maria.gomez@example.com';
