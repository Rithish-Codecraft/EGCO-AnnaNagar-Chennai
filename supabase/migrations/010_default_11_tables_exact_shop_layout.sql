-- Lock in the user's exact 11 arranged shop tables as defaults, renumbered 1..11
-- WITHOUT altering any table's (x, y) location, size, shape, zone, or rotation.
--   Indoor  (6 tables, 4-seat square 0.90m × 0.90m): 1–6
--   Outdoor (5 tables, 4-seat square 0.90m × 0.90m): 7–11

DELETE FROM public.restaurant_tables;

INSERT INTO public.restaurant_tables
  (code, label, capacity, zone, x, y, width, depth, rotation, shape, aligned_wall, is_locked, sort_order)
VALUES
  ('1',  '1',  4, 'indoor',    1.50, 4.50, 0.90, 0.90, 0, 'rect', NULL,  false, 1),
  ('2',  '2',  4, 'indoor',    3.25, 4.50, 0.90, 0.90, 0, 'rect', NULL,  false, 2),
  ('3',  '3',  4, 'indoor',    5.00, 4.50, 0.90, 0.90, 0, 'rect', NULL,  false, 3),
  ('4',  '4',  4, 'indoor',    7.00, 4.50, 0.90, 0.90, 0, 'rect', NULL,  false, 4),
  ('5',  '5',  4, 'indoor',    1.50, 6.00, 0.90, 0.90, 0, 'rect', NULL,  false, 5),
  ('6',  '6',  4, 'indoor',    3.25, 6.00, 0.90, 0.90, 0, 'rect', NULL,  false, 6),
  ('7',  '7',  4, 'courtyard', 1.25, 1.50, 0.90, 0.90, 0, 'rect', NULL,  false, 7),
  ('8',  '8',  4, 'courtyard', 2.75, 1.50, 0.90, 0.90, 0, 'rect', NULL,  false, 8),
  ('9',  '9',  4, 'courtyard', 4.25, 1.50, 0.90, 0.90, 0, 'rect', NULL,  false, 9),
  ('10', '10', 4, 'courtyard', 5.50, 1.50, 0.90, 0.90, 0, 'rect', NULL,  false, 10),
  ('11', '11', 4, 'courtyard', 6.95, 1.50, 0.90, 0.90, 0, 'rect', 'B-C', false, 11);
