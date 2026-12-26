-- ============================================================================
-- سوق البرمبل — بيانات عرض تجريبية للكتالوج فقط (بدون أي طلبات أو مبيعات وهمية)
-- Run AFTER schema.sql in Supabase SQL Editor (optional — for initial catalog display)
-- ============================================================================

insert into public.categories (slug, name_ar, description_ar, image_url, icon_name, subcategories, sort_order) values
  ('fashion', 'الملابس والأحذية', 'ملابس رجالي وحريمي وأطفال وأحذية عصرية من محلات البرمبل', '/images/cat-fashion.jpg', 'shirt', '["ملابس رجالي","ملابس حريمي","ملابس أطفال","أحذية رياضية","شنط وإكسسوارات"]'::jsonb, 1),
  ('restaurants', 'المطاعم والوجبات', 'مشويات، شاورما، بيتزا، برجر ووجبات ساخنة تصلك طازجة', '/images/cat-restaurants.jpg', 'utensils', '["مشويات وكفتة","شاورما وسوري","بيتزا وفطائر","برجر وسندوتشات","أسماك ومأكولات بحرية"]'::jsonb, 2),
  ('produce', 'الخضار والفاكهة', 'خضار وفاكهة طازجة من مزارع البرمبل وأطفيح يومياً', '/images/cat-produce.jpg', 'carrot', '["خضروات طازجة","فواكه موسمية","ورقيات وأعشاب","تمور ومكسرات"]'::jsonb, 3),
  ('grocery', 'السوبر ماركت والبقالة', 'أرز، زيت، مكرونة، ألبان، مشروبات وكل احتياجات البيت', '/images/cat-grocery.jpg', 'shopping-basket', '["زيوت وسمن","أرز ومكرونة","ألبان وأجبان","شاي وقهوة","عسل ومربى","منظفات"]'::jsonb, 4),
  ('meat', 'اللحوم والدواجن', 'لحوم بلدي طازجة ودواجن وأسماك مذبوحة يومياً', '/images/cat-meat.jpg', 'beef', '["لحوم بلدي","دواجن طازجة","بانيه وفيليه","أسماك"]'::jsonb, 5),
  ('pharmacy', 'الصيدليات', 'مستلزمات طبية، فيتامينات، عناية بالبشرة والشعر ومستحضرات الأطفال', '/images/cat-pharmacy.jpg', 'pill', '["فيتامينات ومكملات","عناية بالبشرة","عناية بالأطفال","مستلزمات إسعافات"]'::jsonb, 6),
  ('electronics', 'الأجهزة الكهربائية', 'أجهزة المطبخ والمنزل والإكسسوارات الكهربائية بضمان', '/images/cat-electronics.jpg', 'zap', '["أجهزة مطبخ","خلاطات وعصارات","مكاوي وغلايات","سماعات وإكسسوارات"]'::jsonb, 7),
  ('homeware', 'الأدوات المنزلية', 'أطقم أواني، سيراميك، أدوات مائدة وتنظيم المنزل', '/images/cat-homeware.jpg', 'home', '["أطقم حلل","أطباق وسيراميك","أدوات تقديم","تنظيم المطبخ"]'::jsonb, 8),
  ('bakery', 'الحلويات والمخبوزات', 'خبز طازج، كرواسون، معجنات، تورت وحلويات شرقية', '/images/cat-bakery.jpg', 'croissant', '["خبز ومعجنات","حلويات شرقية","تورت وكيك","فطائر وباتيه"]'::jsonb, 9),
  ('offers', 'العروض والخصومات', 'أقوى تخفيضات وخصومات اليوم من تجار سوق البرمبل', '/images/cat-offers.jpg', 'badge-percent', '["عروض اليوم","توفير عائلي","خصومات المطاعم","تخفيضات الملابس"]'::jsonb, 10)
on conflict (slug) do update set
  name_ar = excluded.name_ar,
  description_ar = excluded.description_ar,
  image_url = excluded.image_url,
  subcategories = excluded.subcategories,
  sort_order = excluded.sort_order;

insert into public.banners (title, subtitle, badge_text, cta_text, cta_link, image_url, theme, sort_order) values
  ('كل احتياجات بيتك من سوق البرمبل لباب بيتك', 'تصفح أفضل محلات ومطاعم قرية البرمبل بمركز أطفيح — أسعار محلية حقيقية وتوصيل سريع في نفس اليوم', 'افتتاح السوق الإلكتروني', 'تصفح العروض الآن', '/categories/offers', '/images/hero-main.jpg', 'emerald', 1),
  ('وجبات سخنة ومشويات طازجة خلال 30 دقيقة', 'اطلب من أقرب مطاعم البرمبل — مشويات، شاورما، بيتزا وبرجر مع توصيل سريع حتى المنزل', 'خصومات حتى 20%', 'اطلب وجبتك الآن', '/categories/restaurants', '/images/hero-food.jpg', 'dark', 2),
  ('أحدث تشكيلة ملابس وأجهزة منزلية بأسعار الجملة', 'تسوّق ملابس رجالي وحريمي وأحذية وأجهزة مطبخ مضمونة من تجار قريتك الموثوقين', 'تخفيضات الموسم', 'اكتشف المنتجات', '/categories/fashion', '/images/hero-fashion.jpg', 'orange', 3);

insert into public.coupons (code, title, discount_type, discount_value, min_order, is_active) values
  ('BERMBEL10', 'خصم ترحيبي 10% على أول طلب (عرض تجريبي)', 'percent', 10, 150, true),
  ('SAVE25', 'خصم 25 جنيه للطلبات فوق 300 جنيه (عرض تجريبي)', 'fixed', 25, 300, true)
on conflict (code) do nothing;

-- Note: Stores & sample display products are also included in lib/demo-catalog.js
-- with explicit `is_demo` display labeling. Merchants register their own real stores
-- from /merchant and Admin approves them from /admin.
