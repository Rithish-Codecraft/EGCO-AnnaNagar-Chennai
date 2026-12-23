-- 005_seed_egco_catalog.sql
-- Seed EGCO — Anna Nagar East settings, 14 tables, 7 categories, and 25 authentic dishes.

INSERT INTO public.restaurant_settings (
  id, shop_name, short_mark, tagline, address, phone, timezone,
  open_time, close_time, currency_symbol, loyalty_threshold, loyalty_program_name, staff_auth_paused
)
VALUES (
  'egco-anna-nagar-east',
  'EGCO — Anna Nagar East',
  'EGCO',
  'Eggs & Specialty Coffee · All-Day Cafe & Continental Kitchen',
  'No. 18/81, F Block, 2nd Main Road, Anna Nagar East, Chennai – 600102',
  '+91 44 4800 2026',
  'Asia/Kolkata',
  '07:30',
  '23:30',
  '₹',
  600,
  'EGCO Club',
  true
)
ON CONFLICT (id) DO UPDATE SET
  shop_name = EXCLUDED.shop_name,
  tagline = EXCLUDED.tagline,
  address = EXCLUDED.address,
  open_time = EXCLUDED.open_time,
  close_time = EXCLUDED.close_time,
  loyalty_threshold = EXCLUDED.loyalty_threshold;

-- 14 Tables laid out inside polygon A(0,0), B(15,0), C(15,9.5), D(0,7.5)
INSERT INTO public.restaurant_tables (code, label, capacity, zone, x, y, width, depth, rotation, shape, aligned_wall, is_locked, sort_order)
VALUES
  ('T01', 'T01', 2, 'indoor',   2.60, 1.35, 1.00, 1.00, 0,    'round', 'A-B', false, 1),
  ('T02', 'T02', 2, 'indoor',   4.45, 1.35, 1.00, 1.00, 0,    'round', 'A-B', false, 2),
  ('T03', 'T03', 4, 'indoor',   6.80, 1.40, 1.50, 1.00, 0,    'rect',  'A-B', false, 3),
  ('T04', 'T04', 4, 'indoor',   9.10, 1.40, 1.50, 1.00, 0,    'rect',  'A-B', false, 4),
  ('T05', 'T05', 6, 'indoor',  12.10, 1.55, 2.20, 1.15, 0,    'rect',  'A-B', false, 5),
  ('T06', 'T06', 4, 'indoor',   3.55, 3.65, 1.50, 1.00, 0,    'rect',  NULL,  false, 6),
  ('T07', 'T07', 4, 'indoor',   6.20, 3.65, 1.50, 1.00, 0,    'rect',  NULL,  false, 7),
  ('T08', 'T08', 2, 'indoor',   8.85, 3.65, 1.05, 1.05, 0,    'round', NULL,  false, 8),
  ('T09', 'T09', 8, 'courtyard',12.35, 4.15, 2.40, 1.25, 90,   'rect',  'B-C', false, 9),
  ('T10', 'T10', 4, 'indoor',   3.10, 6.05, 1.50, 1.00, 7.59, 'rect',  'D-C', false, 10),
  ('T11', 'T11', 2, 'indoor',   5.25, 6.35, 1.00, 1.00, 0,    'round', NULL,  false, 11),
  ('T12', 'T12', 4, 'courtyard', 9.95, 6.80, 1.50, 1.00, 7.59, 'rect',  'D-C', false, 12),
  ('T13', 'T13', 6, 'courtyard',12.40, 7.20, 2.10, 1.10, 7.59, 'rect',  'D-C', false, 13),
  ('T14', 'T14', 2, 'courtyard', 9.95, 4.45, 1.05, 1.05, 0,    'round', NULL,  false, 14)
ON CONFLICT (code) DO NOTHING;

