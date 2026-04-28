-- =====================================================================
-- HostelKart — Seed Data
-- Run AFTER schema.sql in the Supabase SQL Editor.
-- Notes:
--   * Mock orders/reviews are written WITHOUT a real auth user (user_id NULL where allowed)
--     OR linked to placeholder profiles inserted directly into public.profiles.
--   * Real student accounts will sign up via the app and trigger handle_new_user().
-- =====================================================================

-- Wipe transactional/seed data (idempotent re-seed). Keeps real signups.
delete from public.group_order_members;
delete from public.group_orders;
delete from public.order_items;
delete from public.orders where notes like 'SEED%';
delete from public.product_reviews;
delete from public.complaints where subject like 'SEED%';
delete from public.feedback where message like 'SEED%';
delete from public.cart_items;
delete from public.products;
delete from public.vendors;
delete from public.categories;
delete from public.delivery_slots;
delete from public.profiles where email like '%@seed.hostelkart.local';

-- ---------- DELIVERY SLOTS ----------
insert into public.delivery_slots (id, label, start_time, end_time, capacity) values
  ('11111111-1111-1111-1111-111111111101','Morning (8–10 AM)','08:00','10:00',60),
  ('11111111-1111-1111-1111-111111111102','Afternoon (1–3 PM)','13:00','15:00',60),
  ('11111111-1111-1111-1111-111111111103','Evening (6–8 PM)','18:00','20:00',80);

-- ---------- CATEGORIES ----------
insert into public.categories (id, name, slug, description, display_order) values
  ('22222222-2222-2222-2222-222222222201','Stationery','stationery','Notebooks, pens, files & exam essentials',1),
  ('22222222-2222-2222-2222-222222222202','Food & Snacks','food-snacks','Maggi, chips, biscuits & midnight munchies',2),
  ('22222222-2222-2222-2222-222222222203','Toiletries','toiletries','Soap, shampoo, toothpaste & daily care',3),
  ('22222222-2222-2222-2222-222222222204','Electronics Accessories','electronics','Cables, chargers, earphones & adapters',4),
  ('22222222-2222-2222-2222-222222222205','Clothing Basics','clothing','Tees, socks, innerwear & lounge wear',5),
  ('22222222-2222-2222-2222-222222222206','Study Essentials','study','Calculators, lamps, sticky notes & planners',6);

-- ---------- SEED PROFILES (placeholder, not linked to auth.users) ----------
-- These exist only to satisfy FK on reviews/orders for seed data.
-- They will not be able to log in (no auth.users row).
insert into public.profiles (id, full_name, email, hostel_name, room_number, role) values
  ('33333333-3333-3333-3333-333333333301','Aarav Sharma','aarav@seed.hostelkart.local','Aravali Hostel','A-201','student'),
  ('33333333-3333-3333-3333-333333333302','Priya Iyer','priya@seed.hostelkart.local','Nilgiri Hostel','B-105','student'),
  ('33333333-3333-3333-3333-333333333303','Rahul Verma','rahul@seed.hostelkart.local','Shivalik Hostel','C-310','student'),
  ('33333333-3333-3333-3333-333333333304','Sneha Patel','sneha@seed.hostelkart.local','Aravali Hostel','A-118','student'),
  ('33333333-3333-3333-3333-333333333305','Karan Mehta','karan@seed.hostelkart.local','Vindhya Hostel','D-204','student'),
  ('44444444-4444-4444-4444-444444444401','Ramesh Kumar','ramesh@seed.hostelkart.local',null,null,'vendor'),
  ('44444444-4444-4444-4444-444444444402','Anita Gupta','anita@seed.hostelkart.local',null,null,'vendor'),
  ('44444444-4444-4444-4444-444444444403','Sandeep Rao','sandeep@seed.hostelkart.local',null,null,'vendor'),
  ('44444444-4444-4444-4444-444444444404','Meera Singh','meera@seed.hostelkart.local',null,null,'vendor'),
  ('44444444-4444-4444-4444-444444444405','Vikas Joshi','vikas@seed.hostelkart.local',null,null,'vendor'),
  ('44444444-4444-4444-4444-444444444406','Lata Devi','lata@seed.hostelkart.local',null,null,'vendor'),
  ('44444444-4444-4444-4444-444444444407','Naveen Bhatt','naveen@seed.hostelkart.local',null,null,'vendor'),
  ('44444444-4444-4444-4444-444444444408','Pooja Shah','pooja@seed.hostelkart.local',null,null,'vendor'),
  ('44444444-4444-4444-4444-444444444409','Imran Khan','imran@seed.hostelkart.local',null,null,'vendor'),
  ('44444444-4444-4444-4444-444444444410','Divya Nair','divya@seed.hostelkart.local',null,null,'vendor');

