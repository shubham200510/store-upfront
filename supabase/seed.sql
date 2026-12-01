begin;

-- Demo contact numbers are placeholders. Existing storefront rows are preserved.
do $$
declare
  cafe_id constant uuid := '10000000-0000-4000-8000-000000000001';
  coffee_section constant uuid := '20000000-0000-4000-8000-000000000001';
  breakfast_section constant uuid := '20000000-0000-4000-8000-000000000002';
  lunch_section constant uuid := '20000000-0000-4000-8000-000000000003';
begin
  insert into public.businesses (
    id, slug, name, category, tagline, bio, address, city, whatsapp_number,
    cover_image_url, theme_config, timings
  )
  values (
    cafe_id, 'roast-house-cafe', 'Roast House Cafe', 'cafe',
    'Slow mornings, fresh roasts',
    'A neighbourhood cafe serving Indian specialty coffee, breakfast plates and griddled sandwiches.',
    'Near Commerce Six Roads, Navrangpura', 'Ahmedabad', '+910000000001',
    'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1200&q=80',
    '{
      "template_key": "cafe",
      "background": "#FAF4E8",
      "text": "#28231F",
      "accent": "#A94732",
      "heading_font": "Instrument Serif",
      "body_font": "DM Sans"
    }',
    '{
      "timezone": "Asia/Kolkata",
      "hours": {
        "monday": {"open": "08:00", "close": "21:00"},
        "tuesday": {"open": "08:00", "close": "21:00"},
        "wednesday": {"open": "08:00", "close": "21:00"},
        "thursday": {"open": "08:00", "close": "21:00"},
        "friday": {"open": "08:00", "close": "22:00"},
        "saturday": {"open": "09:00", "close": "22:00"},
        "sunday": {"open": "09:00", "close": "21:00"}
      }
    }'
  )
  on conflict do nothing;

  if not exists (
    select 1 from public.businesses where id = cafe_id and slug = 'roast-house-cafe'
  ) then
    return;
  end if;

  insert into public.sections (id, business_id, title, subtitle, sort_order)
  values
    (coffee_section, cafe_id, 'Coffee and Chai', 'Espresso and Indian classics', 1),
    (breakfast_section, cafe_id, 'Breakfast Plates', 'From the morning kitchen', 2),
    (lunch_section, cafe_id, 'Sandwiches and Small Plates', 'Griddled to order', 3)
  on conflict do nothing;

  insert into public.items (
    id, business_id, section_id, name, description, price, is_veg, is_bestseller, sort_order
  )
  values
    ('30000000-0000-4000-8000-000000000001', cafe_id, coffee_section,
      'South Indian Filter Coffee', 'Chicory coffee with hot milk and jaggery on the side.', 120, true, true, 1),
    ('30000000-0000-4000-8000-000000000002', cafe_id, coffee_section,
      'Kokum Cold Brew', 'Cold brew with a tart kokum syrup and soda.', 195, true, false, 2),
    ('30000000-0000-4000-8000-000000000003', cafe_id, coffee_section,
      'Masala Chai', 'Assam tea simmered with ginger, cardamom and milk.', 95, true, false, 3),
    ('30000000-0000-4000-8000-000000000004', cafe_id, breakfast_section,
      'Ahmedabadi Poha', 'Flattened rice with peanuts, sev, coriander and lemon.', 145, true, true, 1),
    ('30000000-0000-4000-8000-000000000005', cafe_id, breakfast_section,
      'Paneer Bhurji Toast', 'Spiced paneer scramble on griddled sourdough.', 220, true, false, 2),
    ('30000000-0000-4000-8000-000000000006', cafe_id, breakfast_section,
      'Masala Omelette Pav', 'Two-egg omelette with chilli, onion and buttered pav.', 185, false, false, 3),
    ('30000000-0000-4000-8000-000000000007', cafe_id, lunch_section,
      'Tandoori Paneer Melt', 'Tandoori paneer, cheddar and mint chutney on sourdough.', 285, true, true, 1),
    ('30000000-0000-4000-8000-000000000008', cafe_id, lunch_section,
      'Pepper Chicken Sandwich', 'Black-pepper chicken, pickled onions and lemon mayo.', 325, false, false, 2),
    ('30000000-0000-4000-8000-000000000009', cafe_id, lunch_section,
      'Masala Corn Toast', 'Sweet corn, green chilli and cheese on toasted bread.', 195, true, false, 3)
  on conflict do nothing;

  insert into public.gallery_offers (
    id, business_id, type, title, subtitle, image_url, is_active, sort_order
  )
  values
    ('40000000-0000-4000-8000-000000000001', cafe_id, 'offer_banner',
      'Weekday Breakfast Combo', 'Ahmedabadi Poha and filter coffee for INR 225, weekdays until 11:30.',
      'https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=1200&q=80', true, 1),
    ('40000000-0000-4000-8000-000000000002', cafe_id, 'gallery_photo',
      'Inside the Cafe', 'A look at the cafe seating.',
      'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1200&q=80', true, 1),
    ('40000000-0000-4000-8000-000000000003', cafe_id, 'gallery_photo',
      'Coffee at the Bar', 'A freshly poured cup.',
      'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=1200&q=80', true, 2),
    ('40000000-0000-4000-8000-000000000004', cafe_id, 'gallery_photo',
      'Weekend Coffee', 'Coffee for a slower morning.',
      'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1200&q=80', true, 3)
  on conflict do nothing;
end;
$$;

do $$
declare
  salon_id constant uuid := '10000000-0000-4000-8000-000000000002';
  cut_section constant uuid := '20000000-0000-4000-8000-000000000004';
  colour_section constant uuid := '20000000-0000-4000-8000-000000000005';
  skin_section constant uuid := '20000000-0000-4000-8000-000000000006';
begin
  insert into public.businesses (
    id, slug, name, category, tagline, bio, address, city, whatsapp_number,
    cover_image_url, theme_config, timings
  )
  values (
    salon_id, 'velvet-studio-salon', 'Velvet Studio Salon', 'salon',
    'Cuts, colour and considered care',
    'An appointment-led studio for haircuts, colour consultations and skin treatments.',
    'Near Vastrapur Lake, Vastrapur', 'Ahmedabad', '+910000000002',
    'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1200&q=80',
    '{
      "template_key": "salon",
      "background": "#F4EEE8",
      "text": "#332B2A",
      "accent": "#785552",
      "heading_font": "Cormorant Garamond",
      "body_font": "Inter"
    }',
    '{
      "timezone": "Asia/Kolkata",
      "hours": {
        "monday": null,
        "tuesday": {"open": "10:30", "close": "20:00"},
        "wednesday": {"open": "10:30", "close": "20:00"},
        "thursday": {"open": "10:30", "close": "20:00"},
        "friday": {"open": "10:30", "close": "20:00"},
        "saturday": {"open": "10:00", "close": "20:30"},
        "sunday": {"open": "10:00", "close": "19:30"}
      }
    }'
  )
  on conflict do nothing;

  if not exists (
    select 1 from public.businesses where id = salon_id and slug = 'velvet-studio-salon'
  ) then
    return;
  end if;

  insert into public.sections (id, business_id, title, subtitle, sort_order)
  values
    (cut_section, salon_id, 'Cuts and Styling', 'Consultation, cut and finish', 1),
    (colour_section, salon_id, 'Colour and Hair Care', 'Root touch-ups and treatments', 2),
    (skin_section, salon_id, 'Skin Services', 'Express and full facial appointments', 3)
  on conflict do nothing;

  insert into public.items (
    id, business_id, section_id, name, description, price, unit_label, metadata, sort_order
  )
  values
    ('30000000-0000-4000-8000-000000000010', salon_id, cut_section,
      'Precision Cut and Finish', 'Consultation, wash, layered cut and blow-dry.', 950, '60 min',
      '{"gender":"women","duration_minutes":60}', 1),
    ('30000000-0000-4000-8000-000000000011', salon_id, cut_section,
      'Clipper and Scissor Cut', 'A tapered cut with neckline and sideburn detailing.', 500, '35 min',
      '{"gender":"men","duration_minutes":35}', 2),
    ('30000000-0000-4000-8000-000000000012', salon_id, cut_section,
      'Wash and Blow-Dry', 'Shampoo, conditioning and a smooth or textured finish.', 650, '40 min',
      '{"gender":"unisex","duration_minutes":40}', 3),
    ('30000000-0000-4000-8000-000000000013', salon_id, colour_section,
      'Root Touch-Up', 'Single-shade root colour, wash and rough dry.', 1600, '90 min',
      '{"gender":"unisex","duration_minutes":90}', 1),
    ('30000000-0000-4000-8000-000000000014', salon_id, colour_section,
      'Hair Spa', 'Scalp massage and a conditioning mask tailored to your hair.', 1300, '60 min',
      '{"gender":"unisex","duration_minutes":60}', 2),
    ('30000000-0000-4000-8000-000000000015', salon_id, colour_section,
      'Gloss and Tone', 'Demi-permanent toning to refresh previously coloured hair.', 2100, '75 min',
      '{"gender":"unisex","duration_minutes":75}', 3),
    ('30000000-0000-4000-8000-000000000016', salon_id, skin_section,
      'Express Clean-Up', 'Cleanse, gentle exfoliation and a hydrating finish.', 850, '30 min',
      '{"gender":"unisex","duration_minutes":30}', 1),
    ('30000000-0000-4000-8000-000000000017', salon_id, skin_section,
      'Hydrating Facial', 'A gentle facial with a hydration mask and light massage.', 1650, '55 min',
      '{"gender":"unisex","duration_minutes":55}', 2)
  on conflict do nothing;

  insert into public.gallery_offers (
    id, business_id, type, title, subtitle, image_url, secondary_image_url, is_active, sort_order
  )
  values
    ('40000000-0000-4000-8000-000000000005', salon_id, 'offer_banner',
      'Midweek Hair Spa', 'Hair spa for INR 1,100 on Tuesdays and Wednesdays by appointment.',
      'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1200&q=80', null, true, 1),
    ('40000000-0000-4000-8000-000000000006', salon_id, 'before_after',
      'Styling Reference', 'Two stock photos illustrate the before-and-after layout.',
      'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1200&q=80', true, 2)
  on conflict do nothing;
end;
$$;

do $$
declare
  mithai_id constant uuid := '10000000-0000-4000-8000-000000000003';
  signature_section constant uuid := '20000000-0000-4000-8000-000000000007';
  gifting_section constant uuid := '20000000-0000-4000-8000-000000000008';
  farsan_section constant uuid := '20000000-0000-4000-8000-000000000009';
begin
  insert into public.businesses (
    id, slug, name, category, tagline, bio, address, city, whatsapp_number,
    cover_image_url, theme_config, timings
  )
  values (
    mithai_id, 'shree-kesar-mithai', 'Shree Kesar Mithai', 'sweet_shop', 'Small batches, festive tables',
    'An Ahmedabad mithai counter for fresh ghee sweets, Gujarati farsan and hand-packed gift boxes.', 'Near Manek Chowk, Khadia', 'Ahmedabad', '+910000000003',
    'https://images.unsplash.com/photo-1699708263762-00ca477760bd?auto=format&fit=crop&w=1200&q=80',
    '{"template_key":"sweet_shop"}',
    '{"timezone":"Asia/Kolkata","hours":{"monday":{"open":"09:00","close":"20:30"},"tuesday":{"open":"09:00","close":"20:30"},"wednesday":{"open":"09:00","close":"20:30"},"thursday":{"open":"09:00","close":"20:30"},"friday":{"open":"09:00","close":"20:30"},"saturday":{"open":"09:00","close":"21:30"},"sunday":{"open":"09:00","close":"21:30"}}}'
  )
  on conflict do nothing;

  if not exists (
    select 1 from public.businesses where id = mithai_id and slug = 'shree-kesar-mithai'
  ) then
    return;
  end if;

  insert into public.sections (id, business_id, title, subtitle, sort_order)
  values
    (signature_section, mithai_id, 'Signature Desi Ghee Mithai', 'Classic sweets made in small batches', 1),
    (gifting_section, mithai_id, 'Dry Fruit & Festive Gift Boxes', 'Assortments to share or send', 2),
    (farsan_section, mithai_id, 'Namkeen & Farsan', 'Savoury counter staples', 3)
  on conflict do nothing;

  insert into public.items (
    id, business_id, section_id, name, description, price, is_veg, is_bestseller, image_url, metadata, sort_order
  )
  values
    ('30000000-0000-4000-8000-000000000018', mithai_id, signature_section,
      'Kaju Katli', 'Thin cashew diamonds finished with edible silver leaf.', 320, true, true, 'https://images.unsplash.com/photo-1667185487656-91aee4306658?auto=format&fit=crop&w=1200&q=80',
      '{"tags":["Made Fresh Daily"],"variants":[{"id":"250g","name":"250g","price":320},{"id":"500g","name":"500g","price":620},{"id":"1kg","name":"1 kg","price":1200}]}', 1),
    ('30000000-0000-4000-8000-000000000019', mithai_id, signature_section,
      'Besan Ladoo', 'Slow-roasted gram flour, desi ghee and cardamom.', 195, true, true, null,
      '{"tags":["Desi Ghee","Made Fresh Daily"],"variants":[{"id":"250g","name":"250g","price":195},{"id":"500g","name":"500g","price":375},{"id":"1kg","name":"1 kg","price":720}]}', 2),
    ('30000000-0000-4000-8000-000000000020', mithai_id, signature_section,
      'Gulab Jamun', 'Soft khoya dumplings soaked in cardamom syrup.', 185, true, false, 'https://images.unsplash.com/photo-1681476747916-8a8fc7e2001e?auto=format&fit=crop&w=1200&q=80',
      '{"tags":["Desi Ghee","Made Fresh Daily"],"variants":[{"id":"250g","name":"250g","price":185},{"id":"500g","name":"500g","price":355},{"id":"1kg","name":"1 kg","price":680}]}', 3),
    ('30000000-0000-4000-8000-000000000021', mithai_id, gifting_section,
      'Kesar Signature Gift Box', 'An assorted selection of cashew sweets, besan ladoo and dry fruit rolls.', 540, true, true, null,
      '{"tags":["Gift Box"],"variants":[{"id":"small-box","name":"6-piece box","price":540},{"id":"medium-box","name":"12-piece box","price":1020},{"id":"large-box","name":"24-piece box","price":1950}]}', 1),
    ('30000000-0000-4000-8000-000000000022', mithai_id, gifting_section,
      'Date & Walnut Rolls', 'Chopped walnuts and dates rolled in toasted sesame.', 290, true, false, null,
      '{"tags":["No Added Sugar","Made Fresh Daily"],"variants":[{"id":"250g","name":"250g","price":290},{"id":"500g","name":"500g","price":560},{"id":"1kg","name":"1 kg","price":1080}]}', 2),
    ('30000000-0000-4000-8000-000000000023', mithai_id, gifting_section,
      'Fig & Pistachio Box', 'Anjeer and roasted pistachio bites packed in an assorted gift box.', 490, true, false, null,
      '{"tags":["Gift Box","No Added Sugar"],"variants":[{"id":"small-box","name":"6-piece box","price":490},{"id":"medium-box","name":"12-piece box","price":940},{"id":"large-box","name":"24-piece box","price":1800}]}', 3),
    ('30000000-0000-4000-8000-000000000024', mithai_id, farsan_section,
      'Methi Mathri', 'Flaky fenugreek crackers made with desi ghee.', 130, true, false, null,
      '{"tags":["Desi Ghee"],"variants":[{"id":"250g","name":"250g","price":130},{"id":"500g","name":"500g","price":245},{"id":"1kg","name":"1 kg","price":465}]}', 1),
    ('30000000-0000-4000-8000-000000000025', mithai_id, farsan_section,
      'Surti Sev', 'Fine gram-flour sev seasoned with ajwain and black pepper.', 105, true, false, null,
      '{"tags":[],"variants":[{"id":"250g","name":"250g","price":105},{"id":"500g","name":"500g","price":200},{"id":"1kg","name":"1 kg","price":380}]}', 2),
    ('30000000-0000-4000-8000-000000000026', mithai_id, farsan_section,
      'Masala Chivda', 'Toasted poha with peanuts, curry leaves and mild spices.', 125, true, false, null,
      '{"tags":["Made Fresh Daily"],"variants":[{"id":"250g","name":"250g","price":125},{"id":"500g","name":"500g","price":235},{"id":"1kg","name":"1 kg","price":450}]}', 3)
  on conflict do nothing;

  insert into public.gallery_offers (id, business_id, type, title, subtitle, image_url, sort_order)
  values
    ('40000000-0000-4000-8000-000000000007', mithai_id, 'offer_banner', 'Festive gift boxes', 'Pre-order assorted mithai boxes for celebrations and office gifting.',
      'https://images.unsplash.com/photo-1659907521212-8bbdfa688aa6?auto=format&fit=crop&w=1200&q=80', 1),
    ('40000000-0000-4000-8000-000000000008', mithai_id, 'gallery_photo', 'Cashew diamonds', null,
      'https://images.unsplash.com/photo-1699708263762-00ca477760bd?auto=format&fit=crop&w=1200&q=80', 1),
    ('40000000-0000-4000-8000-000000000009', mithai_id, 'gallery_photo', 'Syrup-soaked gulab jamun', null,
      'https://images.unsplash.com/photo-1681476747916-8a8fc7e2001e?auto=format&fit=crop&w=1200&q=80', 2),
    ('40000000-0000-4000-8000-000000000010', mithai_id, 'gallery_photo', 'A festive thali', null,
      'https://images.unsplash.com/photo-1659907521212-8bbdfa688aa6?auto=format&fit=crop&w=1200&q=80', 3)
  on conflict do nothing;
