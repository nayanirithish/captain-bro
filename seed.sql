-- Seed Categories
INSERT INTO public.categories (id, name, icon, color) VALUES
('chicken', 'Fresh Chicken', '🍗', '#8B0000'),
('mutton', 'Premium Mutton', '🥩', '#5C4033'),
('fish', 'Fresh Fishes', '🐟', '#006994'),
('prawns', 'Fresh Prawns', '🦐', '#FF7F50'),
('vegetables', 'Fresh Vegetables', '🥬', '#2E8B57'),
('fruits', 'Fresh Fruits', '🍎', '#FF0000'),
('grocery', 'Daily Grocery', '🛍️', '#FFA500')
ON CONFLICT (id) DO NOTHING;

-- Seed Products
INSERT INTO public.products (id, name, description, price, original_price, discount, weight, image, category, in_stock, rating) VALUES
('p1', 'Tender Chicken Curry Cut', 'Fresh, skinless, bone-in chicken curry cut sourced directly from local farms. Sized perfectly for authentic curries.', 240, 260, '10% OFF', '500g', 'chicken-curry.png', 'chicken', true, 4.8),
('p2', 'Premium Goat Mutton (Bone-in)', 'Juicy and tender cuts of fresh goat meat, perfect for slow cooking, mutton biryani, and rich masalas.', 450, 480, '6% OFF', '500g', 'mutton-curry.png', 'mutton', true, 4.9),
('p3', 'Fresh Koramanu (Murrel Fish)', 'Highly sought-after local black murrel fish, cleaned, scaled, and sliced. Ready for frying or traditional tamarind curry.', 380, 400, '5% OFF', '500g', 'koramanu-fish.png', 'fish', true, 4.7),
('p4', 'Jumbo River Prawns', 'Indulgent, shell-off, de-veined jumbo prawns packed fresh with zero preservatives.', 490, 520, '5% OFF', '500g', 'prawns.png', 'prawns', true, 4.6),
('p5', 'Organic Farm Onions', 'Crisp, flavorful farm-grown red onions. Handpicked and stored hygienically.', 35, 40, '12% OFF', '1kg', 'onions.png', 'vegetables', true, 4.7),
('p6', 'Fresh Green Chillies', 'Spicy and sharp green chillies sourced directly from local organic farms in Warangal.', 15, 20, '25% OFF', '250g', 'green-chillies.png', 'vegetables', true, 4.6),
('p7', 'Fresh Coriander Bunch', 'Aromatic and fresh green coriander leaves, harvested daily.', 10, 12, '15% OFF', '1 bunch', 'coriander.png', 'vegetables', true, 4.9),
('p8', 'Organic Lemon Pack', 'Juicy, farm-fresh yellow lemons loaded with Vitamin C.', 20, 25, '20% OFF', '4 pcs', 'lemon.png', 'vegetables', true, 4.8),
('p9', 'Premium Basmati Rice', 'Long-grain, aromatic aged basmati rice, perfect for biryani and pulao.', 120, 140, '14% OFF', '1kg', 'basmati-rice.png', 'grocery', true, 4.9),
('p10', 'Pure Sunflower Cooking Oil', 'Healthy, low-absorbent refined sunflower oil for daily culinary needs.', 145, 160, '9% OFF', '1L', 'cooking-oil.png', 'grocery', true, 4.7),
('p11', 'Fresh Thick Curd Cup', 'Thick, creamy, pasteurized curd made from high-quality milk.', 30, 35, '14% OFF', '500g', 'curd.png', 'grocery', true, 4.8),
('p12', 'Guntur Red Chilli Powder', 'Authentic, bright red, hot chilli powder milled from selected Guntur chillies.', 60, 70, '14% OFF', '250g', 'chilli-powder.png', 'grocery', true, 4.9),
('p13', 'Fresh Ginger Garlic Paste', 'Rich, aromatic paste made from fresh premium quality ginger and garlic.', 45, 55, '18% OFF', '200g', 'ginger-garlic-paste.png', 'grocery', true, 4.8),
('p14', 'Fresh Mint Leaves Bunch', 'Refreshing and aromatic organically grown mint leaves, harvested fresh daily.', 12, 15, '20% OFF', '1 bunch', 'mint.png', 'vegetables', true, 4.8),
('p15', 'Warangal Special Masala', 'A custom premium spice blend crafted for traditional local mutton and chicken dishes.', 80, 100, '20% OFF', '200g', 'masala-powder.png', 'grocery', true, 4.9),
('p16', 'Whole Raw Masala Mix', 'Handpicked whole spices including cardamom, cinnamon, cloves, and bay leaves.', 50, 60, '16% OFF', '100g', 'raw-masala-mix.png', 'grocery', true, 4.7),
('p17', 'Jai Sri Ram Sona Masuri Rice', 'Premium lightweight and aromatic Sona Masuri rice, a staple for local meals.', 70, 80, '12% OFF', '1kg', 'jai-sri-ram-rice.png', 'grocery', true, 4.8),
('p18', 'Fresh Chicken Boneless', 'Tender, skinless, boneless chicken breast cuts, perfect for grilling, frying, and stir-fries.', 320, 350, '8% OFF', '500g', 'chicken-boneless.png', 'chicken', true, 4.9),
('p19', 'Juicy Chicken Drumsticks', 'Fresh chicken drumsticks, cleaned and trimmed. Ideal for tandoori and baking.', 260, 290, '10% OFF', '500g', 'chicken-drumstick.png', 'chicken', true, 4.8),
('p20', 'Crispy Chicken Wings', 'Fresh, meaty chicken wings with skin. Perfect for snacks, starters, and bar bites.', 180, 200, '10% OFF', '500g', 'chicken-wings.png', 'chicken', true, 4.7),
('p21', 'Mutton Boneless Cuts', 'Fat-free, boneless chunks of tender goat meat, cut to perfection for dry fry or mutton tikka.', 580, 620, '6% OFF', '500g', 'mutton-boneless.png', 'mutton', true, 4.9),
('p22', 'Rava Fish Fry Cut', 'Cleaned, sliced fish pieces seasoned and ready for traditional rava fish fry.', 290, 320, '9% OFF', '500g', 'rava-fish.png', 'fish', true, 4.6),
('p23', 'Organic Sweet Bananas', 'Perfectly ripe, sweet organic bananas sourced from local farmers in Telangana.', 60, 75, '20% OFF', '1 dozen', 'banana.png', 'fruits', true, 4.8),
('p24', 'Fresh Red Apple', 'Fresh, juicy and crisp red apples imported from premium orchards.', 150, 180, '16% OFF', '1kg', 'apple.png', 'fruits', true, 4.8),
('p26', 'Organic Papaya', 'Sweet and nutritious farm-fresh organic papaya.', 50, 65, '23% OFF', '1 pc', 'papaya.png', 'fruits', true, 4.7),
('p27', 'Fresh Pomegranate', 'Premium ruby-red pomegranates packed with antioxidants.', 160, 200, '20% OFF', '1kg', 'pomegranate.png', 'fruits', true, 4.8),
('p28', 'Fresh Seedless Grapes', 'Crisp, sweet, and seedless green and purple grapes.', 90, 110, '18% OFF', '500g', 'grapes.png', 'fruits', true, 4.6),
('p29', 'Sweet Paan', 'Traditional sweet paan filled with gulkand, cherries, and sweet spices for a perfect dessert digestive.', 25, 30, '16% OFF', '1 pc', 'sweet-paan.png', 'grocery', true, 4.9),
('p30', 'Gulab Jamun', 'Soft, delicious, rose-syrup soaked sweet milk dumplings.', 50, 60, '16% OFF', '2 pcs', 'gulab-jamun.png', 'grocery', true, 4.9),
('p31', 'Sprite (750ml)', 'Ice-cold refreshing lemon-lime carbonated beverage.', 45, 50, '10% OFF', '750ml', 'sprite.png', 'grocery', true, 4.8),
('p32', 'Thums Up (750ml)', 'Strong carbonated cola drink with a spicy bite.', 45, 50, '10% OFF', '750ml', 'thums-up.png', 'grocery', true, 4.8),
('p33', 'Vanilla Ice Cream', 'Classic rich and creamy vanilla bean ice cream.', 60, 70, '14% OFF', '250g', 'vanilla-ice-cream.png', 'grocery', true, 4.8),
('p34', 'Double Ka Meetha', 'Delectable bread pudding sweet soaked in cardamom syrup and garnished with dry fruits.', 80, 100, '20% OFF', '200g', 'double-ka-meetha.png', 'grocery', true, 4.9),
('p35', 'Thick Curd', 'Thick, creamy and pasteurized fresh dairy curd.', 30, 40, '25% OFF', '500g', 'thick-curd.png', 'grocery', true, 4.8)
ON CONFLICT (id) DO NOTHING;