-- ---------- VENDORS ----------
insert into public.vendors (id, user_id, shop_name, description, logo_url, contact_email, contact_phone, is_verified, rating_average) values
  ('55555555-5555-5555-5555-555555555501','44444444-4444-4444-4444-444444444401','Campus Stationers','Your one-stop stationery shop near the main gate.','https://images.unsplash.com/photo-1568667256549-094345857637?w=200','ramesh@vendor.in','+91-9876500001',true,4.6),
  ('55555555-5555-5555-5555-555555555502','44444444-4444-4444-4444-444444444402','Midnight Munchies','Snacks, Maggi & chai 24x7 inside the hostel.','https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=200','anita@vendor.in','+91-9876500002',true,4.8),
  ('55555555-5555-5555-5555-555555555503','44444444-4444-4444-4444-444444444403','Hostel Mart','Daily essentials & toiletries at student prices.','https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=200','sandeep@vendor.in','+91-9876500003',true,4.4),
  ('55555555-5555-5555-5555-555555555504','44444444-4444-4444-4444-444444444404','TechBuddy','Cables, chargers and quick electronics fixes.','https://images.unsplash.com/photo-1518770660439-4636190af475?w=200','meera@vendor.in','+91-9876500004',true,4.5),
  ('55555555-5555-5555-5555-555555555505','44444444-4444-4444-4444-444444444405','Threadly','Comfy basics for hostel life.','https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=200','vikas@vendor.in','+91-9876500005',true,4.3),
  ('55555555-5555-5555-5555-555555555506','44444444-4444-4444-4444-444444444406','Study Hub','Lamps, calculators & focused-study gear.','https://images.unsplash.com/photo-1532619675605-1ede6c2ed2b0?w=200','lata@vendor.in','+91-9876500006',true,4.7),
  ('55555555-5555-5555-5555-555555555507','44444444-4444-4444-4444-444444444407','Pages & Pens','Premium notebooks and writing instruments.','https://images.unsplash.com/photo-1455390582262-044cdead277a?w=200','naveen@vendor.in','+91-9876500007',true,4.2),
  ('55555555-5555-5555-5555-555555555508','44444444-4444-4444-4444-444444444408','Glow Daily','Skincare and toiletries for everyday glow.','https://images.unsplash.com/photo-1556228720-195a672e8a03?w=200','pooja@vendor.in','+91-9876500008',true,4.5),
  ('55555555-5555-5555-5555-555555555509','44444444-4444-4444-4444-444444444409','Snack Stop','Imported snacks, chocolates & energy drinks.','https://images.unsplash.com/photo-1599490659213-e2b9527bd087?w=200','imran@vendor.in','+91-9876500009',true,4.4),
  ('55555555-5555-5555-5555-555555555510','44444444-4444-4444-4444-444444444410','Plug & Play','Earphones, speakers & gaming accessories.','https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?w=200','divya@vendor.in','+91-9876500010',true,4.6);