end;
$$;

do $$
declare
  noor_id constant uuid := '10000000-0000-4000-8000-000000000004';
  skincare_section constant uuid := '20000000-0000-4000-8000-000000000010';
  colour_section constant uuid := '20000000-0000-4000-8000-000000000011';
  bridal_section constant uuid := '20000000-0000-4000-8000-000000000012';
begin
  insert into public.businesses (
    id, slug, name, category, tagline, bio, address, city, whatsapp_number,
    cover_image_url, theme_config, timings
  )
  values (
    noor_id, 'noor-beauty-bar', 'Noor Beauty Bar', 'cosmetics', 'Skincare and colour for everyday rituals',
    'An Ahmedabad boutique for skincare, wearable colour and bridal touch-up kits.', 'Near CG Road, Navrangpura', 'Ahmedabad', '+910000000004',
    'https://images.unsplash.com/photo-1694742971702-3887ed069538?auto=format&fit=crop&w=1200&q=80',
    '{"template_key":"cosmetics"}',
    '{"timezone":"Asia/Kolkata","hours":{"monday":{"open":"10:30","close":"20:30"},"tuesday":{"open":"10:30","close":"20:30"},"wednesday":{"open":"10:30","close":"20:30"},"thursday":{"open":"10:30","close":"20:30"},"friday":{"open":"10:30","close":"20:30"},"saturday":{"open":"10:30","close":"21:00"},"sunday":{"open":"11:00","close":"21:00"}}}'
  )
  on conflict do nothing;

  if not exists (
    select 1 from public.businesses where id = noor_id and slug = 'noor-beauty-bar'
  ) then
    return;
  end if;

  insert into public.sections (id, business_id, title, subtitle, sort_order)
  values
    (skincare_section, noor_id, 'Skincare Essentials', 'Everyday cleansers, hydration and sun care', 1),
    (colour_section, noor_id, 'Lip & Cheek Tints', 'Buildable colour for lips and cheeks', 2),
    (bridal_section, noor_id, 'Eye & Bridal Kits', 'Soft neutrals, festive tones and ready-to-gift edits', 3)
  on conflict do nothing;

  insert into public.items (
    id, business_id, section_id, name, description, price, is_veg, is_bestseller, in_stock, image_url, metadata, sort_order
  )
  values
    ('30000000-0000-4000-8000-000000000027', noor_id, skincare_section,
      'Barrier Dew Serum', 'A lightweight, fragrance-free serum with panthenol and glycerin.', 649, null, true, true, 'https://images.unsplash.com/photo-1777840347880-747242e0db00?auto=format&fit=crop&w=1200&q=80',
      '{"variants":[{"id":"30-ml","name":"30 ml","price":649},{"id":"50-ml","name":"50 ml","price":949}],"tags":["Sensitive Skin","Vegan"]}', 1),
    ('30000000-0000-4000-8000-000000000028', noor_id, skincare_section,
      'Cloud Gel Cleanser', 'A low-foam, fragrance-free gel that rinses clean.', 429, null, false, true, 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=1200&q=80',
      '{"variants":[{"id":"60-ml","name":"60 ml","price":429},{"id":"120-ml","name":"120 ml","price":699}],"tags":["Sensitive Skin","Fragrance Free"]}', 2),
    ('30000000-0000-4000-8000-000000000029', noor_id, skincare_section,
      'Daily Veil Sunscreen', 'A broad-spectrum SPF 50 fluid with a soft, sheer finish.', 499, null, true, true, null,
      '{"variants":[{"id":"30-ml","name":"30 ml","price":499},{"id":"50-ml","name":"50 ml","price":749}],"tags":["SPF 50","Vegan"]}', 3),
    ('30000000-0000-4000-8000-000000000030', noor_id, colour_section,
      'Petal Lip & Cheek Tint', 'A blendable cream tint with a soft, diffused finish.', 549, null, true, true, 'https://images.unsplash.com/photo-1754006874729-cf13c180a861?auto=format&fit=crop&w=1200&q=80',
      '{"variants":[{"id":"rosewood","name":"Rosewood","price":549},{"id":"terracotta","name":"Terracotta","price":579},{"id":"berry","name":"Berry","price":579}],"tags":["Vegan","Buildable Colour"]}', 1),
    ('30000000-0000-4000-8000-000000000031', noor_id, colour_section,
      'Velvet Matte Lip Colour', 'A lipstick with a soft matte finish and warm-toned shades.', 599, null, false, true, 'https://images.unsplash.com/photo-1754006874729-cf13c180a861?auto=format&fit=crop&w=1200&q=80',
      '{"variants":[{"id":"rosewood","name":"Rosewood","price":599},{"id":"terracotta","name":"Terracotta","price":599},{"id":"mulberry","name":"Mulberry","price":629}],"tags":["Matte Finish"]}', 2),
    ('30000000-0000-4000-8000-000000000032', noor_id, colour_section,
      'Glass Petal Lip Gloss', 'A sheer gloss with a light, non-sticky finish.', 449, null, false, true, null,
      '{"variants":[{"id":"clear","name":"Clear","price":449},{"id":"rose-glaze","name":"Rose Glaze","price":479}],"tags":["Buildable Colour"]}', 3),
    ('30000000-0000-4000-8000-000000000033', noor_id, bridal_section,
      'Studio Eye Quad', 'Four pressed shadows in a mix of matte and soft shimmer.', 899, null, false, true, 'https://images.unsplash.com/photo-1722505292825-abf98118c226?auto=format&fit=crop&w=1200&q=80',
      '{"variants":[{"id":"bronze-edit","name":"Bronze Edit","price":899},{"id":"rose-edit","name":"Rose Edit","price":949}],"tags":["Matte Finish"]}', 1),
    ('30000000-0000-4000-8000-000000000034', noor_id, bridal_section,
      'Bridal Touch-Up Kit', 'A compact edit for on-the-go makeup touch-ups.', 1499, null, false, true, 'https://images.unsplash.com/photo-1694742971702-3887ed069538?auto=format&fit=crop&w=1200&q=80',
      '{"variants":[{"id":"warm-edit","name":"Warm Edit","price":1499},{"id":"rose-edit","name":"Rose Edit","price":1599}],"tags":["Gift Ready","Buildable Colour"]}', 2),
    ('30000000-0000-4000-8000-000000000035', noor_id, bridal_section,
      'Satin Kajal Duo', 'Two creamy kajal pencils with a smooth satin finish.', 499, null, false, false, null,
      '{"variants":[{"id":"black-&-brown","name":"Black & Brown","price":499},{"id":"black-&-plum","name":"Black & Plum","price":529}],"tags":["Vegan"]}', 3)
  on conflict do nothing;

  insert into public.gallery_offers (id, business_id, type, title, subtitle, image_url, sort_order)
  values
    ('40000000-0000-4000-8000-000000000011', noor_id, 'offer_banner', 'The shade edit', 'Ask for an in-store shade match and build a lip-and-cheek pair.',
      'https://images.unsplash.com/photo-1754006874729-cf13c180a861?auto=format&fit=crop&w=1200&q=80', 1),
    ('40000000-0000-4000-8000-000000000012', noor_id, 'gallery_photo', 'Skincare on the counter', null,
      'https://images.unsplash.com/photo-1777840347880-747242e0db00?auto=format&fit=crop&w=1200&q=80', 1),
    ('40000000-0000-4000-8000-000000000013', noor_id, 'gallery_photo', 'Lip colour notes', null,
      'https://images.unsplash.com/photo-1754006874729-cf13c180a861?auto=format&fit=crop&w=1200&q=80', 2),
    ('40000000-0000-4000-8000-000000000014', noor_id, 'gallery_photo', 'The eye edit', null,
      'https://images.unsplash.com/photo-1722505292825-abf98118c226?auto=format&fit=crop&w=1200&q=80', 3)
  on conflict do nothing;
end;
$$;

do $$
declare
  gym_id constant uuid := '10000000-0000-4000-8000-000000000005';
  membership_section constant uuid := '20000000-0000-4000-8000-000000000013';
  coaching_section constant uuid := '20000000-0000-4000-8000-000000000014';
  classes_section constant uuid := '20000000-0000-4000-8000-000000000015';
