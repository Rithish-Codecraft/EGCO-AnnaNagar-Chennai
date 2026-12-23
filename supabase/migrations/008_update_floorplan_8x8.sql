-- 008_update_floorplan_8x8.sql
-- Update restaurant_tables to match EGCO Anna Nagar East real-world 8m × (5m Indoor + 3m Outdoor) layout
-- with Back Door (2.5, 0), Main Entrance (2.5, 8), Kitchen Entrance (0, 4), and Triangular Counter.

DELETE FROM public.restaurant_tables;

INSERT INTO public.restaurant_tables (code, label, capacity, zone, x, y, width, depth, rotation, shape, aligned_wall, is_locked, sort_order)
VALUES
  -- Indoor 5m × 8m (x ∈ [0, 5])
  ('T01', 'T01', 2, 'indoor',    0.95, 1.15, 0.75, 0.75, 0,  'round', 'A-D', false, 1),
  ('T02', 'T02', 4, 'indoor',    1.05, 2.65, 1.10, 0.75, 0,  'rect',  NULL,  false, 2),
  ('T03', 'T03', 2, 'indoor',    2.45, 2.00, 0.75, 0.75, 0,  'round', NULL,  false, 3),
  ('T04', 'T04', 4, 'indoor',    4.05, 1.15, 1.10, 0.75, 0,  'rect',  'A-B', false, 4),
  ('T05', 'T05', 4, 'indoor',    4.05, 2.65, 1.10, 0.75, 0,  'rect',  NULL,  false, 5),
  ('T06', 'T06', 2, 'indoor',    2.55, 4.65, 0.75, 0.75, 0,  'round', NULL,  false, 6),
  ('T07', 'T07', 6, 'indoor',    4.20, 5.15, 1.50, 0.80, 90, 'rect',  NULL,  false, 7),
  ('T08', 'T08', 4, 'indoor',    3.95, 6.95, 1.10, 0.75, 0,  'rect',  'D-C', false, 8),
  -- Outdoor 3m × 8m (x ∈ [5, 8])
  ('T09', 'T09', 2, 'courtyard', 6.50, 1.15, 0.75, 0.75, 0,  'round', NULL,  false, 9),
  ('T10', 'T10', 4, 'courtyard', 6.50, 2.85, 1.15, 0.75, 0,  'rect',  NULL,  false, 10),
  ('T11', 'T11', 6, 'courtyard', 6.65, 5.00, 1.55, 0.80, 90, 'rect',  'B-C', false, 11),
  ('T12', 'T12', 4, 'courtyard', 6.50, 6.95, 1.15, 0.75, 0,  'rect',  'D-C', false, 12);