-- ---------- PRODUCTS (32) ----------
insert into public.products
(id, vendor_id, category_id, name, slug, description, long_description, price, discount_percent, stock_quantity, sku, images, tags, rating_average, review_count, is_featured, is_active, weight_grams) values
-- Stationery
('66666666-0000-0000-0000-000000000001','55555555-5555-5555-5555-555555555501','22222222-2222-2222-2222-222222222201','Classmate 200-Page Notebook','classmate-notebook-200','Single line ruled, A4 size.','Classmate notebook with 200 high-quality pages, perfect for lectures and assignments.',85,10,120,'CM-200',ARRAY['https://images.unsplash.com/photo-1531346878377-a5be20888e57?w=600'],ARRAY['notebook','classmate','college'],4.6,42,true,true,400),
('66666666-0000-0000-0000-000000000002','55555555-5555-5555-5555-555555555507','22222222-2222-2222-2222-222222222201','Reynolds Pens (Pack of 10)','reynolds-pens-10','Smooth blue ball pens.','Iconic Reynolds 045 pens — pack of 10 for endless notes.',150,15,80,'RY-045-10',ARRAY['https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?w=600'],ARRAY['pens','reynolds','exam'],4.7,55,true,true,200),
('66666666-0000-0000-0000-000000000003','55555555-5555-5555-5555-555555555501','22222222-2222-2222-2222-222222222201','Highlighter Set (5 Colors)','highlighter-set','Pastel highlighter set.','Aesthetic pastel highlighters — perfect for color-coded notes.',180,0,60,'HL-5',ARRAY['https://images.unsplash.com/photo-1517842645767-c639042777db?w=600'],ARRAY['highlighter','study'],4.4,21,false,true,180),
('66666666-0000-0000-0000-000000000004','55555555-5555-5555-5555-555555555507','22222222-2222-2222-2222-222222222201','A4 Premium File Folder','a4-file-folder','Plastic file folder.','Sturdy A4 plastic file folder with 20 pockets for assignments and printouts.',220,5,45,'FF-A4-20',ARRAY['https://images.unsplash.com/photo-1568027762272-e4da8b386fe9?w=600'],ARRAY['folder','files'],4.2,12,false,true,300),
('66666666-0000-0000-0000-000000000005','55555555-5555-5555-5555-555555555501','22222222-2222-2222-2222-222222222201','Geometry Box (Camlin)','camlin-geometry','Complete geometry kit.','Camlin geometry box with compass, scale, protractor and divider.',250,20,40,'CGB-1',ARRAY['https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=600'],ARRAY['geometry','camlin','engineering'],4.5,18,true,true,250),

-- Food & Snacks
('66666666-0000-0000-0000-000000000006','55555555-5555-5555-5555-555555555502','22222222-2222-2222-2222-222222222202','Maggi 2-Min Noodles (Pack of 12)','maggi-pack-12','Classic masala flavor.','12-pack of Maggi 2-Min noodles — your hostel midnight survival kit.',180,5,200,'MG-12',ARRAY['https://images.unsplash.com/photo-1612927601601-6638404737ce?w=600'],ARRAY['maggi','noodles','snack'],4.9,98,true,true,1080),
('66666666-0000-0000-0000-000000000007','55555555-5555-5555-5555-555555555509','22222222-2222-2222-2222-222222222202','Lays Chips Variety Pack (10)','lays-variety-10','Assorted flavors.','10-pack of Lays chips in your favorite assorted flavors.',150,10,150,'LY-10',ARRAY['https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=600'],ARRAY['chips','lays','snack'],4.5,67,true,true,500),
('66666666-0000-0000-0000-000000000008','55555555-5555-5555-5555-555555555502','22222222-2222-2222-2222-222222222202','Parle-G Family Pack','parle-g','Classic glucose biscuits.','Parle-G biscuits family pack — chai ka asli yaar.',60,0,180,'PG-FP',ARRAY['https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=600'],ARRAY['biscuit','parle','tea'],4.8,84,false,true,800),
('66666666-0000-0000-0000-000000000009','55555555-5555-5555-5555-555555555509','22222222-2222-2222-2222-222222222202','Dairy Milk Silk (Pack of 4)','dairy-milk-silk-4','Premium chocolate.','4-pack of Cadbury Dairy Milk Silk — for those treat-yourself moments.',280,15,90,'DMS-4',ARRAY['https://images.unsplash.com/photo-1623660053975-cf75a8be0908?w=600'],ARRAY['chocolate','cadbury'],4.7,52,true,true,400),
('66666666-0000-0000-0000-000000000010','55555555-5555-5555-5555-555555555502','22222222-2222-2222-2222-222222222202','Bru Instant Coffee 100g','bru-coffee','Premix instant coffee.','Rich Bru instant coffee — 100g jar to power your all-nighters.',195,10,75,'BR-100',ARRAY['https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=600'],ARRAY['coffee','bru','study'],4.6,38,false,true,100),
('66666666-0000-0000-0000-000000000011','55555555-5555-5555-5555-555555555509','22222222-2222-2222-2222-222222222202','Red Bull Energy Drink (4-Pack)','redbull-4','250ml cans.','Red Bull 4-pack — wings for your deadlines.',460,5,60,'RB-4',ARRAY['https://images.unsplash.com/photo-1622543925917-763c34d1a86e?w=600'],ARRAY['energy','redbull'],4.4,29,false,true,1000),