begin
  insert into public.businesses (
    id, slug, name, category, tagline, bio, address, city, whatsapp_number,
    cover_image_url, theme_config, timings
  )
  values (
    gym_id, 'iron-pulse-fitness', 'Iron Pulse Fitness', 'gym', 'Strength training. Conditioning. Recovery.',
    'An Ahmedabad training club with an air-conditioned weights floor, coached programmes and group classes.', 'Near Prahlad Nagar Garden, Satellite', 'Ahmedabad', '+910000000005',
    'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1200&q=80', '{"template_key":"gym","text":"#F5F5F4"}',
    '{"timezone":"Asia/Kolkata","hours":{"monday":{"open":"05:30","close":"22:30"},"tuesday":{"open":"05:30","close":"22:30"},"wednesday":{"open":"05:30","close":"22:30"},"thursday":{"open":"05:30","close":"22:30"},"friday":{"open":"05:30","close":"22:30"},"saturday":{"open":"05:30","close":"22:30"},"sunday":{"open":"07:00","close":"20:00"}}}'
  )
  on conflict do nothing;

  if not exists (
    select 1 from public.businesses where id = gym_id and slug = 'iron-pulse-fitness'
  ) then
    return;
  end if;

  insert into public.sections (id, business_id, title, subtitle, sort_order)
  values
    (membership_section, gym_id, 'Membership Plans', 'Open-floor access and coached starts', 1),
    (coaching_section, gym_id, 'Personal Training & Transformation', 'Coach-led sessions and structured progression', 2),
    (classes_section, gym_id, 'Group Classes & Recovery', 'Small-group conditioning and mobility', 3)
  on conflict do nothing;

  insert into public.items (
    id, business_id, section_id, name, description, price, is_veg, is_bestseller, in_stock, metadata, sort_order
  )
  values
    ('30000000-0000-4000-8000-000000000036', gym_id, membership_section,
      'Club Access', 'Train on the strength and cardio floor with an introductory equipment walk-through.', 1799, null, true, true,
      '{"variants":[{"id":"1-month","name":"1 Month","price":1799},{"id":"3-months","name":"3 Months","price":4799},{"id":"12-months","name":"12 Months","price":14999}],"tags":["AC Floor","Strength","Free Trial"]}', 1),
    ('30000000-0000-4000-8000-000000000037', gym_id, membership_section,
      'Off-Peak Access', 'Weekday training during the quieter midday window.', 1299, null, false, true,
      '{"variants":[{"id":"1-month","name":"1 Month","price":1299},{"id":"3-months","name":"3 Months","price":3499}],"tags":["AC Floor","Free Trial"]}', 2),
    ('30000000-0000-4000-8000-000000000038', gym_id, membership_section,
      'Club Plus', 'Full floor access with scheduled group classes included.', 2499, null, true, true,
      '{"variants":[{"id":"1-month","name":"1 Month","price":2499},{"id":"3-months","name":"3 Months","price":6499},{"id":"12-months","name":"12 Months","price":19999}],"tags":["AC Floor","Group Classes"]}', 3),
    ('30000000-0000-4000-8000-000000000039', gym_id, coaching_section,
      'Strength Coaching', 'One-to-one technique coaching and a progressive lifting programme.', 7299, null, true, true,
      '{"variants":[{"id":"12-sessions","name":"12 Sessions","price":7299},{"id":"24-sessions","name":"24 Sessions","price":13499}],"tags":["Strength","Personal Training"]}', 1),
    ('30000000-0000-4000-8000-000000000040', gym_id, coaching_section,
      'Foundation Programme', 'An introduction to strength training with a coach and habit check-ins.', 5999, null, false, true,
      '{"variants":[{"id":"4-weeks","name":"4 Weeks","price":5999},{"id":"8-weeks","name":"8 Weeks","price":10999}],"tags":["Strength","Personal Training"]}', 2),
    ('30000000-0000-4000-8000-000000000041', gym_id, coaching_section,
      'Training & Nutrition Check-In', 'A coached plan and a basic meal-planning discussion around training habits.', 6499, null, false, true,
      '{"variants":[{"id":"4-weeks","name":"4 Weeks","price":6499},{"id":"8-weeks","name":"8 Weeks","price":11999}],"tags":["Personal Training","Diet Plan"]}', 3),
    ('30000000-0000-4000-8000-000000000042', gym_id, classes_section,
      'HIIT Circuit', 'Coach-led intervals with options for different training levels.', 1299, null, false, true,
      '{"variants":[{"id":"4-classes","name":"4 Classes","price":1299},{"id":"8-classes","name":"8 Classes","price":2299}],"tags":["HIIT","Group Classes"]}', 1),
    ('30000000-0000-4000-8000-000000000043', gym_id, classes_section,
      'Mobility Lab', 'Guided mobility and low-impact work for recovery days.', 999, null, false, true,
      '{"variants":[{"id":"4-classes","name":"4 Classes","price":999},{"id":"8-classes","name":"8 Classes","price":1799}],"tags":["Recovery","Group Classes"]}', 2),
    ('30000000-0000-4000-8000-000000000044', gym_id, classes_section,
      'Strength Circuit', 'Small-group strength circuits with form coaching.', 1499, null, false, false,
      '{"variants":[{"id":"4-classes","name":"4 Classes","price":1499},{"id":"8-classes","name":"8 Classes","price":2699}],"tags":["Strength","Group Classes"]}', 3)
  on conflict do nothing;

  insert into public.gallery_offers (id, business_id, type, title, subtitle, image_url, sort_order)
  values
    ('40000000-0000-4000-8000-000000000015', gym_id, 'offer_banner', 'Joining offer', 'New members can book a complimentary first-day floor orientation with a coach.', null, 1),
    ('40000000-0000-4000-8000-000000000016', gym_id, 'gallery_photo', 'The training floor', null, 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1200&q=80', 1),
    ('40000000-0000-4000-8000-000000000017', gym_id, 'gallery_photo', 'Strength equipment', null, 'https://images.unsplash.com/photo-1571902943202-507ec2618e8f?auto=format&fit=crop&w=1200&q=80', 2),
    ('40000000-0000-4000-8000-000000000018', gym_id, 'gallery_photo', 'Conditioning floor', null, 'https://images.unsplash.com/photo-1540497077202-7c8a3999166f?auto=format&fit=crop&w=1200&q=80', 3)
  on conflict do nothing;
end;
$$;

do $$
declare
  vastra_id constant uuid := '10000000-0000-4000-8000-000000000006';
  festive_section constant uuid := '20000000-0000-4000-8000-000000000016';
  everyday_section constant uuid := '20000000-0000-4000-8000-000000000017';
  menswear_section constant uuid := '20000000-0000-4000-8000-000000000018';
begin
  insert into public.businesses (
    id, slug, name, category, tagline, bio, address, city, whatsapp_number,
    google_maps_url, cover_image_url, theme_config, timings
  )
  values (
    vastra_id, 'vastra-loom-studio', 'Vastra Loom Studio', 'clothing',
    'Handloom favourites for festivities and every day.',
    'A Jaipur apparel studio specialising in small-batch cotton, linen blends and occasionwear.',
    'Civil Lines', 'Jaipur', '+910000000006',
    'https://www.google.com/maps/search/?api=1&query=Civil+Lines%2C+Jaipur',
    'https://images.unsplash.com/photo-1756483509254-3cc48a5a15b2?auto=format&fit=crop&w=1200&q=80',
    '{"template_key":"clothing"}',
    '{
      "timezone": "Asia/Kolkata",
      "hours": {
        "monday": null,
        "tuesday": {"open":"11:00","close":"19:30"},
        "wednesday": {"open":"11:00","close":"19:30"},
        "thursday": {"open":"11:00","close":"19:30"},
        "friday": {"open":"11:00","close":"20:00"},
        "saturday": {"open":"11:00","close":"20:00"},
        "sunday": {"open":"12:00","close":"19:00"}
      }
    }'
  )
  on conflict do nothing;

  if not exists (
    select 1 from public.businesses where id = vastra_id and slug = 'vastra-loom-studio'
  ) then
    return;
  end if;

  insert into public.sections (id, business_id, title, subtitle, sort_order)
  values
    (festive_section, vastra_id, 'Festive & Ethnic Edit', 'Tailored cuts and handloom textures for celebrations', 1),
    (everyday_section, vastra_id, 'Everyday Linen & Cotton', 'Easy layers and breathable separates', 2),
    (menswear_section, vastra_id, 'Menswear & Co-ords', 'Straight-cut kurtas and matching sets', 3)
  on conflict do nothing;

  insert into public.items (
    id, business_id, section_id, name, description, price, unit_label, image_url,
    is_veg, is_bestseller, in_stock, metadata, sort_order
  )
  values
    ('30000000-0000-4000-8000-000000000045', vastra_id, festive_section,
      'Bronze Silk-Blend Anarkali', 'A full-length silk-blend anarkali with a fitted bodice, flowing panels and a soft lining.', 3290, 'Single garment',
      'https://images.unsplash.com/photo-1571908599407-cdb918ed83bf?auto=format&fit=crop&w=840&q=80', null, true, true,
      '{"variants":[{"id":"s","name":"S","price":3290},{"id":"m","name":"M","price":3290},{"id":"l","name":"L","price":3490},{"id":"xl","name":"XL","price":3490}],"tags":["Silk Blend","Festive","Womenswear"]}', 1),
    ('30000000-0000-4000-8000-000000000046', vastra_id, festive_section,
      'Vermilion Festive Kurta Set', 'A vermilion kurta and straight trousers with subtle tonal detailing for festive evenings.', 2850, 'Two-piece set',
      'https://images.unsplash.com/photo-1668371679302-a8ec781e876e?auto=format&fit=crop&w=840&q=80', null, true, true,
      '{"variants":[{"id":"s","name":"S","price":2850},{"id":"m","name":"M","price":2850},{"id":"l","name":"L","price":2850},{"id":"xl","name":"XL","price":2950}],"tags":["Festive","Womenswear"]}', 2),
    ('30000000-0000-4000-8000-000000000047', vastra_id, festive_section,
      'Ivory Embroidered Kurta', 'An ivory kurta in lightweight cotton with tone-on-tone embroidery and side slits.', 1990, 'Single garment',
      'https://images.unsplash.com/photo-1667665970124-2273c6ef3489?auto=format&fit=crop&w=840&q=80', null, false, true,
      '{"variants":[{"id":"s","name":"S","price":1990},{"id":"m","name":"M","price":1990},{"id":"l","name":"L","price":1990},{"id":"xl","name":"XL","price":2090}],"tags":["Handloom Cotton","Festive","Womenswear"]}', 3),
    ('30000000-0000-4000-8000-000000000048', vastra_id, everyday_section,
      'Oat Linen Midi Dress', 'A softly structured sleeveless midi with a relaxed waist and roomy side pockets.', 2450, 'Single garment',
      'https://images.unsplash.com/photo-1747396206869-75ea57b325ce?auto=format&fit=crop&w=840&q=80', null, true, true,
      '{"variants":[{"id":"s","name":"S","price":2450},{"id":"m","name":"M","price":2450},{"id":"l","name":"L","price":2450},{"id":"xl","name":"XL","price":2450}],"tags":["Linen Blend","Womenswear"]}', 1),
    ('30000000-0000-4000-8000-000000000049', vastra_id, everyday_section,
      'Indigo Linen Shirt', 'A mid-weight blue linen-blend shirt with a relaxed cut, button front and curved hem.', 1590, 'Single garment',
      'https://images.unsplash.com/photo-1740711152088-88a009e877bb?auto=format&fit=crop&w=840&q=80', null, false, true,
      '{"variants":[{"id":"s","name":"S","price":1590},{"id":"m","name":"M","price":1590},{"id":"l","name":"L","price":1590},{"id":"xl","name":"XL","price":1690}],"tags":["Linen Blend","Menswear"]}', 2),
    ('30000000-0000-4000-8000-000000000050', vastra_id, everyday_section,
      'Slate Handloom Cotton Set', 'A breezy slate cotton top and straight trousers for days when you want an easy matching set.', 2190, 'Two-piece set',
      'https://images.unsplash.com/photo-1571587289339-cb7da03fb5a6?auto=format&fit=crop&w=840&q=80', null, false, true,
      '{"variants":[{"id":"s","name":"S","price":2190},{"id":"m","name":"M","price":2190},{"id":"l","name":"L","price":2190},{"id":"xl","name":"XL","price":2290}],"tags":["Handloom Cotton","Womenswear"]}', 3),
    ('30000000-0000-4000-8000-000000000051', vastra_id, menswear_section,
      'Olive Handloom Kurta', 'A straight-cut cotton kurta with a stand collar and a softly textured handloom weave.', 1790, 'Single garment',
      'https://images.unsplash.com/photo-1727835523545-70ee992b5763?auto=format&fit=crop&w=840&q=80', null, true, true,
      '{"variants":[{"id":"s","name":"S","price":1790},{"id":"m","name":"M","price":1790},{"id":"l","name":"L","price":1790},{"id":"xl","name":"XL","price":1890}],"tags":["Handloom Cotton","Menswear"]}', 1),
    ('30000000-0000-4000-8000-000000000052', vastra_id, menswear_section,
      'Ivory Kurta & Trouser Set', 'An ivory kurta paired with tapered trousers in a light cotton weave.', 2590, 'Two-piece set',
      'https://images.unsplash.com/photo-1729347917808-e3e35a462fec?auto=format&fit=crop&w=840&q=80', null, false, true,
      '{"variants":[{"id":"s","name":"S","price":2590},{"id":"m","name":"M","price":2590},{"id":"l","name":"L","price":2590},{"id":"xl","name":"XL","price":2690}],"tags":["Handloom Cotton","Festive","Menswear"]}', 2),
    ('30000000-0000-4000-8000-000000000053', vastra_id, menswear_section,
      'Marigold Kurta', 'A warm marigold kurta with a short button placket and a relaxed straight fit.', 1490, 'Single garment',
      'https://images.unsplash.com/photo-1701365676249-9d7ab5022dec?auto=format&fit=crop&w=840&q=80', null, false, false,
      '{"variants":[{"id":"s","name":"S","price":1490},{"id":"m","name":"M","price":1490},{"id":"l","name":"L","price":1490},{"id":"xl","name":"XL","price":1490}],"tags":["Handloom Cotton","Festive","Menswear"]}', 3)
  on conflict do nothing;

  insert into public.gallery_offers (id, business_id, type, title, subtitle, image_url, sort_order)
  values
    ('40000000-0000-4000-8000-000000000019', vastra_id, 'offer_banner', 'Winter fitting edit', 'Reserve a complimentary in-store fitting for the festive collection.', null, 1),
    ('40000000-0000-4000-8000-000000000020', vastra_id, 'gallery_photo', 'Festive silhouettes', null, 'https://images.unsplash.com/photo-1756483488645-5973a1a92e33?auto=format&fit=crop&w=840&q=80', 1),
    ('40000000-0000-4000-8000-000000000021', vastra_id, 'gallery_photo', 'Handloom colour palette', null, 'https://images.unsplash.com/photo-1717585679395-bbe39b5fb6bc?auto=format&fit=crop&w=840&q=80', 2),
    ('40000000-0000-4000-8000-000000000022', vastra_id, 'gallery_photo', 'Cotton kurta styling', null, 'https://images.unsplash.com/photo-1727835523550-18478cacefa2?auto=format&fit=crop&w=840&q=80', 3)
  on conflict do nothing;
end;
$$;

do $$
declare
  kirana_id constant uuid := '10000000-0000-4000-8000-000000000007';
  staples_section constant uuid := '20000000-0000-4000-8000-000000000019';
  oils_section constant uuid := '20000000-0000-4000-8000-000000000020';
  dairy_section constant uuid := '20000000-0000-4000-8000-000000000021';
