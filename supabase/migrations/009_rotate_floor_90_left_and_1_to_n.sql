-- Rotate EGCO Anna Nagar East 2D floorplan 90° left (CCW):
--   Outdoor: top 8m × 3m (y ∈ [0, 3])
--   Indoor:  bottom 8m × 5m (y ∈ [3, 8])
--   Counter: bottom-right 3.15m × 1.75m (x ∈ [4.85, 8], y ∈ [6.25, 8])
-- Make all 4-person tables square (0.90m × 0.90m) and renumber tables 1..12.

DELETE FROM public.restaurant_tables;

INSERT INTO public.restaurant_tables
  (code, label, capacity, zone, x, y, width, depth, rotation, shape, aligned_wall, is_locked, sort_order)
VALUES
  ('1',  '1',  2, 'indoor',    1.15, 7.05, 0.75, 0.75, 0, 'round', 'D-C', false, 1),
  ('2',  '2',  4, 'indoor',    2.65, 6.95, 0.90, 0.90, 0, 'rect',  NULL,  false, 2),
  ('3',  '3',  2, 'indoor',    2.00, 5.55, 0.75, 0.75, 0, 'round', NULL,  false, 3),
  ('4',  '4',  4, 'indoor',    1.15, 3.95, 0.90, 0.90, 0, 'rect',  'A-D', false, 4),
  ('5',  '5',  4, 'indoor',    2.65, 3.95, 0.90, 0.90, 0, 'rect',  NULL,  false, 5),
  ('6',  '6',  2, 'indoor',    4.65, 5.45, 0.75, 0.75, 0, 'round', NULL,  false, 6),
  ('7',  '7',  6, 'indoor',    5.15, 3.80, 1.50, 0.80, 0, 'rect',  NULL,  false, 7),
  ('8',  '8',  4, 'indoor',    6.95, 4.05, 0.90, 0.90, 0, 'rect',  'B-C', false, 8),
  ('9',  '9',  2, 'courtyard', 1.15, 1.50, 0.75, 0.75, 0, 'round', NULL,  false, 9),
  ('10', '10', 4, 'courtyard', 2.85, 1.50, 0.90, 0.90, 0, 'rect',  NULL,  false, 10),
  ('11', '11', 6, 'courtyard', 5.00, 1.35, 1.55, 0.80, 0, 'rect',  'A-B', false, 11),
  ('12', '12', 4, 'courtyard', 6.95, 1.50, 0.90, 0.90, 0, 'rect',  'B-C', false, 12);