-- Toiletries
('66666666-0000-0000-0000-000000000012','55555555-5555-5555-5555-555555555503','22222222-2222-2222-2222-222222222203','Colgate MaxFresh 150g','colgate-maxfresh','Mint gel toothpaste.','Colgate MaxFresh toothpaste — long-lasting freshness.',95,5,120,'CG-150',ARRAY['https://images.unsplash.com/photo-1559591935-c6c92c6f02c4?w=600'],ARRAY['toothpaste','colgate'],4.5,33,false,true,150),
('66666666-0000-0000-0000-000000000013','55555555-5555-5555-5555-555555555508','22222222-2222-2222-2222-222222222203','Dove Beauty Bar (Pack of 3)','dove-soap-3','Moisturizing soap.','Dove Beauty Bar pack of 3 — gentle on skin, daily use.',225,10,90,'DV-3',ARRAY['https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600'],ARRAY['soap','dove'],4.7,46,true,true,375),
('66666666-0000-0000-0000-000000000014','55555555-5555-5555-5555-555555555503','22222222-2222-2222-2222-222222222203','Head & Shoulders Shampoo 340ml','hns-340','Anti-dandruff shampoo.','Head & Shoulders anti-dandruff shampoo, 340ml bottle.',360,15,55,'HS-340',ARRAY['https://images.unsplash.com/photo-1626808642875-0aa545482dfb?w=600'],ARRAY['shampoo','hair'],4.4,27,false,true,340),
('66666666-0000-0000-0000-000000000015','55555555-5555-5555-5555-555555555508','22222222-2222-2222-2222-222222222203','Nivea Body Lotion 200ml','nivea-200','Daily moisture lotion.','Nivea body lotion for soft, smooth skin throughout the day.',280,5,70,'NV-200',ARRAY['https://images.unsplash.com/photo-1570194065650-d99fb4bedf0a?w=600'],ARRAY['lotion','nivea','skincare'],4.6,31,false,true,200),
('66666666-0000-0000-0000-000000000016','55555555-5555-5555-5555-555555555503','22222222-2222-2222-2222-222222222203','Disposable Razor (Pack of 5)','razor-5','Triple-blade razors.','5-pack disposable razors for a clean, smooth shave.',150,0,80,'RZ-5',ARRAY['https://images.unsplash.com/photo-1541758900-ed1d59cf17a8?w=600'],ARRAY['razor','grooming'],4.2,14,false,true,120),