begin
  insert into public.businesses (
    id, slug, name, category, tagline, bio, address, city, whatsapp_number,
    google_maps_url, cover_image_url, theme_config, timings
  )
  values (
    kirana_id, 'green-basket-kirana', 'Green Basket Kirana', 'grocery',
    'Fresh dairy, pantry staples and everyday essentials.',
    'A neighbourhood kirana with fresh dairy, loose grains, cold-pressed oils and local delivery.',
    'Near Law Garden, Ellisbridge', 'Ahmedabad', '+910000000007',
    'https://www.google.com/maps/search/?api=1&query=Law+Garden%2C+Ahmedabad',
    'https://images.unsplash.com/photo-1604719312566-8912e9227c6a?auto=format&fit=crop&w=1100&q=80',
    '{"template_key":"grocery"}',
    '{
      "timezone": "Asia/Kolkata",
      "hours": {
        "monday": {"open":"08:00","close":"21:00"},
        "tuesday": {"open":"08:00","close":"21:00"},
        "wednesday": {"open":"08:00","close":"21:00"},
        "thursday": {"open":"08:00","close":"21:00"},
        "friday": {"open":"08:00","close":"21:30"},
        "saturday": {"open":"08:00","close":"21:30"},
        "sunday": {"open":"08:30","close":"20:30"}
      }
    }'
  )
  on conflict do nothing;

  if not exists (
    select 1 from public.businesses where id = kirana_id and slug = 'green-basket-kirana'
  ) then
    return;
  end if;

  insert into public.sections (id, business_id, title, subtitle, sort_order)
  values
    (staples_section, kirana_id, 'Atta, Rice & Dal Staples', 'Flour, grains and pulses for everyday cooking', 1),
    (oils_section, kirana_id, 'Cold-Pressed Oils & Ghee', 'Cooking oils and traditional cow ghee', 2),
    (dairy_section, kirana_id, 'Dairy, Snacks & Beverages', 'Chilled staples and pantry snacks', 3)
  on conflict do nothing;

  insert into public.items (
    id, business_id, section_id, name, description, price, image_url,
    is_veg, is_bestseller, in_stock, metadata, sort_order
  )
  values
    ('30000000-0000-4000-8000-000000000054', kirana_id, staples_section,
      'Stone-Ground Whole Wheat Atta', 'Freshly milled whole wheat flour for soft rotis and parathas.', 72, 'https://images.unsplash.com/photo-1714842981153-ffeaf74e7a1a?auto=format&fit=crop&w=240&q=80',
      true, true, true, '{"variants":[{"name":"1 kg","price":72,"id":"1-kg"},{"name":"5 kg","price":330,"id":"5-kg"}],"tags":["Stone-Ground","Daily Essential"]}', 1),
    ('30000000-0000-4000-8000-000000000055', kirana_id, staples_section,
      'Aged Basmati Rice', 'Long-grain aromatic basmati for pulao and biryani.', 145, 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=240&q=80',
      true, true, true, '{"variants":[{"name":"1 kg","price":145,"id":"1-kg"},{"name":"5 kg","price":685,"id":"5-kg"}],"tags":["Daily Essential"]}', 2),
    ('30000000-0000-4000-8000-000000000056', kirana_id, staples_section,
      'Unpolished Toor Dal', 'Split pigeon peas for everyday dal, sambar and khichdi.', 92, null,
      true, true, true, '{"variants":[{"name":"500 g","price":92,"id":"500-g"},{"name":"1 kg","price":176,"id":"1-kg"}],"tags":["Organic","Daily Essential"]}', 3),
    ('30000000-0000-4000-8000-000000000057', kirana_id, staples_section,
      'Whole Brown Masoor', 'Unpolished whole brown lentils for curries and khichdi.', 76, 'https://images.unsplash.com/photo-1763368392508-3d4bddfdd20a?auto=format&fit=crop&w=240&q=80',
      true, false, true, '{"variants":[{"name":"500 g","price":76,"id":"500-g"},{"name":"1 kg","price":145,"id":"1-kg"}],"tags":["Organic","Daily Essential"]}', 4),
    ('30000000-0000-4000-8000-000000000058', kirana_id, oils_section,
      'Cold-Pressed Groundnut Oil', 'Mild, nutty oil for everyday sabzis and tadka.', 165, 'https://images.unsplash.com/photo-1552592074-ea7a91b851b3?auto=format&fit=crop&w=240&q=80',
      true, true, true, '{"variants":[{"name":"500 ml","price":165,"id":"500-ml"},{"name":"1 L","price":315,"id":"1-l"}],"tags":["Cold-Pressed","Daily Essential"]}', 1),
    ('30000000-0000-4000-8000-000000000059', kirana_id, oils_section,
      'Traditional Cow Ghee', 'Slow-cooked cow ghee with a rich, nutty finish.', 249, 'https://images.unsplash.com/photo-1573812461383-e5f8b759d12e?auto=format&fit=crop&w=240&q=80',
      true, false, true, '{"variants":[{"name":"250 g","price":249,"id":"250-g"},{"name":"500 g","price":470,"id":"500-g"}],"tags":["Daily Essential"]}', 2),
    ('30000000-0000-4000-8000-000000000060', kirana_id, oils_section,
      'Kachi Ghani Mustard Oil', 'Pungent mustard oil for pickles and regional cooking.', 139, null,
      true, false, false, '{"variants":[{"name":"500 ml","price":139,"id":"500-ml"},{"name":"1 L","price":265,"id":"1-l"}],"tags":["Cold-Pressed"]}', 3),
    ('30000000-0000-4000-8000-000000000061', kirana_id, dairy_section,
      'Fresh Toned Milk', 'Pasteurised toned milk for tea, breakfast and everyday use.', 32, 'https://images.unsplash.com/photo-1639151082235-406d8eb262b9?auto=format&fit=crop&w=240&q=80',
      true, true, true, '{"variants":[{"name":"500 ml","price":32,"id":"500-ml"},{"name":"1 L","price":62,"id":"1-l"}],"tags":["Farm Fresh","Daily Essential"]}', 1),
    ('30000000-0000-4000-8000-000000000062', kirana_id, dairy_section,
      'Plain Set Dahi', 'Thick, unsweetened curd for raita or serving with a meal.', 32, 'https://images.unsplash.com/photo-1571212515416-fef01fc43637?auto=format&fit=crop&w=240&q=80',
      true, false, true, '{"variants":[{"name":"200 g","price":32,"id":"200-g"},{"name":"400 g","price":58,"id":"400-g"}],"tags":["Farm Fresh"]}', 2),
    ('30000000-0000-4000-8000-000000000063', kirana_id, dairy_section,
      'Lightly Salted Roasted Chana', 'Crunchy roasted chickpeas with a little salt.', 69, 'https://images.unsplash.com/photo-1776765828683-eb5ec29711e2?auto=format&fit=crop&w=240&q=80',
      true, false, true, '{"variants":[{"name":"200 g","price":69,"id":"200-g"},{"name":"500 g","price":155,"id":"500-g"}],"tags":["Daily Essential"]}', 3)
  on conflict do nothing;

  insert into public.gallery_offers (id, business_id, type, title, subtitle, image_url, sort_order)
  values
    ('40000000-0000-4000-8000-000000000023', kirana_id, 'offer_banner', 'Same-day neighbourhood delivery', 'Order by 5 pm for same-day delivery around Law Garden.', null, 1),
    ('40000000-0000-4000-8000-000000000024', kirana_id, 'gallery_photo', 'The grocery aisle', null, 'https://images.unsplash.com/photo-1773946836315-bd8269b62b93?auto=format&fit=crop&w=780&q=80', 1),
    ('40000000-0000-4000-8000-000000000025', kirana_id, 'gallery_photo', 'Fresh produce shelves', null, 'https://images.unsplash.com/photo-1583258292688-d0213dc5a3a8?auto=format&fit=crop&w=780&q=80', 2)
  on conflict do nothing;
end;
$$;

do $$
declare
  aranya_id constant uuid := '10000000-0000-4000-8000-000000000008';
  rooms_section constant uuid := '20000000-0000-4000-8000-000000000022';
  experiences_section constant uuid := '20000000-0000-4000-8000-000000000023';
  dining_section constant uuid := '20000000-0000-4000-8000-000000000024';
begin
  insert into public.businesses (
    id, slug, name, category, tagline, bio, address, city, whatsapp_number,
    google_maps_url, cover_image_url, theme_config, timings
  )
  values (
    aranya_id, 'aranya-heritage-stay', 'Aranya Heritage Stay', 'hotel',
    'A quiet courtyard stay in the old lanes of Amer.',
    'A boutique homestay in Jaipur with heritage rooms, seasonal meals and experiences hosted by local makers.',
    'Near Sagar Road, Amer', 'Jaipur', '+910000000008',
    'https://www.google.com/maps/search/?api=1&query=Sagar+Road%2C+Amer%2C+Jaipur',
    'https://images.unsplash.com/photo-1694366454450-7979697bab21?auto=format&fit=crop&w=1200&q=80',
    '{"template_key":"hotel"}',
    '{
      "timezone": "Asia/Kolkata",
      "hours": {
        "monday": {"open":"08:00","close":"22:00"},
        "tuesday": {"open":"08:00","close":"22:00"},
        "wednesday": {"open":"08:00","close":"22:00"},
        "thursday": {"open":"08:00","close":"22:00"},
        "friday": {"open":"08:00","close":"22:00"},
        "saturday": {"open":"08:00","close":"22:00"},
        "sunday": {"open":"08:00","close":"22:00"}
      }
    }'
  )
  on conflict do nothing;

  if not exists (
    select 1 from public.businesses where id = aranya_id and slug = 'aranya-heritage-stay'
  ) then
    return;
  end if;

  insert into public.sections (id, business_id, title, subtitle, sort_order)
  values
    (rooms_section, aranya_id, 'Heritage Rooms & Suites', 'Rooms with courtyard views, carved wood and handwoven textiles', 1),
    (experiences_section, aranya_id, 'Curated Stay Experiences', 'Spend time with local hosts and makers', 2),
    (dining_section, aranya_id, 'Dining & Local Transfers', 'Meals at the property and private airport pickups', 3)
  on conflict do nothing;

  insert into public.items (
    id, business_id, section_id, name, description, price, unit_label, image_url,
    is_veg, is_bestseller, in_stock, metadata, sort_order
  )
  values
    ('30000000-0000-4000-8000-000000000064', aranya_id, rooms_section,
      'Courtyard King Suite', 'A spacious king suite with a sitting nook and windows overlooking the inner courtyard.', 4800, 'per night',
      'https://images.unsplash.com/photo-1790419683322-b08a7050c424?auto=format&fit=crop&w=900&q=80', null, true, true,
      '{"variants":[{"name":"Room Only","price":4800,"id":"room-only"},{"name":"With Breakfast","price":5500,"id":"with-breakfast"},{"name":"Half Board","price":6800,"id":"half-board"}],"tags":["King Bed","Courtyard View","Free Wi-Fi"]}', 1),
    ('30000000-0000-4000-8000-000000000065', aranya_id, rooms_section,
      'Jharokha Balcony Room', 'A king room with a private balcony for morning tea and an evening breeze.', 3900, 'per night',
      'https://images.unsplash.com/photo-1733829994889-4a224e674c7b?auto=format&fit=crop&w=900&q=80', null, true, true,
      '{"variants":[{"name":"Room Only","price":3900,"id":"room-only"},{"name":"With Breakfast","price":4600,"id":"with-breakfast"}],"tags":["King Bed","Private Balcony","Free Wi-Fi"]}', 2),
    ('30000000-0000-4000-8000-000000000066', aranya_id, rooms_section,
      'Haveli Twin Room', 'Two single beds and a quiet view across the courtyard.', 3200, 'per night',
      'https://images.unsplash.com/photo-1671037198031-5d8b12d3d2b1?auto=format&fit=crop&w=900&q=80', null, false, false,
      '{"variants":[{"name":"Room Only","price":3200,"id":"room-only"},{"name":"With Breakfast","price":3850,"id":"with-breakfast"}],"tags":["Twin Beds","Courtyard View","Free Wi-Fi"]}', 3),
    ('30000000-0000-4000-8000-000000000067', aranya_id, experiences_section,
      'Amer Heritage Walk', 'A guided walk through the old lanes of Amer, with time for the stepwell and local markets.', 800, 'per walk',
      'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=900&q=80', null, false, true,
      '{"variants":[{"name":"Single","price":800,"id":"single"},{"name":"Couple","price":1450,"id":"couple"}],"tags":["Local Host","Guided Walk"]}', 1),
    ('30000000-0000-4000-8000-000000000068', aranya_id, experiences_section,
      'Pottery Workshop', 'Try the wheel with a local potter in a small hands-on session.', 1100, 'per session',
      'https://images.unsplash.com/photo-1595351298020-038700609878?auto=format&fit=crop&w=900&q=80', null, false, true,
      '{"variants":[{"name":"Single","price":1100,"id":"single"},{"name":"Couple","price":2000,"id":"couple"}],"tags":["Local Host","Hands-on Workshop"]}', 2),
    ('30000000-0000-4000-8000-000000000069', aranya_id, experiences_section,
      'Courtyard Chai & Stories', 'Evening chai and stories about the neighbourhood in the shaded courtyard.', 450, 'per session',
      'https://images.unsplash.com/photo-1632641252948-ccbc2fb7d6e9?auto=format&fit=crop&w=900&q=80', null, false, true,
      '{"variants":[{"name":"Single","price":450,"id":"single"},{"name":"Couple","price":800,"id":"couple"}],"tags":["Local Host","Courtyard View"]}', 3),
    ('30000000-0000-4000-8000-000000000070', aranya_id, dining_section,
      'Rajasthani Thali Dinner', 'A seasonal thali served in the courtyard, with a choice of individual or shared service.', 950, 'per dinner',
      'https://images.unsplash.com/photo-1680993032090-1ef7ea9b51e5?auto=format&fit=crop&w=900&q=80', null, false, true,
      '{"variants":[{"name":"Single","price":950,"id":"single"},{"name":"Couple","price":1750,"id":"couple"}],"tags":["Courtyard Dining","Seasonal Menu"]}', 1),
    ('30000000-0000-4000-8000-000000000071', aranya_id, dining_section,
      'Courtyard Breakfast', 'A relaxed breakfast with poha, parathas and masala chai.', 450, 'per breakfast',
      null, null, false, true,
      '{"variants":[{"name":"Single","price":450,"id":"single"},{"name":"Couple","price":800,"id":"couple"}],"tags":["Courtyard Dining","Seasonal Menu"]}', 2),
    ('30000000-0000-4000-8000-000000000072', aranya_id, dining_section,
      'Jaipur Airport Transfer', 'Pre-arranged private pickup from Jaipur International Airport.', 1250, 'per trip',
      null, null, false, true,
      '{"variants":[{"name":"Sedan","price":1250,"id":"sedan"},{"name":"SUV","price":1850,"id":"suv"}],"tags":["Private Transfer"]}', 3)
  on conflict do nothing;

  insert into public.gallery_offers (id, business_id, type, title, subtitle, image_url, sort_order)
  values
    ('40000000-0000-4000-8000-000000000026', aranya_id, 'offer_banner', 'Winter courtyard stay', 'Ask about a hosted evening chai with direct bookings of two nights or more.', null, 1),
    ('40000000-0000-4000-8000-000000000027', aranya_id, 'gallery_photo', 'Shaded courtyard seating', null, 'https://images.unsplash.com/photo-1632641252948-ccbc2fb7d6e9?auto=format&fit=crop&w=840&q=80', 1),
    ('40000000-0000-4000-8000-000000000028', aranya_id, 'gallery_photo', 'Heritage façade', null, 'https://images.unsplash.com/photo-1629725053305-9bb7886f9545?auto=format&fit=crop&w=840&q=80', 2),
    ('40000000-0000-4000-8000-000000000029', aranya_id, 'gallery_photo', 'The guest rooms', null, 'https://images.unsplash.com/photo-1698752160677-7e112b18e5a0?auto=format&fit=crop&w=840&q=80', 3)
  on conflict do nothing;