-- 7 Curated Menu Categories
INSERT INTO public.menu_categories (id, slug, code, name, source_brand, description, image_path, sort_order)
VALUES
  ('cat-eggs',      'poached-specialty-eggs',  '01', 'Poached & Specialty Eggs',       'Egg & Kitchen', 'Signature egg creations plated with house sourdough, bold spices & velvety emulsions.', '/images/dishes/curry-leaves-benedict.webp', 1),
  ('cat-platters',  'breakfast-platters',      '02', 'Breakfast Platters & Omelettes', 'Egg & Kitchen', 'Hearty morning boards, golden Spanish tortillas & soft truffle-laced scrambles.',       '/images/dishes/english-breakfast-platter.webp', 2),
  ('cat-toasts',    'open-toasts-sandwiches',  '03', 'Open Toasts & Sandwiches',       'Egg & Kitchen', 'Artisan levain sourdough open toasts and brioche sandwiches paired with skin-on fries.', '/images/dishes/harissa-paneer-toast.webp', 3),
  ('cat-pasta',     'pasta-carbonara-ramen',   '04', 'Pasta & Carbonara Ramen',        'Egg & Kitchen', 'Small-batch pasta classics and EGCO''s viral cured-yolk Carbonara Ramen.',               '/images/dishes/carbonara-ramen.webp', 4),
  ('cat-sweet',     'sweet-toasts-waffles',    '05', 'Sweet Toasts & Waffles',         'Egg & Kitchen', 'Caramelized brown-butter brioche, crisp Belgian waffles & berry granola bowls.',        '/images/dishes/caramelized-butter-french-toast.webp', 5),
  ('cat-espresso',  'espresso-hot-coffee',     '06', 'Espresso & Hot Coffee',          'Coffee Bar',    'Single-estate Chikmagalur espresso pulled fresh and paired with silky micro-foam.',     '/images/dishes/biscoff-choco-bombon.webp', 6),
  ('cat-coldbrew',  'cold-coffees-matcha',     '07', 'Canned Cold Coffees & Matcha',   'Coffee Bar',    'EGCO''s signature grab-and-go cold coffee cans & ceremonial Japanese matcha.',          '/images/dishes/canned-salted-caramel-cold-coffee.webp', 7)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  image_path = EXCLUDED.image_path,
  sort_order = EXCLUDED.sort_order;