-- Electronics
('66666666-0000-0000-0000-000000000017','55555555-5555-5555-5555-555555555504','22222222-2222-2222-2222-222222222204','USB-C Fast Charger 25W','usb-c-25w','Fast charging adapter.','25W USB-C fast charger — compatible with all modern phones.',699,20,50,'CH-25',ARRAY['https://images.unsplash.com/photo-1583394838336-acd977736f90?w=600'],ARRAY['charger','usb-c','fast'],4.5,41,true,true,180),
('66666666-0000-0000-0000-000000000018','55555555-5555-5555-5555-555555555510','22222222-2222-2222-2222-222222222204','boAt Bassheads 100 Earphones','boat-bh100','Wired earphones.','boAt Bassheads 100 — punchy bass, comfort fit, 1.2m cable.',499,15,90,'BT-BH100',ARRAY['https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?w=600'],ARRAY['earphones','boat','wired'],4.4,73,true,true,40),
('66666666-0000-0000-0000-000000000019','55555555-5555-5555-5555-555555555504','22222222-2222-2222-2222-222222222204','Braided USB-C Cable 1.5m','usbc-cable','Tangle-free cable.','Durable braided USB-C cable — supports 60W fast charging.',299,10,120,'CB-USBC',ARRAY['https://images.unsplash.com/photo-1629131726692-1accd0c53ce0?w=600'],ARRAY['cable','usb-c'],4.3,29,false,true,80),
('66666666-0000-0000-0000-000000000020','55555555-5555-5555-5555-555555555510','22222222-2222-2222-2222-222222222204','Mini Bluetooth Speaker','mini-bt-speaker','Portable speaker.','Compact Bluetooth speaker — 6 hr battery, ideal for hostel rooms.',899,25,35,'BT-SPK',ARRAY['https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600'],ARRAY['speaker','bluetooth'],4.6,52,true,true,250),
('66666666-0000-0000-0000-000000000021','55555555-5555-5555-5555-555555555504','22222222-2222-2222-2222-222222222204','Universal Power Strip 4-Socket','power-strip','Surge-protected.','4-socket power strip with surge protection — hostel essential.',450,5,60,'PS-4',ARRAY['https://images.unsplash.com/photo-1558002038-1055907df827?w=600'],ARRAY['power','extension'],4.5,18,false,true,400),

-- Clothing
('66666666-0000-0000-0000-000000000022','55555555-5555-5555-5555-555555555505','22222222-2222-2222-2222-222222222205','Plain Cotton Tee (M)','plain-tee-m','Round-neck cotton tee.','Soft 100% cotton round-neck tee in classic colors.',299,10,75,'TS-M',ARRAY['https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600'],ARRAY['tshirt','cotton','basics'],4.3,22,false,true,180),
('66666666-0000-0000-0000-000000000023','55555555-5555-5555-5555-555555555505','22222222-2222-2222-2222-222222222205','Ankle Socks (Pack of 5)','socks-5','Cushioned cotton socks.','5-pack of cushioned ankle socks — comfortable for daily wear.',249,15,100,'SK-5',ARRAY['https://images.unsplash.com/photo-1586350977771-b3714879ec0c?w=600'],ARRAY['socks','basics'],4.4,28,false,true,200),
('66666666-0000-0000-0000-000000000024','55555555-5555-5555-5555-555555555505','22222222-2222-2222-2222-222222222205','Lounge Shorts','lounge-shorts','Soft cotton shorts.','Comfy lounge shorts with elastic waistband — perfect for hostel chill.',399,20,55,'LS-1',ARRAY['https://images.unsplash.com/photo-1591195853828-11db59a44f6b?w=600'],ARRAY['shorts','loungewear'],4.5,19,true,true,220),
('66666666-0000-0000-0000-000000000025','55555555-5555-5555-5555-555555555505','22222222-2222-2222-2222-222222222205','Hooded Sweatshirt','hoodie','Fleece hoodie.','Cozy fleece hoodie for winter mornings on campus.',899,25,30,'HD-1',ARRAY['https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600'],ARRAY['hoodie','winter'],4.6,34,true,true,500),