end;
$$;

do $$
declare
  shanti_id constant uuid := '10000000-0000-4000-8000-000000000009';
  diagnostics_section constant uuid := '20000000-0000-4000-8000-000000000025';
  restorative_section constant uuid := '20000000-0000-4000-8000-000000000026';
  orthodontic_section constant uuid := '20000000-0000-4000-8000-000000000027';
begin
  insert into public.businesses (
    id, slug, name, category, tagline, bio, address, city, phone, whatsapp_number,
    google_maps_url, cover_image_url, theme_config, timings
  )
  values (
    shanti_id, 'shanti-dental-care', 'Shanti Dental Care', 'clinic',
    'Checkups, dental treatments and care for every age.',
    'A neighbourhood dental clinic in Aundh with preventive, restorative and orthodontic services.',
    'Near Parihar Chowk, Aundh', 'Pune', '+910000000009', '+910000000009',
    'https://www.google.com/maps/search/?api=1&query=Parihar+Chowk%2C+Aundh%2C+Pune',
    'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=1200&q=80',
    '{"template_key":"clinic"}',
    '{
      "timezone": "Asia/Kolkata",
      "hours": {
        "monday": {"open":"09:30","close":"20:30"},
        "tuesday": {"open":"09:30","close":"20:30"},
        "wednesday": {"open":"09:30","close":"20:30"},
        "thursday": {"open":"09:30","close":"20:30"},
        "friday": {"open":"09:30","close":"20:30"},
        "saturday": {"open":"09:30","close":"20:30"},
        "sunday": {"open":"10:00","close":"13:00"}
      }
    }'
  )
  on conflict do nothing;

  if not exists (
    select 1 from public.businesses where id = shanti_id and slug = 'shanti-dental-care'
  ) then
    return;
  end if;

  insert into public.sections (id, business_id, title, subtitle, sort_order)
  values
    (diagnostics_section, shanti_id, 'Consultations & Diagnostics', 'Checkups, dental imaging and visits for children', 1),
    (restorative_section, shanti_id, 'Preventive & Restorative Care', 'Cleaning, fillings and treatment consultations', 2),
    (orthodontic_section, shanti_id, 'Cosmetic & Orthodontic Treatments', 'Options for alignment, retainers and whitening', 3)
  on conflict do nothing;

  insert into public.items (
    id, business_id, section_id, name, description, price, unit_label,
    is_veg, is_bestseller, in_stock, metadata, sort_order
  )
  values
    ('30000000-0000-4000-8000-000000000073', shanti_id, diagnostics_section,
      'Dental Checkup', 'An oral examination and time to discuss your dental concerns and next steps.', 500, '30 mins',
      null, true, true, '{"variants":[{"name":"First Visit","price":500,"id":"first-visit"},{"name":"Follow-Up","price":350,"id":"follow-up"}],"tags":["Preventive","Consultation"]}', 1),
    ('30000000-0000-4000-8000-000000000074', shanti_id, diagnostics_section,
      'Digital Dental Imaging', 'Dental imaging and a review of the images with the dentist.', 450, '20 mins',
      null, false, true, '{"variants":[{"name":"Single Tooth","price":450,"id":"single-tooth"},{"name":"Full Mouth","price":1100,"id":"full-mouth"}],"tags":["Digital Scan","Diagnostics"]}', 2),
    ('30000000-0000-4000-8000-000000000075', shanti_id, diagnostics_section,
      'Paediatric Dental Consultation', 'A dental visit for children, with time for parents to ask questions.', 600, '30 mins',
      null, true, true, '{"variants":[{"name":"First Visit","price":600,"id":"first-visit"},{"name":"Follow-Up","price":400,"id":"follow-up"}],"tags":["Pediatric","Consultation"]}', 3),
    ('30000000-0000-4000-8000-000000000076', shanti_id, restorative_section,
      'Scaling & Polishing', 'A professional cleaning visit to remove tartar and polish tooth surfaces.', 1100, '45 mins',
      null, true, true, '{"variants":[{"name":"Single Arch","price":1100,"id":"single-arch"},{"name":"Full Mouth","price":1900,"id":"full-mouth"}],"tags":["Preventive","Cleaning"]}', 1),
    ('30000000-0000-4000-8000-000000000077', shanti_id, restorative_section,
      'Tooth-Coloured Filling', 'An appointment for a tooth-coloured filling, with the estimate based on the number of teeth.', 1450, '45 mins',
      null, false, true, '{"variants":[{"name":"Single Tooth","price":1450,"id":"single-tooth"},{"name":"Two Teeth","price":2600,"id":"two-teeth"}],"tags":["Restorative"]}', 2),
    ('30000000-0000-4000-8000-000000000078', shanti_id, restorative_section,
      'Root Canal Treatment Consultation', 'A consultation to assess the tooth and discuss treatment options and fees.', 700, '30 mins',
      null, true, true, '{"variants":[{"name":"First Visit","price":700,"id":"first-visit"},{"name":"Follow-Up","price":500,"id":"follow-up"}],"tags":["Restorative","Consultation"]}', 3),
    ('30000000-0000-4000-8000-000000000079', shanti_id, orthodontic_section,
      'Orthodontic Assessment', 'A bite assessment and digital scan for a discussion about braces or aligners.', 850, '45 mins',
      null, false, true, '{"variants":[{"name":"First Visit","price":850,"id":"first-visit"},{"name":"Follow-Up","price":600,"id":"follow-up"}],"tags":["Orthodontics","Digital Scan"]}', 1),
    ('30000000-0000-4000-8000-000000000080', shanti_id, orthodontic_section,
      'Professional Whitening', 'An in-clinic whitening session with a review of suitability before treatment.', 3400, 'per session',
      null, false, true, '{"variants":[{"name":"Single Arch","price":3400,"id":"single-arch"},{"name":"Full Mouth","price":6100,"id":"full-mouth"}],"tags":["Cosmetic"]}', 2),
    ('30000000-0000-4000-8000-000000000081', shanti_id, orthodontic_section,
      'Retainer Review', 'A visit to check the fit and condition of an existing retainer.', 600, '25 mins',
      null, false, false, '{"variants":[{"name":"First Visit","price":600,"id":"first-visit"},{"name":"Follow-Up","price":400,"id":"follow-up"}],"tags":["Orthodontics","Consultation"]}', 3)
  on conflict do nothing;

  insert into public.gallery_offers (id, business_id, type, title, subtitle, image_url, sort_order)
  values
    ('40000000-0000-4000-8000-000000000030', shanti_id, 'offer_banner', 'Sunday dental checkup camp', 'Ask reception about the next camp and available checkup slots.', null, 1),
    ('40000000-0000-4000-8000-000000000031', shanti_id, 'gallery_photo', 'Patient waiting area', null, 'https://images.unsplash.com/photo-1629909614456-6b1c5c94cecc?auto=format&fit=crop&w=840&q=80', 1),
    ('40000000-0000-4000-8000-000000000032', shanti_id, 'gallery_photo', 'Consultation room', null, 'https://images.unsplash.com/photo-1704455306251-b4634215d98f?auto=format&fit=crop&w=840&q=80', 2),
    ('40000000-0000-4000-8000-000000000033', shanti_id, 'gallery_photo', 'Examination equipment', null, 'https://images.unsplash.com/photo-1770321119305-f191c09c5801?auto=format&fit=crop&w=840&q=80', 3)
  on conflict do nothing;
end;
$$;

do $$
declare
  volt_id constant uuid := '10000000-0000-4000-8000-000000000010';
  phones_section constant uuid := '20000000-0000-4000-8000-000000000028';
  computing_section constant uuid := '20000000-0000-4000-8000-000000000029';
  home_section constant uuid := '20000000-0000-4000-8000-000000000030';
begin
  insert into public.businesses (
    id, slug, name, category, tagline, bio, address, city, phone, whatsapp_number,
    google_maps_url, cover_image_url, theme_config, timings
  )
  values (
    volt_id, 'volt-hub-electronics', 'Volt Hub Electronics', 'electronics',
    'Phones, laptops and everyday tech. Compare them in store.',
    'An electronics showroom in Jayanagar with devices, accessories and in-store demos.',
    'Near 4th Block Shopping Complex, Jayanagar', 'Bengaluru', '+910000000010', '+910000000010',
    'https://www.google.com/maps/search/?api=1&query=4th+Block+Shopping+Complex%2C+Jayanagar%2C+Bengaluru',
    'https://images.unsplash.com/photo-1777073233428-ff338440ccad?auto=format&fit=crop&w=1200&q=80',
    '{"template_key":"electronics"}',
    '{
      "timezone": "Asia/Kolkata",
      "hours": {
        "monday": {"open":"10:30","close":"21:30"},
        "tuesday": {"open":"10:30","close":"21:30"},
        "wednesday": {"open":"10:30","close":"21:30"},
        "thursday": {"open":"10:30","close":"21:30"},
        "friday": {"open":"10:30","close":"21:30"},
        "saturday": {"open":"10:30","close":"21:30"},
        "sunday": {"open":"11:00","close":"20:00"}
      }
    }'
  )
  on conflict do nothing;

  if not exists (
    select 1 from public.businesses where id = volt_id and slug = 'volt-hub-electronics'
  ) then
    return;
  end if;

  insert into public.sections (id, business_id, title, subtitle, sort_order)
  values
    (phones_section, volt_id, 'Smartphones & Tablets', 'Compare storage, displays and connectivity', 1),
    (computing_section, volt_id, 'Laptops & Audio Gear', 'Everyday computing and personal audio', 2),
    (home_section, volt_id, 'Smart Home & Fast Charging', 'Travel chargers, smart plugs and power banks', 3)
  on conflict do nothing;

  insert into public.items (
    id, business_id, section_id, name, description, price, unit_label, image_url,
    is_veg, is_bestseller, in_stock, metadata, sort_order
  )
  values
    ('30000000-0000-4000-8000-000000000082', volt_id, phones_section,
      'Prism X5 5G Smartphone', '6.6-inch 120 Hz AMOLED display, 8 GB RAM and a 5,000 mAh battery. Dual SIM with 5G support and USB-C charging.', 17999, 'per device', 'https://images.unsplash.com/photo-1640936343842-268f9d87e764?auto=format&fit=crop&w=850&q=80',
      null, true, true, '{"variants":[{"name":"128 GB","price":17999,"id":"128-gb"},{"name":"256 GB","price":20999,"id":"256-gb"}],"tags":["No-Cost EMI","1 Yr Warranty","5G Ready","Exchange Bonus"]}', 1),
    ('30000000-0000-4000-8000-000000000083', volt_id, phones_section,
      'Axis Lite 5G Smartphone', '6.5-inch 90 Hz display, 6 GB RAM and a 50 MP main camera. Dual SIM support and microSD expansion.', 12999, 'per device', 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=850&q=80',
      null, false, true, '{"variants":[{"name":"128 GB","price":12999,"id":"128-gb"},{"name":"256 GB","price":14999,"id":"256-gb"}],"tags":["1 Yr Warranty","GST Invoice","5G Ready"]}', 2),
    ('30000000-0000-4000-8000-000000000084', volt_id, phones_section,
      'Slate 11 Wi-Fi Tablet', '11-inch display, 8 GB RAM and stereo speakers. Wi-Fi connectivity and USB-C charging.', 19990, 'per device', 'https://images.unsplash.com/photo-1623126908029-58cb08a2b272?auto=format&fit=crop&w=850&q=80',
      null, true, true, '{"variants":[{"name":"128 GB","price":19990,"id":"128-gb"},{"name":"256 GB","price":23490,"id":"256-gb"}],"tags":["No-Cost EMI","1 Yr Warranty","GST Invoice"]}', 3),
    ('30000000-0000-4000-8000-000000000085', volt_id, computing_section,
      'AtlasBook 14 Laptop', '14-inch Full HD display, 16 GB RAM and an NVMe SSD. USB-C, HDMI and a backlit keyboard.', 52990, 'per device', 'https://images.unsplash.com/photo-1531297484001-80022131f5a1?auto=format&fit=crop&w=850&q=80',
      null, true, true, '{"variants":[{"name":"512 GB","price":52990,"id":"512-gb"},{"name":"1 TB","price":57990,"id":"1-tb"}],"tags":["No-Cost EMI","1 Yr Warranty","GST Invoice"]}', 1),
    ('30000000-0000-4000-8000-000000000086', volt_id, computing_section,
      'Drift ANC Earbuds', 'In-ear wireless earbuds with active noise cancellation and a USB-C charging case.', 2999, 'per pair', 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=850&q=80',
      null, false, true, '{"variants":[{"name":"Obsidian","price":2999,"id":"obsidian"},{"name":"Silver","price":2999,"id":"silver"}],"tags":["1 Yr Warranty","GST Invoice"]}', 2),
    ('30000000-0000-4000-8000-000000000087', volt_id, computing_section,
      'Echo Mini Bluetooth Speaker', 'Compact portable speaker with Bluetooth, physical volume buttons and USB-C charging.', 2199, 'per device', 'https://images.unsplash.com/photo-1589003077984-894e133dabab?auto=format&fit=crop&w=850&q=80',
      null, false, false, '{"variants":[{"name":"Charcoal","price":2199,"id":"charcoal"},{"name":"Sand","price":2199,"id":"sand"}],"tags":["1 Yr Warranty","GST Invoice"]}', 3),
    ('30000000-0000-4000-8000-000000000088', volt_id, home_section,
      'Arc USB-C GaN Charger', 'Compact wall charger with USB Power Delivery. Choose the output rating that fits your device.', 1799, 'per unit', 'https://images.unsplash.com/photo-1725304382197-663ae3864750?auto=format&fit=crop&w=850&q=80',
      null, true, true, '{"variants":[{"name":"45 W","price":1799,"id":"45-w"},{"name":"65 W","price":2399,"id":"65-w"}],"tags":["1 Yr Warranty","GST Invoice","USB-C PD"]}', 1),
    ('30000000-0000-4000-8000-000000000089', volt_id, home_section,
      'Link Wi-Fi Smart Plug', 'Wi-Fi plug with app scheduling and a physical on/off button, available in two current ratings.', 999, 'per unit', null,
      null, false, true, '{"variants":[{"name":"10 A","price":999,"id":"10-a"},{"name":"16 A","price":1399,"id":"16-a"}],"tags":["1 Yr Warranty","GST Invoice"]}', 2),
    ('30000000-0000-4000-8000-000000000090', volt_id, home_section,
      'Pocket USB-C Power Bank', 'Portable power bank with a charge-level indicator and USB-C input and output.', 1499, 'per unit', null,
      null, false, true, '{"variants":[{"name":"10,000 mAh","price":1499,"id":"10000-mah"},{"name":"20,000 mAh","price":2299,"id":"20000-mah"}],"tags":["1 Yr Warranty","GST Invoice","USB-C PD"]}', 3)
  on conflict do nothing;

  insert into public.gallery_offers (id, business_id, type, title, subtitle, image_url, sort_order)
  values
    ('40000000-0000-4000-8000-000000000034', volt_id, 'offer_banner', 'Phone exchange offer', 'Bring your old phone for a trade-in quote on eligible smartphones.', null, 1),
    ('40000000-0000-4000-8000-000000000035', volt_id, 'gallery_photo', 'Phone demo counter', null, 'https://images.unsplash.com/photo-1758467700568-05de57ed46c4?auto=format&fit=crop&w=800&q=80', 1),
    ('40000000-0000-4000-8000-000000000036', volt_id, 'gallery_photo', 'Laptop display', null, 'https://images.unsplash.com/photo-1571857089849-f6390447191a?auto=format&fit=crop&w=800&q=80', 2),
    ('40000000-0000-4000-8000-000000000037', volt_id, 'gallery_photo', 'Showroom displays', null, 'https://images.unsplash.com/photo-1761494296583-99b15e9063c5?auto=format&fit=crop&w=800&q=80', 3)
  on conflict do nothing;