-- 25 Authentic EGCO Dishes
INSERT INTO public.menu_items (
  id, slug, category_id, source_brand, name, short_tag, description, price,
  dietary, time_window, is_signature, is_combo, is_beverage, in_stock, image_path, addons, sort_order
)
VALUES
  -- 01 Poached & Specialty Eggs
  ('curry-leaves-benedict', 'curry-leaves-benedict', 'cat-eggs', 'Egg & Kitchen',
   'Curry Leaves Benedict', 'Chef''s Icon',
   'Two silky poached farm eggs resting on charred sourdough with South Indian tempered curry-leaf hollandaise, pink peppercorn oil, and crisp skin-on fries.',
   460, 'egg', 'all_day', true, false, false, true, '/images/dishes/curry-leaves-benedict.webp',
   '[{"id":"extra-poached-egg","name":"Extra Poached Egg","price":60},{"id":"extra-sourdough","name":"Extra Sourdough Slice","price":70},{"id":"truffle-fries","name":"Upgrade to Truffle Fries","price":140}]'::jsonb, 1),

  ('shakshuka-sourdough', 'shakshuka-sourdough', 'cat-eggs', 'Egg & Kitchen',
   'Classic Shakshuka & Sourdough', 'Baked Skillet',
   'Slow-roasted San Marzano tomato, charred bell pepper, and smoked cumin skillet topped with baked eggs, creamy sheep-milk feta, fresh dill, and warm sourdough.',
   360, 'egg', 'all_day', true, false, false, true, '/images/dishes/shakshuka-sourdough.webp',
   '[{"id":"extra-poached-egg","name":"Extra Baked Egg","price":60},{"id":"extra-sourdough","name":"Extra Sourdough Slice","price":70},{"id":"extra-feta","name":"Whipped Feta Side","price":80}]'::jsonb, 2),

  ('turkish-eggs-labneh', 'turkish-eggs-labneh', 'cat-eggs', 'Egg & Kitchen',
   'Turkish Eggs over Beetroot Labneh', 'Vibrant Plate',
   'Soft-poached eggs draped over house-strained garlic & roasted beetroot labneh, finished with sizzling Aleppo chilli butter, toasted pine nuts, and blistered sourdough.',
   335, 'egg', 'all_day', true, false, false, true, '/images/dishes/turkish-eggs-labneh.webp',
   '[{"id":"extra-poached-egg","name":"Extra Poached Egg","price":60},{"id":"extra-sourdough","name":"Extra Sourdough Slice","price":70}]'::jsonb, 3),

  ('caramelized-chilli-oil-eggs', 'caramelized-chilli-oil-eggs', 'cat-eggs', 'Egg & Kitchen',
   'Caramelized Chilli Oil Eggs', 'House Crunch',
   'Jammy soft-set farm eggs basted in caramelized shallot & crispy garlic chilli oil, scattered with chives and sesame over toasted country sourdough.',
   325, 'egg', 'all_day', false, false, false, true, '/images/dishes/caramelized-chilli-oil-eggs.webp',
   '[{"id":"extra-poached-egg","name":"Extra Jammy Egg","price":60},{"id":"extra-sourdough","name":"Extra Sourdough Slice","price":70}]'::jsonb, 4),

  -- 02 Breakfast Platters & Omelettes
  ('english-breakfast-platter', 'english-breakfast-platter', 'cat-platters', 'Egg & Kitchen',
   'EGCO English Breakfast Platter', 'Morning Combo',
   'Our grand morning board with eggs your way, herb-crusted hash browns, slow-simmered baked beans, blistered vine tomatoes, roasted button mushrooms, grilled chicken sausage, sourdough, and fresh seasonal juice.',
   650, 'non-veg', 'breakfast', true, true, false, true, '/images/dishes/english-breakfast-platter.webp',
   '[{"id":"extra-poached-egg","name":"Extra Egg","price":60},{"id":"extra-sausage","name":"Extra Chicken Sausage","price":110},{"id":"extra-espresso","name":"Add Single-Estate Espresso","price":130}]'::jsonb, 5),

  ('egco-sunrise-medley', 'egco-sunrise-medley', 'cat-platters', 'Egg & Kitchen',
   'EGCO Sunrise Medley', 'Veg-Egg Combo',
   'Fluffy herb-folded scramble paired with roasted garlic mushrooms, golden potato rosti, blistered tomato, whipped feta sourdough toast, and a crisp orange-mint refresher.',
   540, 'egg', 'breakfast', false, true, false, true, '/images/dishes/egco-sunrise-medley.webp',
   '[{"id":"extra-sourdough","name":"Extra Sourdough Slice","price":70},{"id":"truffle-fries","name":"Side Truffle Fries","price":140}]'::jsonb, 6),

  ('spanish-potato-omelette', 'spanish-potato-omelette', 'cat-platters', 'Egg & Kitchen',
   'Classic Spanish Omelette', 'Golden Tortilla',
   'Thick, custardy tortilla española slow-cooked with olive-oil confit potatoes, sweet caramelized onions, sea salt, and roasted garlic aioli on the side.',
   490, 'egg', 'all_day', false, false, false, true, '/images/dishes/spanish-potato-omelette.webp',
   '[{"id":"extra-sourdough","name":"Extra Sourdough Slice","price":70},{"id":"extra-cheese","name":"Aged Cheddar Melt","price":75}]'::jsonb, 7),

  ('mushroom-cream-scramble', 'mushroom-cream-scramble', 'cat-platters', 'Egg & Kitchen',
   'Truffle Mushroom Scramble', 'Silky Classic',
   'Velvety soft-scrambled eggs gently folded with mascarpone cream cheese, thyme-roasted wild mushrooms, and a whisper of black truffle oil on sourdough.',
   365, 'egg', 'all_day', false, false, false, true, '/images/dishes/mushroom-cream-scramble.webp',
   '[{"id":"extra-poached-egg","name":"Extra Egg","price":60},{"id":"extra-sourdough","name":"Extra Sourdough Slice","price":70}]'::jsonb, 8),

  -- 03 Open Toasts & Sandwiches
  ('harissa-paneer-toast', 'harissa-paneer-toast', 'cat-toasts', 'Egg & Kitchen',
   'Harissa Paneer Open Toast', 'Smoky Veg',
   'Char-seared artisan cottage cheese glazed in smoky North African harissa, perched on whipped hummus sourdough with pickled shallots and micro cilantro.',
   395, 'veg', 'all_day', true, false, false, true, '/images/dishes/harissa-paneer-toast.webp',
   '[{"id":"extra-poached-egg","name":"Top with Poached Egg","price":60},{"id":"truffle-fries","name":"Add Truffle Fries","price":140}]'::jsonb, 9),

  ('burrata-pesto-toast', 'burrata-pesto-toast', 'cat-toasts', 'Egg & Kitchen',
   'Burrata & Basil Pesto Open Toast', 'Artisan Cheese',
   'Cream-filled fresh burrata torn over crusty levain toast with jewel-like heirloom cherry tomatoes, Genovese basil pesto, and aged balsamic pearls.',
   425, 'veg', 'all_day', false, false, false, true, '/images/dishes/burrata-pesto-toast.webp',
   '[{"id":"extra-sourdough","name":"Extra Sourdough Slice","price":70},{"id":"truffle-fries","name":"Add Truffle Fries","price":140}]'::jsonb, 10),

  ('pesto-chicken-sandwich', 'pesto-chicken-sandwich', 'cat-toasts', 'Egg & Kitchen',
   'Grilled Pesto Chicken Sandwich', 'With Fries',
   'Herb-marinated grilled chicken breast layered with bright basil pesto aioli, melted mozzarella, and crisp arugula in toasted sourdough, served with skin-on fries.',
   475, 'non-veg', 'all_day', false, false, false, true, '/images/dishes/pesto-chicken-sandwich.webp',
   '[{"id":"truffle-fries","name":"Upgrade to Truffle Fries","price":140},{"id":"extra-poached-egg","name":"Add Fried Egg","price":60}]'::jsonb, 11),

  ('cajun-chicken-sandwich', 'cajun-chicken-sandwich', 'cat-toasts', 'Egg & Kitchen',
   'Spiced Cajun Chicken Sandwich', 'Bestseller',
   'Smoky Cajun-rubbed chicken thighs, slow-caramelized onions, sharp cheddar, and chipotle slaw inside a glossy butter-toasted brioche bun with golden fries.',
   485, 'non-veg', 'all_day', true, false, false, true, '/images/dishes/cajun-chicken-sandwich.webp',
   '[{"id":"truffle-fries","name":"Upgrade to Truffle Fries","price":140},{"id":"extra-cheese","name":"Double Cheddar","price":75}]'::jsonb, 12),

  ('classic-blt-sourdough', 'classic-blt-sourdough', 'cat-toasts', 'Egg & Kitchen',
   'Classic Bacon BLT', 'Smoked Bacon',
   'Crisp applewood-smoked pork bacon stacked with chilled baby romaine, sweet vine tomatoes, and roasted garlic mayo between thick sourdough slices with fries.',
   550, 'non-veg', 'all_day', false, false, false, true, '/images/dishes/classic-blt-sourdough.webp',
   '[{"id":"extra-poached-egg","name":"Add Fried Egg","price":60},{"id":"truffle-fries","name":"Upgrade to Truffle Fries","price":140}]'::jsonb, 13),

  -- 04 Pasta & Carbonara Ramen
  ('carbonara-ramen', 'carbonara-ramen', 'cat-pasta', 'Egg & Kitchen',
   'EGCO Carbonara Ramen', 'Signature Bowl',
   'Our famed East-meets-Rome fusion: springy ramen noodles emulsified in rich cured egg yolk, aged Parmigiano-Reggiano, toasted spice oil, cracked black pepper, and a jammy yolk crown.',
   490, 'egg', 'lunch_dinner', true, false, false, true, '/images/dishes/carbonara-ramen.webp',
   '[{"id":"extra-poached-egg","name":"Extra Cured Egg Yolk","price":60},{"id":"extra-chicken","name":"Add Herb Grilled Chicken","price":120}]'::jsonb, 14),

  ('aglio-olio-spaghetti', 'aglio-olio-spaghetti', 'cat-pasta', 'Egg & Kitchen',
   'Classic Aglio Olio e Peperoncino', 'Pure Olive Oil',
   'Al dente bronze-die spaghetti tossed with golden confit garlic slivers, extra-virgin olive oil, Calabrian chilli flakes, flat-leaf parsley, and parmesan pangrattato.',
   425, 'veg', 'lunch_dinner', false, false, false, true, '/images/dishes/aglio-olio-spaghetti.webp',
   '[{"id":"extra-chicken","name":"Add Grilled Chicken","price":120},{"id":"extra-sourdough","name":"Add Garlic Sourdough","price":70}]'::jsonb, 15),

  ('creamy-alfredo-penne', 'creamy-alfredo-penne', 'cat-pasta', 'Egg & Kitchen',
   'Roasted Garlic Alfredo Pasta', 'Velvety Cream',
   'Silky slow-reduced parmesan and roasted garlic cream coating al dente penne, tossed with sautéed cremini mushrooms and freshly cracked tellicherry pepper.',
   425, 'veg', 'lunch_dinner', false, false, false, true, '/images/dishes/creamy-alfredo-penne.webp',
   '[{"id":"extra-chicken","name":"Add Grilled Chicken","price":120},{"id":"extra-sourdough","name":"Add Garlic Sourdough","price":70}]'::jsonb, 16),

  ('basil-pesto-pasta', 'basil-pesto-pasta', 'cat-pasta', 'Egg & Kitchen',
   'Genovese Basil Pesto Pasta', 'Fresh Herbs',
   'Fragrant stone-ground sweet basil pesto clinging to ribbon pasta with blistered cherry tomatoes, toasted almond slivers, and shaved aged parmesan.',
   450, 'veg', 'lunch_dinner', false, false, false, true, '/images/dishes/basil-pesto-pasta.webp',
   '[{"id":"extra-chicken","name":"Add Grilled Chicken","price":120},{"id":"extra-cheese","name":"Add Burrata Half","price":140}]'::jsonb, 17),

  -- 05 Sweet Toasts & Waffles
  ('caramelized-butter-french-toast', 'caramelized-butter-french-toast', 'cat-sweet', 'Egg & Kitchen',
   'Caramelized Butter French Toast', 'Crowd Favorite',
   'Thick-cut artisanal brioche soaked in Madagascar vanilla custard, pan-seared in brown butter to a crackling sugar crust, served with warm maple syrup and whipped chantilly.',
   375, 'egg', 'all_day', true, false, false, true, '/images/dishes/caramelized-butter-french-toast.webp',
   '[{"id":"vanilla-gelato","name":"Add Vanilla Gelato Scoop","price":85},{"id":"extra-berries","name":"Fresh Berry Compote","price":75}]'::jsonb, 18),

  ('nutella-chocochip-waffle', 'nutella-chocochip-waffle', 'cat-sweet', 'Egg & Kitchen',
   'Nutella & Chocochip Waffle', 'Crisp Indulgence',
   'Golden crisp Belgian liege waffle generously dressed with warm hazelnut Nutella, dark chocolate callets, toasted hazelnuts, and a scoop of Madagascar vanilla gelato.',
   385, 'veg', 'all_day', false, false, false, true, '/images/dishes/nutella-chocochip-waffle.webp',
   '[{"id":"vanilla-gelato","name":"Extra Gelato Scoop","price":85},{"id":"extra-espresso","name":"Affogato Espresso Shot","price":70}]'::jsonb, 19),

  ('mixed-berry-smoothie-bowl', 'mixed-berry-smoothie-bowl', 'cat-sweet', 'Egg & Kitchen',
   'Mixed Berry Granola Bowl', 'Morning Bowl',
   'Chilled antioxidant blend of wild blueberry, strawberry, and banana topped with honey-toasted oat granola, chia seeds, sliced kiwi, and coconut ribbons.',
   390, 'veg', 'breakfast', false, false, false, true, '/images/dishes/mixed-berry-smoothie-bowl.webp',
   '[{"id":"extra-granola","name":"Extra Toasted Granola","price":60},{"id":"oat-milk","name":"Oat Milk Base","price":65}]'::jsonb, 20),

  -- 06 Espresso & Hot Coffee
  ('biscoff-choco-bombon', 'biscoff-choco-bombon', 'cat-espresso', 'Coffee Bar',
   'Biscoff Choco Bombon', 'House Pour',
   'Double-shot Chikmagalur single-estate espresso poured hot over decadent dark chocolate ganache, sweetened condensed milk, and spiced Lotus Biscoff crumble.',
   310, 'veg', 'all_day', true, false, true, true, '/images/dishes/biscoff-choco-bombon.webp',
   '[{"id":"extra-espresso","name":"Extra Espresso Shot","price":70},{"id":"oat-milk","name":"Oat Milk Splash","price":65}]'::jsonb, 21),

  ('artisan-cappuccino', 'artisan-cappuccino', 'cat-espresso', 'Coffee Bar',
   'Single-Estate Cappuccino', 'Daily Roast',
   'Balanced medium-dark roast Indian single-estate espresso with tasting notes of dark cacao and toasted almond, finished with velvety micro-foam latte art.',
   220, 'veg', 'all_day', false, false, true, true, '/images/dishes/artisan-cappuccino.webp',
   '[{"id":"oat-milk","name":"Oat Milk Upgrade","price":65},{"id":"extra-espresso","name":"Extra Espresso Shot","price":70}]'::jsonb, 22),

  ('salted-caramel-latte', 'salted-caramel-latte', 'cat-espresso', 'Coffee Bar',
   'Salted Caramel Latte', 'Warm Velvet',
   'Silky steamed milk folded with our house-burnt sea-salt caramel reduction and rich double espresso for a smooth, buttery finish.',
   275, 'veg', 'all_day', false, false, true, true, '/images/dishes/salted-caramel-latte.webp',
   '[{"id":"oat-milk","name":"Oat Milk Upgrade","price":65},{"id":"extra-espresso","name":"Extra Espresso Shot","price":70}]'::jsonb, 23),

  -- 07 Canned Cold Coffees & Matcha
  ('canned-salted-caramel-cold-coffee', 'canned-salted-caramel-cold-coffee', 'cat-coldbrew', 'Coffee Bar',
   'Salted Caramel Cold Coffee Can', 'Iconic Can',
   'EGCO''s signature chilled clear-can cold coffee: slow-steeped estate espresso blended creamy with sea-salt caramel and velvety cold foam, ready to sip or take away.',
   375, 'veg', 'all_day', true, false, true, true, '/images/dishes/canned-salted-caramel-cold-coffee.webp',
   '[{"id":"oat-milk","name":"Oat Milk Upgrade","price":65},{"id":"extra-espresso","name":"Extra Cold Shot","price":70}]'::jsonb, 24),

  ('strawberry-matcha-latte', 'strawberry-matcha-latte', 'cat-coldbrew', 'Coffee Bar',
   'Iced Strawberry Ceremonial Matcha', 'Layered Craft',
   'First-harvest Uji ceremonial matcha whisked to bright jade perfection, layered over chilled creamy milk and house-macerated ruby strawberry compote.',
   340, 'veg', 'all_day', true, false, true, true, '/images/dishes/strawberry-matcha-latte.webp',
   '[{"id":"oat-milk","name":"Oat Milk Upgrade","price":65},{"id":"extra-matcha","name":"Double Matcha Whisk","price":90}]'::jsonb, 25)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  price = EXCLUDED.price,
  image_path = EXCLUDED.image_path,
  addons = EXCLUDED.addons,
  sort_order = EXCLUDED.sort_order;