-- Study Essentials
('66666666-0000-0000-0000-000000000026','55555555-5555-5555-5555-555555555506','22222222-2222-2222-2222-222222222206','Casio FX-991EX Calculator','casio-991ex','Scientific calculator.','Casio FX-991EX scientific calculator — engineering exam approved.',1295,10,40,'CS-991',ARRAY['https://images.unsplash.com/photo-1587145820266-a5951ee6f620?w=600'],ARRAY['calculator','casio','engineering'],4.9,67,true,true,150),
('66666666-0000-0000-0000-000000000027','55555555-5555-5555-5555-555555555506','22222222-2222-2222-2222-222222222206','LED Study Desk Lamp','led-lamp','Adjustable lamp.','3-mode adjustable LED desk lamp with USB charging — eye-friendly.',699,15,50,'LP-1',ARRAY['https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600'],ARRAY['lamp','led','study'],4.5,41,true,true,600),
('66666666-0000-0000-0000-000000000028','55555555-5555-5555-5555-555555555506','22222222-2222-2222-2222-222222222206','Sticky Notes Mega Pack','sticky-notes','12 colors x 100 sheets.','Mega pack of sticky notes — 12 colors, 100 sheets each.',180,5,90,'SN-1',ARRAY['https://images.unsplash.com/photo-1606326608606-aa0b62935f2b?w=600'],ARRAY['sticky','study'],4.6,25,false,true,300),
('66666666-0000-0000-0000-000000000029','55555555-5555-5555-5555-555555555506','22222222-2222-2222-2222-222222222206','Daily Planner 2026','planner-2026','Hardbound planner.','Hardbound 2026 daily planner with goal-tracking sections.',450,20,40,'PL-26',ARRAY['https://images.unsplash.com/photo-1506784983877-45594efa4cbe?w=600'],ARRAY['planner','organize'],4.7,18,true,true,500),
('66666666-0000-0000-0000-000000000030','55555555-5555-5555-5555-555555555506','22222222-2222-2222-2222-222222222206','Noise-Cancel Study Earplugs','earplugs','Reusable earplugs.','Reusable noise-cancelling earplugs — focus deeply during exam prep.',199,0,80,'EP-1',ARRAY['https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600'],ARRAY['focus','study'],4.3,14,false,true,30),
('66666666-0000-0000-0000-000000000031','55555555-5555-5555-5555-555555555507','22222222-2222-2222-2222-222222222201','Sketch Pen Set (24 Colors)','sketch-pens-24','Vibrant sketch pens.','24-color sketch pen set — bring your projects to life.',249,10,55,'SP-24',ARRAY['https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=600'],ARRAY['art','color'],4.4,16,false,true,250),
('66666666-0000-0000-0000-000000000032','55555555-5555-5555-5555-555555555502','22222222-2222-2222-2222-222222222202','Yippee Noodles (Pack of 8)','yippee-8','Magic masala flavor.','8-pack Yippee noodles — long, slurpy, non-sticky strands.',120,0,140,'YP-8',ARRAY['https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?w=600'],ARRAY['noodles','snack'],4.5,33,false,true,720);

-- ---------- PRODUCT REVIEWS (12) ----------
insert into public.product_reviews (product_id, user_id, rating, title, body, is_verified_purchase) values
('66666666-0000-0000-0000-000000000001','33333333-3333-3333-3333-333333333301',5,'Best for lectures','Pages don''t bleed and binding is solid.',true),
('66666666-0000-0000-0000-000000000006','33333333-3333-3333-3333-333333333302',5,'Hostel life saver','Maggi at 2am hits different.',true),
('66666666-0000-0000-0000-000000000006','33333333-3333-3333-3333-333333333303',4,'Good pack','Could use more variety in flavors.',true),
('66666666-0000-0000-0000-000000000018','33333333-3333-3333-3333-333333333304',5,'Solid bass','Great earphones for the price.',true),
('66666666-0000-0000-0000-000000000017','33333333-3333-3333-3333-333333333305',4,'Charges fast','25W charger works perfectly with my phone.',true),
('66666666-0000-0000-0000-000000000026','33333333-3333-3333-3333-333333333301',5,'Engineering approved','Allowed in our university exams. Buy it.',true),
('66666666-0000-0000-0000-000000000027','33333333-3333-3333-3333-333333333302',4,'Bright and adjustable','Battery USB charging is super convenient.',true),
('66666666-0000-0000-0000-000000000013','33333333-3333-3333-3333-333333333304',5,'Smells amazing','Lasts long, gentle on skin.',true),
('66666666-0000-0000-0000-000000000020','33333333-3333-3333-3333-333333333303',4,'Loud enough','Battery could be better but sound is great.',true),
('66666666-0000-0000-0000-000000000025','33333333-3333-3333-3333-333333333305',5,'So cosy','Perfect winter hoodie for hostel.',true),
('66666666-0000-0000-0000-000000000002','33333333-3333-3333-3333-333333333302',5,'Smooth flow','Reynolds never disappoints.',true),
('66666666-0000-0000-0000-000000000009','33333333-3333-3333-3333-333333333301',5,'Guilty pleasure','Worth every rupee.',true);