end;
$$;

do $$
declare
  jeevan_id constant uuid := '10000000-0000-4000-8000-000000000011';
  first_aid_section constant uuid := '20000000-0000-4000-8000-000000000031';
  monitoring_section constant uuid := '20000000-0000-4000-8000-000000000032';
  baby_care_section constant uuid := '20000000-0000-4000-8000-000000000033';
begin
  insert into public.businesses (
    id, slug, name, category, tagline, bio, address, city, phone, whatsapp_number,
    google_maps_url, cover_image_url, theme_config, timings
  )
  values (
    jeevan_id, 'jeevan-care-pharmacy', 'Jeevan Care Pharmacy', 'chemist',
    'First aid, wellness essentials and prescription inquiries.',
    'A neighbourhood pharmacy in Indiranagar offering first aid, wellness products and local order inquiries.',
    'Near 12th Main, Indiranagar', 'Bengaluru', '+910000000011', '+910000000011',
    'https://www.google.com/maps/search/?api=1&query=12th+Main%2C+Indiranagar%2C+Bengaluru',
    'https://images.unsplash.com/photo-1789108978116-2763682414a4?auto=format&fit=crop&w=1200&q=80',
    '{"template_key":"chemist"}',
    '{
      "timezone": "Asia/Kolkata",
      "hours": {
        "monday": {"open":"08:00","close":"23:00"},
        "tuesday": {"open":"08:00","close":"23:00"},
        "wednesday": {"open":"08:00","close":"23:00"},
        "thursday": {"open":"08:00","close":"23:00"},
        "friday": {"open":"08:00","close":"23:00"},
        "saturday": {"open":"08:00","close":"23:00"},
        "sunday": {"open":"09:00","close":"22:00"}
      }
    }'
  )
  on conflict do nothing;

  if not exists (
    select 1 from public.businesses where id = jeevan_id and slug = 'jeevan-care-pharmacy'
  ) then
    return;
  end if;

  insert into public.sections (id, business_id, title, subtitle, sort_order)
  values
    (first_aid_section, jeevan_id, 'Daily OTC & First Aid', 'Thermometers, dressings and hydration sachets', 1),
    (monitoring_section, jeevan_id, 'Diabetes, BP & Heart Wellness', 'Home monitoring devices and everyday wellness supplies', 2),
    (baby_care_section, jeevan_id, 'Baby Care & Nutrition', 'Everyday baby care and nutrition products', 3)
  on conflict do nothing;

  insert into public.items (
    id, business_id, section_id, name, description, price, image_url,
    is_veg, is_bestseller, in_stock, metadata, sort_order
  )
  values
    ('30000000-0000-4000-8000-000000000091', jeevan_id, first_aid_section,
      'Digital Thermometer', 'Digital display, flexible tip and protective storage case.', 199, 'https://images.unsplash.com/photo-1594790628624-9e563bea851d?auto=format&fit=crop&w=360&q=80',
      null, true, true, '{"variants":[{"name":"Single","price":199,"id":"single"},{"name":"Pack of 2","price":369,"id":"pack-of-2"}],"tags":["Digital Device","First Aid"]}', 1),
    ('30000000-0000-4000-8000-000000000092', jeevan_id, first_aid_section,
      'Adhesive Bandage Strips', 'Individually wrapped fabric strips with a cushioned centre pad.', 49, null,
      null, true, true, '{"variants":[{"name":"Pack of 20","price":49,"id":"pack-of-20"},{"name":"Pack of 50","price":99,"id":"pack-of-50"}],"tags":["OTC","First Aid"]}', 2),
    ('30000000-0000-4000-8000-000000000093', jeevan_id, first_aid_section,
      'Electrolyte ORS Sachets', 'Oral rehydration salts in individually sealed powder sachets.', 110, null,
      null, true, true, '{"variants":[{"name":"Pack of 5","price":110,"id":"pack-of-5"},{"name":"Pack of 10","price":210,"id":"pack-of-10"}],"tags":["OTC","Daily Care"]}', 3),
    ('30000000-0000-4000-8000-000000000094', jeevan_id, monitoring_section,
      'Upper Arm BP Monitor', 'Digital monitor with an upper-arm cuff. Choose a kit with or without an adapter.', 1599, 'https://images.unsplash.com/photo-1615486511484-92e172cc4fe0?auto=format&fit=crop&w=360&q=80',
      null, true, true, '{"variants":[{"name":"Monitor Kit","price":1599,"id":"monitor-kit"},{"name":"Kit + Adapter","price":1899,"id":"kit-adapter"}],"tags":["Digital Device","Monitoring"]}', 1),
    ('30000000-0000-4000-8000-000000000095', jeevan_id, monitoring_section,
      'Blood Glucose Test Strips', 'Replacement strips for a compatible glucose meter. Share your meter model when ordering.', 449, 'https://images.unsplash.com/photo-1714642596931-2293df25c4a3?auto=format&fit=crop&w=360&q=80',
      null, false, true, '{"variants":[{"name":"Pack of 25","price":449,"id":"pack-of-25"},{"name":"Pack of 50","price":799,"id":"pack-of-50"}],"tags":["Monitoring"]}', 2),
    ('30000000-0000-4000-8000-000000000096', jeevan_id, monitoring_section,
      'Plain Isabgol Husk', 'Plain psyllium husk with no added sugar, in a sealed pouch.', 165, null,
      null, false, true, '{"variants":[{"name":"100 g","price":165,"id":"100-g"},{"name":"200 g","price":310,"id":"200-g"}],"tags":["Sugar Free","Daily Care"]}', 3),
    ('30000000-0000-4000-8000-000000000097', jeevan_id, baby_care_section,
      'Fragrance-Free Baby Wipes', 'Soft unscented wipes in a resealable pack.', 79, null,
      null, false, true, '{"variants":[{"name":"Pack of 24","price":79,"id":"pack-of-24"},{"name":"Pack of 72","price":179,"id":"pack-of-72"}],"tags":["Pediatric","Daily Care"]}', 1),
    ('30000000-0000-4000-8000-000000000098', jeevan_id, baby_care_section,
      'Zinc Oxide Baby Barrier Cream', 'Fragrance-free barrier cream, available in two tube sizes.', 159, null,
      null, false, true, '{"variants":[{"name":"50 g","price":159,"id":"50-g"},{"name":"100 g","price":289,"id":"100-g"}],"tags":["Pediatric","Daily Care"]}', 2),
    ('30000000-0000-4000-8000-000000000099', jeevan_id, baby_care_section,
      'Orange Vitamin C Gummies', 'Orange-flavoured vitamin C gummies in a sealed jar.', 259, 'https://images.unsplash.com/photo-1648139346494-2b961c5a2bb7?auto=format&fit=crop&w=360&q=80',
      null, false, false, '{"variants":[{"name":"Pack of 30","price":259,"id":"pack-of-30"},{"name":"Pack of 60","price":459,"id":"pack-of-60"}],"tags":["Nutrition","OTC"]}', 3)
  on conflict do nothing;

  insert into public.gallery_offers (id, business_id, type, title, subtitle, image_url, sort_order)
  values
    ('40000000-0000-4000-8000-000000000038', jeevan_id, 'offer_banner', 'Free local delivery', 'Free delivery within Indiranagar on orders of ₹499 or more.', null, 1),
    ('40000000-0000-4000-8000-000000000039', jeevan_id, 'gallery_photo', 'Inside the pharmacy', null, 'https://images.unsplash.com/photo-1765031092161-a9ebe556117e?auto=format&fit=crop&w=800&q=80', 1),
    ('40000000-0000-4000-8000-000000000040', jeevan_id, 'gallery_photo', 'Pharmacy shelves', null, 'https://images.unsplash.com/photo-1696861286643-341a8d7a79e9?auto=format&fit=crop&w=800&q=80', 2)
  on conflict do nothing;
end;
$$;

do $$
declare
  copper_id constant uuid := '10000000-0000-4000-8000-000000000012';
  cocktails_section constant uuid := '20000000-0000-4000-8000-000000000034';
  tapas_section constant uuid := '20000000-0000-4000-8000-000000000035';
  zero_proof_section constant uuid := '20000000-0000-4000-8000-000000000036';
