begin;

ALTER TABLE public.businesses DROP CONSTRAINT IF EXISTS businesses_category_check;

ALTER TABLE public.businesses
  ADD CONSTRAINT businesses_category_check CHECK (
    category IN (
      'cafe', 'salon', 'sweet_shop', 'cosmetics', 'gym',
      'clothing', 'grocery', 'hotel', 'clinic', 'electronics', 'chemist', 'bar'
    )
  );

commit;