-- ---------- ORDERS (10) ----------
insert into public.orders (id, user_id, status, total_amount, delivery_address, delivery_slot_id, payment_method, payment_status, notes, created_at) values
('77777777-0000-0000-0000-000000000001','33333333-3333-3333-3333-333333333301','delivered',265,'{"hostel":"Aravali","room":"A-201","name":"Aarav Sharma","phone":"+91-9000000001"}','11111111-1111-1111-1111-111111111101','mock_upi','paid','SEED order #1', now() - interval '6 days'),
('77777777-0000-0000-0000-000000000002','33333333-3333-3333-3333-333333333302','delivered',430,'{"hostel":"Nilgiri","room":"B-105","name":"Priya Iyer","phone":"+91-9000000002"}','11111111-1111-1111-1111-111111111102','mock_card','paid','SEED order #2', now() - interval '5 days'),
('77777777-0000-0000-0000-000000000003','33333333-3333-3333-3333-333333333303','out_for_delivery',1394,'{"hostel":"Shivalik","room":"C-310","name":"Rahul Verma","phone":"+91-9000000003"}','11111111-1111-1111-1111-111111111103','cash_on_delivery','pending','SEED order #3', now() - interval '1 day'),
('77777777-0000-0000-0000-000000000004','33333333-3333-3333-3333-333333333304','packed',625,'{"hostel":"Aravali","room":"A-118","name":"Sneha Patel","phone":"+91-9000000004"}','11111111-1111-1111-1111-111111111101','mock_upi','paid','SEED order #4', now() - interval '12 hours'),
('77777777-0000-0000-0000-000000000005','33333333-3333-3333-3333-333333333305','confirmed',849,'{"hostel":"Vindhya","room":"D-204","name":"Karan Mehta","phone":"+91-9000000005"}','11111111-1111-1111-1111-111111111102','mock_upi','paid','SEED order #5', now() - interval '4 hours'),
('77777777-0000-0000-0000-000000000006','33333333-3333-3333-3333-333333333301','delivered',180,'{"hostel":"Aravali","room":"A-201"}','11111111-1111-1111-1111-111111111103','mock_upi','paid','SEED order #6', now() - interval '10 days'),
('77777777-0000-0000-0000-000000000007','33333333-3333-3333-3333-333333333302','delivered',340,'{"hostel":"Nilgiri","room":"B-105"}','11111111-1111-1111-1111-111111111101','cash_on_delivery','paid','SEED order #7', now() - interval '8 days'),
('77777777-0000-0000-0000-000000000008','33333333-3333-3333-3333-333333333303','cancelled',699,'{"hostel":"Shivalik","room":"C-310"}','11111111-1111-1111-1111-111111111102','mock_upi','refunded','SEED order #8', now() - interval '7 days'),
('77777777-0000-0000-0000-000000000009','33333333-3333-3333-3333-333333333304','delivered',1170,'{"hostel":"Aravali","room":"A-118"}','11111111-1111-1111-1111-111111111103','mock_card','paid','SEED order #9 (group)', now() - interval '3 days'),
('77777777-0000-0000-0000-000000000010','33333333-3333-3333-3333-333333333305','pending',299,'{"hostel":"Vindhya","room":"D-204"}','11111111-1111-1111-1111-111111111102','cash_on_delivery','pending','SEED order #10', now() - interval '30 minutes');