begin
  insert into public.businesses (
    id, slug, name, category, tagline, bio, address, city, whatsapp_number,
    google_maps_url, cover_image_url, theme_config, timings
  )
  values (
    copper_id, 'copper-barrel-lounge', 'Copper Barrel Lounge', 'bar',
    'Whisky cocktails, wood-fired bites and a seat after dark.',
    'A Koregaon Park lounge with craft drinks, Indian small plates and alcohol-free mixers.',
    'Near Lane 7, Koregaon Park', 'Pune', '+910000000012',
    'https://www.google.com/maps/search/?api=1&query=Lane+7%2C+Koregaon+Park%2C+Pune',
    'https://images.unsplash.com/photo-1739799120521-c5f44a9335a3?auto=format&fit=crop&w=1200&q=80',
    '{"template_key":"bar"}',
    '{
      "timezone": "Asia/Kolkata",
      "hours": {
        "monday": {"open":"16:00","close":"01:00"},
        "tuesday": {"open":"16:00","close":"01:00"},
        "wednesday": {"open":"16:00","close":"01:00"},
        "thursday": {"open":"16:00","close":"01:00"},
        "friday": {"open":"16:00","close":"01:00"},
        "saturday": {"open":"16:00","close":"01:00"},
        "sunday": {"open":"16:00","close":"01:00"}
      }
    }'
  )
  on conflict do nothing;

  if not exists (
    select 1 from public.businesses where id = copper_id and slug = 'copper-barrel-lounge'
  ) then
    return;
  end if;

  insert into public.sections (id, business_id, title, subtitle, sort_order)
  values
    (cocktails_section, copper_id, 'Signature Cocktails & Craft Pours', 'House cocktails and draught wheat beer', 1),
    (tapas_section, copper_id, 'Tapas & Wood-Fired Bites', 'Small plates and flatbreads for the table', 2),
    (zero_proof_section, copper_id, 'Zero-Proof & Artisanal Mixers', 'Alcohol-free pours with fruit, herbs and spice', 3)
  on conflict do nothing;

  insert into public.items (
    id, business_id, section_id, name, description, price, image_url,
    is_veg, is_bestseller, in_stock, metadata, sort_order
  )
  values
    ('30000000-0000-4000-8000-000000000100', copper_id, cocktails_section,
      'Smoked Jaggery Old Fashioned', 'Whisky, jaggery, orange bitters and a hint of smoke.', 590, 'https://images.unsplash.com/photo-1761361371739-546f12a9cee4?auto=format&fit=crop&w=360&q=80',
      null, true, true, '{"variants":[{"name":"30 ml","price":590,"id":"30-ml"},{"name":"60 ml","price":820,"id":"60-ml"}],"tags":["Smoked","Signature"]}', 1),
    ('30000000-0000-4000-8000-000000000101', copper_id, cocktails_section,
      'Kokum & Gin Highball', 'Gin, tart kokum and soda over ice.', 490, null,
      null, false, true, '{"variants":[{"name":"30 ml","price":490,"id":"30-ml"},{"name":"60 ml","price":650,"id":"60-ml"}],"tags":["Happy Hour"]}', 2),
    ('30000000-0000-4000-8000-000000000102', copper_id, cocktails_section,
      'House Wheat Beer', 'A draught wheat beer with a soft citrus finish.', 340, 'https://images.unsplash.com/photo-1713474898385-26c268d30a23?auto=format&fit=crop&w=360&q=80',
      null, false, true, '{"variants":[{"name":"Pint","price":340,"id":"pint"},{"name":"Pitcher","price":980,"id":"pitcher"}],"tags":["On Tap","Happy Hour"]}', 3),
    ('30000000-0000-4000-8000-000000000103', copper_id, tapas_section,
      'Tandoori Paneer Skewers', 'Charred paneer and peppers with a coriander-mint chutney.', 399, 'https://images.unsplash.com/photo-1666001120694-3ebe8fd207be?auto=format&fit=crop&w=360&q=80',
      true, true, true, '{"variants":[{"name":"Regular","price":399,"id":"regular"},{"name":"Sharing Platter","price":629,"id":"sharing-platter"}],"tags":["Chef''s Special","Shareable"]}', 1),
    ('30000000-0000-4000-8000-000000000104', copper_id, tapas_section,
      'Pepper Chicken Sliders', 'Black-pepper chicken, pickled onion and toasted buns.', 449, 'https://images.unsplash.com/photo-1687258891382-d1d87399c711?auto=format&fit=crop&w=360&q=80',
      false, false, true, '{"variants":[{"name":"Regular","price":449,"id":"regular"},{"name":"Sharing Platter","price":749,"id":"sharing-platter"}],"tags":["Shareable"]}', 2),
    ('30000000-0000-4000-8000-000000000105', copper_id, tapas_section,
      'Wood-Fired Mushroom Flatbread', 'Roasted mushrooms, garlic and vegetarian mozzarella on a wood-fired crust.', 429, 'https://images.unsplash.com/photo-1788537894870-3e1bafa1fdf6?auto=format&fit=crop&w=360&q=80',
      true, false, true, '{"variants":[{"name":"Regular","price":429,"id":"regular"},{"name":"Sharing Platter","price":659,"id":"sharing-platter"}],"tags":["Chef''s Special","Shareable"]}', 3),
    ('30000000-0000-4000-8000-000000000106', copper_id, zero_proof_section,
      'Kokum & Lime Fizz', 'Kokum, fresh lime and sparkling water.', 260, 'https://images.unsplash.com/photo-1595977514600-72cbc8376c38?auto=format&fit=crop&w=360&q=80',
      null, true, true, '{"variants":[{"name":"Glass","price":260,"id":"glass"},{"name":"Pitcher","price":720,"id":"pitcher"}],"tags":["Zero-Proof","Happy Hour"]}', 1),
    ('30000000-0000-4000-8000-000000000107', copper_id, zero_proof_section,
      'Jamun & Ginger Cooler', 'Jamun, ginger and soda with a squeeze of lime.', 280, 'https://images.unsplash.com/photo-1595981267035-7b04ca84a82d?auto=format&fit=crop&w=360&q=80',
      null, false, true, '{"variants":[{"name":"Glass","price":280,"id":"glass"},{"name":"Pitcher","price":780,"id":"pitcher"}],"tags":["Zero-Proof"]}', 2),
    ('30000000-0000-4000-8000-000000000108', copper_id, zero_proof_section,
      'Pineapple & Basil Spritz', 'Pineapple, basil and soda with a splash of lemon.', 290, null,
      null, false, false, '{"variants":[{"name":"Glass","price":290,"id":"glass"},{"name":"Pitcher","price":810,"id":"pitcher"}],"tags":["Zero-Proof"]}', 3)
  on conflict do nothing;

  insert into public.gallery_offers (id, business_id, type, title, subtitle, image_url, sort_order)
  values
    ('40000000-0000-4000-8000-000000000041', copper_id, 'offer_banner', 'Happy Hour', 'Weekdays, 5–7 PM IST. Ask about selected craft pours and zero-proof mixes.', null, 1),
    ('40000000-0000-4000-8000-000000000042', copper_id, 'gallery_photo', 'Seats in the lounge', null, 'https://images.unsplash.com/photo-1696062985865-d74848842eae?auto=format&fit=crop&w=800&q=80', 1),
    ('40000000-0000-4000-8000-000000000043', copper_id, 'gallery_photo', 'After-dark bar lighting', null, 'https://images.unsplash.com/photo-1572302920907-288481a7835e?auto=format&fit=crop&w=800&q=80', 2),
    ('40000000-0000-4000-8000-000000000044', copper_id, 'gallery_photo', 'The bar counter', null, 'https://images.unsplash.com/photo-1663984579869-4929f1c80913?auto=format&fit=crop&w=800&q=80', 3)
  on conflict do nothing;
end;
$$;

do $$
declare
  sparkle_id constant uuid := '10000000-0000-4000-8000-000000000013';
  wash_section constant uuid := '20000000-0000-4000-8000-000000000037';
  dry_clean_section constant uuid := '20000000-0000-4000-8000-000000000038';
  press_section constant uuid := '20000000-0000-4000-8000-000000000039';
begin
  insert into public.businesses (
    id, slug, name, category, tagline, bio, address, city, phone, whatsapp_number,
    google_maps_url, cover_image_url, theme_config, timings
  )
  values (
    sparkle_id, 'sparkle-press-laundry', 'Sparkle Press Laundry', 'dry_cleaner',
    'Laundry, dry cleaning and doorstep pickup.',
    'A neighbourhood garment care studio for laundry by weight, dry cleaning and steam pressing in HSR Layout.',
    'Near 27th Main, HSR Layout', 'Bengaluru', '+910000000013', '+910000000013',
    'https://www.google.com/maps/search/?api=1&query=27th+Main%2C+HSR+Layout%2C+Bengaluru',
    'https://images.unsplash.com/photo-1604335398980-ededcadcc37d?auto=format&fit=crop&w=320&q=80',
    '{"template_key":"dry_cleaner"}',
    '{
      "timezone": "Asia/Kolkata",
      "hours": {
        "monday": {"open":"08:30","close":"21:30"},
        "tuesday": {"open":"08:30","close":"21:30"},
        "wednesday": {"open":"08:30","close":"21:30"},
        "thursday": {"open":"08:30","close":"21:30"},
        "friday": {"open":"08:30","close":"21:30"},
        "saturday": {"open":"08:30","close":"21:30"},
        "sunday": {"open":"09:00","close":"20:30"}
      }
    }'
  )
  on conflict do nothing;

  if not exists (
    select 1 from public.businesses where id = sparkle_id and slug = 'sparkle-press-laundry'
  ) then
    return;
  end if;

  insert into public.sections (id, business_id, title, subtitle, sort_order)
  values
    (wash_section, sparkle_id, 'Wash & Fold', 'Laundry rates by weight', 1),
    (dry_clean_section, sparkle_id, 'Dry Clean', 'Rates per garment', 2),
    (press_section, sparkle_id, 'Steam Press', 'Pressing and home linen care', 3)
  on conflict do nothing;

  insert into public.items (
    id, business_id, section_id, name, description, unit_label, price, is_veg, metadata, sort_order
  )
  values
    ('30000000-0000-4000-8000-000000000109', sparkle_id, wash_section,
      'Everyday Wash & Fold', 'Wash, dry and fold for everyday machine-washable clothes.', 'per kg', 89, null, '{"variants":[{"id":"standard","name":"Standard (48h)","price":89},{"id":"express","name":"Express (24h)","price":139}],"tags":["Free Pickup"]}', 1),
    ('30000000-0000-4000-8000-000000000110', sparkle_id, wash_section,
      'Wash & Iron', 'Wash and press for everyday shirts, trousers and cottons.', 'per kg', 119, null, '{"variants":[{"id":"standard","name":"Standard (48h)","price":119},{"id":"express","name":"Express (24h)","price":179}],"tags":["Free Pickup","Steam Finish"]}', 2),
    ('30000000-0000-4000-8000-000000000111', sparkle_id, wash_section,
      'Delicate Wash', 'Gentle care for washable knits and other delicate garments.', 'per kg', 149, null, '{"variants":[{"id":"standard","name":"Standard (48h)","price":149},{"id":"express","name":"Express (24h)","price":219}],"tags":["Delicate Care"]}', 3),
    ('30000000-0000-4000-8000-000000000112', sparkle_id, dry_clean_section,
      'Silk Saree', 'Dry cleaning for silk sarees and delicate borders.', 'per piece', 349, null, '{"variants":[{"id":"standard","name":"Standard (48h)","price":349},{"id":"express","name":"Express (24h)","price":499}],"tags":["Delicate Care","Stain Treatment"]}', 1),
    ('30000000-0000-4000-8000-000000000113', sparkle_id, dry_clean_section,
      'Blazer', 'Dry cleaning and pressing for lined jackets and blazers.', 'per piece', 329, null, '{"variants":[{"id":"standard","name":"Standard (48h)","price":329},{"id":"express","name":"Express (24h)","price":479}],"tags":["Stain Treatment","Steam Finish"]}', 2),
    ('30000000-0000-4000-8000-000000000114', sparkle_id, dry_clean_section,
      'Sherwani', 'Dry cleaning for occasionwear with embroidery or embellishments.', 'per piece', 549, null, '{"variants":[{"id":"standard","name":"Standard (48h)","price":549},{"id":"express","name":"Express (24h)","price":749}],"tags":["Delicate Care"]}', 3),
    ('30000000-0000-4000-8000-000000000115', sparkle_id, press_section,
      'Shirt & Trouser Set', 'Steam pressing for one shirt and one pair of trousers.', 'per pair', 89, null, '{"variants":[{"id":"standard","name":"Standard (48h)","price":89},{"id":"express","name":"Express (24h)","price":129}],"tags":["Steam Finish"]}', 1),
    ('30000000-0000-4000-8000-000000000116', sparkle_id, press_section,
      'Curtain Panel', 'Steam finish for one standard fabric curtain panel.', 'per piece', 179, null, '{"variants":[{"id":"standard","name":"Standard (48h)","price":179},{"id":"express","name":"Express (24h)","price":269}],"tags":["Steam Finish","Home Linen"]}', 2),
    ('30000000-0000-4000-8000-000000000117', sparkle_id, press_section,
      'Double Bedsheet', 'Steam pressing for one double bedsheet.', 'per piece', 99, null, '{"variants":[{"id":"standard","name":"Standard (48h)","price":99},{"id":"express","name":"Express (24h)","price":149}],"tags":["Home Linen","Steam Finish"]}', 3)
  on conflict do nothing;

  insert into public.gallery_offers (id, business_id, type, title, subtitle, image_url, sort_order)
  values
    ('40000000-0000-4000-8000-000000000045', sparkle_id, 'offer_banner', 'First order offer', 'Save ₹75 on your first dry-cleaning order of ₹499 or more.', null, 1),
    ('40000000-0000-4000-8000-000000000046', sparkle_id, 'gallery_photo', 'The laundry facility', null, 'https://images.unsplash.com/photo-1604335398980-ededcadcc37d?auto=format&fit=crop&w=840&q=80', 1),
    ('40000000-0000-4000-8000-000000000047', sparkle_id, 'gallery_photo', 'Folded garments ready to pack', null, 'https://images.unsplash.com/photo-1635274605638-d44babc08a4f?auto=format&fit=crop&w=840&q=80', 2)
  on conflict do nothing;
end;
$$;

do $$
declare
  apex_id constant uuid := '10000000-0000-4000-8000-000000000014';
  foundation_section constant uuid := '20000000-0000-4000-8000-000000000040';
  entrance_section constant uuid := '20000000-0000-4000-8000-000000000041';
  skills_section constant uuid := '20000000-0000-4000-8000-000000000042';