-- ---------- ORDER ITEMS ----------
insert into public.order_items (order_id, product_id, quantity, unit_price, subtotal) values
('77777777-0000-0000-0000-000000000001','66666666-0000-0000-0000-000000000006',1,171,171),
('77777777-0000-0000-0000-000000000001','66666666-0000-0000-0000-000000000008',1,60,60),
('77777777-0000-0000-0000-000000000001','66666666-0000-0000-0000-000000000028',0+1,180,180),
('77777777-0000-0000-0000-000000000002','66666666-0000-0000-0000-000000000013',1,202,202),
('77777777-0000-0000-0000-000000000002','66666666-0000-0000-0000-000000000015',1,266,266),
('77777777-0000-0000-0000-000000000003','66666666-0000-0000-0000-000000000017',1,559,559),
('77777777-0000-0000-0000-000000000003','66666666-0000-0000-0000-000000000018',1,424,424),
('77777777-0000-0000-0000-000000000003','66666666-0000-0000-0000-000000000020',1,674,674),
('77777777-0000-0000-0000-000000000004','66666666-0000-0000-0000-000000000027',1,594,594),
('77777777-0000-0000-0000-000000000005','66666666-0000-0000-0000-000000000020',1,674,674),
('77777777-0000-0000-0000-000000000005','66666666-0000-0000-0000-000000000019',1,269,269),
('77777777-0000-0000-0000-000000000006','66666666-0000-0000-0000-000000000006',1,171,171),
('77777777-0000-0000-0000-000000000007','66666666-0000-0000-0000-000000000014',1,306,306),
('77777777-0000-0000-0000-000000000008','66666666-0000-0000-0000-000000000017',1,559,559),
('77777777-0000-0000-0000-000000000009','66666666-0000-0000-0000-000000000026',1,1166,1166),
('77777777-0000-0000-0000-000000000010','66666666-0000-0000-0000-000000000022',1,269,269);

-- ---------- GROUP ORDERS (1 mock historical) ----------
insert into public.group_orders (id, leader_id, order_id, join_code, status, max_members, split_delivery_cost, delivery_slot_id, expires_at, created_at) values
('88888888-0000-0000-0000-000000000001','33333333-3333-3333-3333-333333333304','77777777-0000-0000-0000-000000000009','HK4D2X','paid',5,true,'11111111-1111-1111-1111-111111111103', now() - interval '2 days', now() - interval '4 days');

insert into public.group_order_members (group_order_id, user_id, status, joined_at, individual_total) values
('88888888-0000-0000-0000-000000000001','33333333-3333-3333-3333-333333333304','confirmed', now() - interval '4 days', 600),
('88888888-0000-0000-0000-000000000001','33333333-3333-3333-3333-333333333301','confirmed', now() - interval '4 days', 280),
('88888888-0000-0000-0000-000000000001','33333333-3333-3333-3333-333333333302','confirmed', now() - interval '3 days', 290);

-- ---------- COMPLAINTS (5) ----------
insert into public.complaints (user_id, order_id, type, subject, description, status) values
('33333333-3333-3333-3333-333333333301','77777777-0000-0000-0000-000000000001','delivery','SEED Late delivery','Order arrived 30 min after the slot.','resolved'),
('33333333-3333-3333-3333-333333333302','77777777-0000-0000-0000-000000000002','product_quality','SEED Wet packaging','Lotion bottle leaked during transit.','in_review'),
(null, null,'other','SEED Suggestion','Please add a milkshake option to snacks!','open'),
('33333333-3333-3333-3333-333333333303','77777777-0000-0000-0000-000000000008','payment','SEED Refund pending','Refund hasn''t reflected yet.','closed'),
('33333333-3333-3333-3333-333333333304',null,'vendor','SEED Vendor rude','Vendor was rude during pickup confirmation.','open');

-- ---------- FEEDBACK (6) ----------
insert into public.feedback (user_id, name, email, rating, message, page_context) values
('33333333-3333-3333-3333-333333333301','Aarav','aarav@seed.hostelkart.local',5,'SEED Loving the group order feature!','/group-orders'),
('33333333-3333-3333-3333-333333333302','Priya','priya@seed.hostelkart.local',4,'SEED Wishlist needs a sync across devices.','/profile'),
(null,'Anonymous',null,5,'SEED Saved me during exam week. 10/10','/'),
('33333333-3333-3333-3333-333333333303','Rahul','rahul@seed.hostelkart.local',3,'SEED Could use faster evening slot.','/checkout'),
('33333333-3333-3333-3333-333333333304','Sneha','sneha@seed.hostelkart.local',5,'SEED Best app for hostel life.','/'),
('33333333-3333-3333-3333-333333333305','Karan','karan@seed.hostelkart.local',4,'SEED Add more snacks please.','/shop');