begin
  insert into public.businesses (
    id, slug, name, category, tagline, bio, address, city, phone, whatsapp_number,
    google_maps_url, cover_image_url, theme_config, timings
  )
  values (
    apex_id, 'apex-scholars-academy', 'Apex Scholars Academy', 'education',
    'School foundations, entrance prep and practical skills.',
    'An Ahmedabad coaching academy for Class 9–10 board preparation, JEE and NEET, coding and spoken English.',
    'Near Commerce Six Roads, Navrangpura', 'Ahmedabad', '+910000000014', '+910000000014',
    'https://www.google.com/maps/search/?api=1&query=Commerce+Six+Roads%2C+Navrangpura%2C+Ahmedabad',
    'https://images.unsplash.com/photo-1709290749293-c6152a187b14?auto=format&fit=crop&w=960&q=80',
    '{"template_key":"education"}',
    '{
      "timezone": "Asia/Kolkata",
      "hours": {
        "monday": {"open":"08:00","close":"20:00"},
        "tuesday": {"open":"08:00","close":"20:00"},
        "wednesday": {"open":"08:00","close":"20:00"},
        "thursday": {"open":"08:00","close":"20:00"},
        "friday": {"open":"08:00","close":"20:00"},
        "saturday": {"open":"08:00","close":"20:00"},
        "sunday": {"open":"10:00","close":"16:00"}
      }
    }'
  )
  on conflict do nothing;

  if not exists (
    select 1 from public.businesses where id = apex_id and slug = 'apex-scholars-academy'
  ) then
    return;
  end if;

  insert into public.sections (id, business_id, title, subtitle, sort_order)
  values
    (foundation_section, apex_id, 'Class 9–10 Board Foundation', 'CBSE and ICSE foundations, revision and board practice.', 1),
    (entrance_section, apex_id, 'JEE & NEET Target Batches', 'Exam preparation for Class 11–12 and repeat candidates.', 2),
    (skills_section, apex_id, 'Coding & Spoken English', 'Small-group practice in computing and communication.', 3)
  on conflict do nothing;

  insert into public.items (
    id, business_id, section_id, name, description, price, unit_label, is_veg, is_bestseller, metadata, sort_order
  )
  values
    ('30000000-0000-4000-8000-000000000118', apex_id, foundation_section,
      'Class 9 Maths & Science Foundation', 'Build an algebra and geometry foundation, then cover motion, matter and basic biology through guided problem sets.' || chr(10) || 'Weekly topic tests and an optional doubt-clearing session help students review each unit.',
      18000, '/ year', null, true, '{"variants":[{"id":"morning","name":"Morning Batch (7 AM)","price":18000},{"id":"evening","name":"Evening Batch (5 PM)","price":20000}],"tags":["Free Demo Class","CBSE / ICSE","Small Batch (1:20)"]}', 1),
    ('30000000-0000-4000-8000-000000000119', apex_id, foundation_section,
      'Class 10 Board Intensive', 'Work through board-style questions in maths, science and English. Topic tests lead into timed sample papers and individual feedback on written answers.' || chr(10) || 'Ask the counseling desk about the CBSE or ICSE track.',
      6400, '/ plan', null, true, '{"variants":[{"id":"quarterly","name":"Quarterly Plan","price":6400},{"id":"annual","name":"Annual Plan","price":22400}],"tags":["Free Demo Class","CBSE / ICSE","Printed Notes"]}', 2),
    ('30000000-0000-4000-8000-000000000120', apex_id, foundation_section,
      'Class 10 Board Revision Camp', 'Review high-weightage chapters in six weeks. Sessions include timed board papers, marking-scheme practice and an individual revision plan.',
      7600, '/ course', null, false, '{"variants":[{"id":"weekday","name":"Weekday Batch (6 PM)","price":7600},{"id":"weekend","name":"Weekend Batch (10 AM)","price":8000}],"tags":["CBSE / ICSE","Printed Notes"]}', 3),
    ('30000000-0000-4000-8000-000000000121', apex_id, entrance_section,
      'JEE Main & Advanced Target', 'Study mechanics, physical chemistry and calculus with graded problem sets. Monthly cumulative mock exams cover the JEE Main and Advanced formats.' || chr(10) || 'Doubt sessions help students revisit difficult questions from each mock.',
      58000, '/ year', null, true, '{"variants":[{"id":"morning","name":"Morning Batch (7 AM)","price":58000},{"id":"evening","name":"Evening Batch (5 PM)","price":62000}],"tags":["Free Demo Class","Scholarship Test","Small Batch (1:20)"]}', 1),
    ('30000000-0000-4000-8000-000000000122', apex_id, entrance_section,
      'NEET UG Target', 'Study NCERT biology, physics and chemistry with chapter question banks and mixed-subject tests. Full-length OMR practice includes a follow-up review of skipped and incorrect questions.',
      54000, '/ year', null, true, '{"variants":[{"id":"morning","name":"Morning Batch (8 AM)","price":54000},{"id":"evening","name":"Evening Batch (6 PM)","price":58000}],"tags":["Free Demo Class","Scholarship Test","Printed Notes"]}', 2),
    ('30000000-0000-4000-8000-000000000123', apex_id, entrance_section,
      'PCB Mock Test Series', 'Sit timed physics, chemistry and biology papers and get topic-level feedback. Review common errors in a guided session after each mock.',
      4800, '/ quarter', null, false, '{"variants":[{"id":"saturday","name":"Saturday Batch (10 AM)","price":4800},{"id":"sunday","name":"Sunday Batch (11 AM)","price":5200}],"tags":["Printed Notes","Small Batch (1:20)"]}', 3),
    ('30000000-0000-4000-8000-000000000124', apex_id, skills_section,
      'Python Coding Lab', 'Learn variables, loops and functions through small Python projects. Build a quiz or budget tracker and explain how it works in the final session.',
      9200, '/ course', null, false, '{"variants":[{"id":"weekday","name":"Weekday Batch (5 PM)","price":9200},{"id":"weekend","name":"Weekend Batch (11 AM)","price":9800}],"tags":["Free Demo Class","Small Batch (1:20)"]}', 1),
    ('30000000-0000-4000-8000-000000000125', apex_id, skills_section,
      'Spoken English & Presentation', 'Practise conversation, pronunciation and short presentations in small groups. Peer feedback and a final speaking exercise help students track their progress.',
      6600, '/ course', null, false, '{"variants":[{"id":"morning","name":"Morning Batch (9 AM)","price":6600},{"id":"evening","name":"Evening Batch (6 PM)","price":7200}],"tags":["Free Demo Class","Small Batch (1:20)"]}', 2)
  on conflict do nothing;

  insert into public.gallery_offers (id, business_id, type, title, subtitle, image_url, sort_order)
  values
    ('40000000-0000-4000-8000-000000000048', apex_id, 'offer_banner', '2026–27 Admissions Open', 'Ask the counseling desk about the next scholarship test and available batches.', null, 1),
    ('40000000-0000-4000-8000-000000000049', apex_id, 'gallery_photo', 'Campus architecture', null, 'https://images.unsplash.com/photo-1604032685517-bcde6606ee91?auto=format&fit=crop&w=840&q=80', 1),
    ('40000000-0000-4000-8000-000000000050', apex_id, 'gallery_photo', 'Classroom', null, 'https://images.unsplash.com/photo-1636772523547-5577d04e8dc1?auto=format&fit=crop&w=840&q=80', 2),
    ('40000000-0000-4000-8000-000000000051', apex_id, 'gallery_photo', 'Library and study tables', null, 'https://images.unsplash.com/photo-1767102060241-130cb9260718?auto=format&fit=crop&w=840&q=80', 3)
  on conflict do nothing;
end;
$$;

do $$
declare
  aurelia_id constant uuid := '10000000-0000-4000-8000-000000000015';
  ready_section constant uuid := '20000000-0000-4000-8000-000000000043';
  flagship_section constant uuid := '20000000-0000-4000-8000-000000000044';
  land_section constant uuid := '20000000-0000-4000-8000-000000000045';
begin
  insert into public.businesses (
    id, slug, name, category, tagline, bio, address, city, phone, whatsapp_number,
    google_maps_url, cover_image_url, theme_config, timings
  )
  values (
    aurelia_id, 'aurelia-estates-advisory', 'Aurelia Estates Advisory', 'real_estate',
    'Residences, villa plots and workspaces in Gurugram. Demo portfolio.',
    'A fictional Gurugram advisory portfolio for comparing configurations, reviewing floor plans and arranging private site visits. Photos are illustrative.',
    'Near Golf Course Extension Road, Sector 65', 'Gurugram', '+910000000015', '+910000000015',
    'https://www.google.com/maps/search/?api=1&query=Golf+Course+Extension+Road%2C+Sector+65%2C+Gurugram',
    'https://images.unsplash.com/photo-1787303278832-4b952a3c5183?auto=format&fit=crop&w=1080&q=82',
    '{"template_key":"real_estate"}',
    '{
      "timezone": "Asia/Kolkata",
      "hours": {
        "monday": {"open":"09:30","close":"19:30"},
        "tuesday": {"open":"09:30","close":"19:30"},
        "wednesday": {"open":"09:30","close":"19:30"},
        "thursday": {"open":"09:30","close":"19:30"},
        "friday": {"open":"09:30","close":"19:30"},
        "saturday": {"open":"09:30","close":"19:30"},
        "sunday": {"open":"10:00","close":"18:00"}
      }
    }'
  )
  on conflict do nothing;

  if not exists (
    select 1 from public.businesses where id = aurelia_id and slug = 'aurelia-estates-advisory'
  ) then
    return;
  end if;

  insert into public.sections (id, business_id, title, subtitle, sort_order)
  values
    (ready_section, aurelia_id, 'Ready-to-Move Residences', 'Tour completed homes and compare layouts in person.', 1),
    (flagship_section, aurelia_id, 'Under-Construction Flagships', 'Compare floor plans, payment schedules and indicative possession.', 2),
    (land_section, aurelia_id, 'Commercial & Villa Plots', 'Explore office suites and plots for independent homes.', 3)
  on conflict do nothing;

  insert into public.items (
    id, business_id, section_id, name, description, price, unit_label, image_url, is_veg, is_bestseller, metadata, sort_order
  )
  values
    ('30000000-0000-4000-8000-000000000126', aurelia_id, ready_section,
      'Aster Court Residences', 'Sector 92, New Gurugram. East-facing homes with shaded balconies and landscaped courtyards.',
      6800000, 'onwards', 'https://images.unsplash.com/photo-1794391753288-b16772047c8a?auto=format&fit=crop&w=960&q=82',
      null, true, '{"variants":[{"id":"2bhk","name":"2 BHK · 1,180 sq.ft","price":6800000},{"id":"3bhk","name":"3 BHK · 1,540 sq.ft","price":9200000}],"tags":["Ready to Move","RERA Registered","Zero Brokerage","East Facing"]}', 1),
    ('30000000-0000-4000-8000-000000000127', aurelia_id, ready_section,
      'The Linden Terraces', 'Sector 77, Gurugram. Corner living rooms, deep balconies and walking paths at podium level.',
      11500000, 'onwards', 'https://images.unsplash.com/photo-1775733924031-521cd86c69cc?auto=format&fit=crop&w=960&q=82',
      null, true, '{"variants":[{"id":"3bhk","name":"3 BHK · 1,680 sq.ft","price":11500000},{"id":"3bhk-study","name":"3 BHK + Study · 1,940 sq.ft","price":13900000}],"tags":["Ready to Move","RERA Registered","Clubhouse"]}', 2),
    ('30000000-0000-4000-8000-000000000128', aurelia_id, ready_section,
      'Verandah House', 'Sector 108, Gurugram. Finished interiors with a separate utility balcony and cross-ventilated bedrooms.',
      8800000, 'all-inclusive', 'https://images.unsplash.com/photo-1774199679021-db3b421867c3?auto=format&fit=crop&w=960&q=82',
      null, false, '{"variants":[{"id":"2bhk","name":"2 BHK · 1,320 sq.ft","price":8800000},{"id":"3bhk","name":"3 BHK · 1,760 sq.ft","price":11800000}],"tags":["Ready to Move","Zero Brokerage","Covered Parking"]}', 3),
    ('30000000-0000-4000-8000-000000000129', aurelia_id, flagship_section,
      'Juniper Park Towers', 'Sector 79, Gurugram. Apartments arranged around a central green with a pool and indoor fitness room.',
      14600000, 'onwards', 'https://images.unsplash.com/photo-1780584447961-553d4a066562?auto=format&fit=crop&w=960&q=82',
      null, true, '{"variants":[{"id":"3bhk","name":"3 BHK · 1,760 sq.ft","price":14600000},{"id":"4bhk","name":"4 BHK · 2,320 sq.ft","price":19800000}],"tags":["RERA Registered","Possession Dec 2028","Clubhouse"]}', 1),
    ('30000000-0000-4000-8000-000000000130', aurelia_id, flagship_section,
      'The Copperline', 'Sector 63A, Gurugram. Wide living rooms and recessed balconies near Golf Course Extension Road.',
      18600000, 'onwards', 'https://images.unsplash.com/photo-1791720022521-5aa64439cebf?auto=format&fit=crop&w=960&q=82',
      null, false, '{"variants":[{"id":"3bhk","name":"3 BHK · 1,980 sq.ft","price":18600000},{"id":"4bhk","name":"4 BHK · 2,570 sq.ft","price":25100000}],"tags":["RERA Registered","Possession Jun 2029","East Facing"]}', 2),
    ('30000000-0000-4000-8000-000000000131', aurelia_id, flagship_section,
      'Meadowline Apartments', 'Sector 95, Gurugram. Two- and three-bedroom layouts with a central courtyard and separate utility space.',
      7900000, 'onwards', 'https://images.unsplash.com/photo-1787303278832-4b952a3c5183?auto=format&fit=crop&w=960&q=82',
      null, false, '{"variants":[{"id":"2bhk","name":"2 BHK · 1,225 sq.ft","price":7900000},{"id":"3bhk","name":"3 BHK · 1,585 sq.ft","price":10400000}],"tags":["RERA Registered","Possession Mar 2029","Zero Brokerage"]}', 3),
    ('30000000-0000-4000-8000-000000000132', aurelia_id, land_section,
      'Meridian Office Court', 'Sector 66, Gurugram. Office suites with visitor parking, a shared reception and access from the main road.',
      8600000, 'onwards', 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=960&q=82',
      null, false, '{"variants":[{"id":"suite","name":"Office Suite · 820 sq.ft","price":8600000},{"id":"corner","name":"Corner Office · 1,210 sq.ft","price":12500000}],"tags":["Ready to Move","Covered Parking","Zero Brokerage"]}', 1),
    ('30000000-0000-4000-8000-000000000133', aurelia_id, land_section,
      'Birch Grove Villa Plots', 'Sohna, South Gurugram. Serviced villa plots with planned utility connections and landscaped access roads.',
      7600000, 'onwards', 'https://images.unsplash.com/photo-1762180075273-0527bdc7fa85?auto=format&fit=crop&w=960&q=82',
      null, false, '{"variants":[{"id":"garden","name":"Garden Plot · 150 sq.yd","price":7600000},{"id":"corner","name":"Corner Plot · 200 sq.yd","price":10800000}],"tags":["RERA Registered","East Facing","Gated Entry"]}', 2)
  on conflict do nothing;

  insert into public.gallery_offers (id, business_id, type, title, subtitle, image_url, sort_order)
  values
    ('40000000-0000-4000-8000-000000000052', aurelia_id, 'offer_banner', 'Zero Brokerage on Select Homes', 'Ask the advisor which homes are eligible when you request a cost sheet.', null, 1),
    ('40000000-0000-4000-8000-000000000053', aurelia_id, 'gallery_photo', 'Gurugram residential skyline', null, 'https://images.unsplash.com/photo-1787303278832-4b952a3c5183?auto=format&fit=crop&w=840&q=82', 1),
    ('40000000-0000-4000-8000-000000000054', aurelia_id, 'gallery_photo', 'Living room and garden outlook', null, 'https://images.unsplash.com/photo-1774199679021-db3b421867c3?auto=format&fit=crop&w=840&q=82', 2),
    ('40000000-0000-4000-8000-000000000055', aurelia_id, 'gallery_photo', 'Contemporary villa exterior', null, 'https://images.unsplash.com/photo-1762180075273-0527bdc7fa85?auto=format&fit=crop&w=840&q=82', 3)
  on conflict do nothing;
end;
$$;

commit;
