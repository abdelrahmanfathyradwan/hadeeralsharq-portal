-- Ardon Office · Client Growth & SEO Portal — demo seed dataset
-- Run after schema.sql. Dates are relative to the day you run it, so the
-- 30/90-day dashboards always show recent data.

begin;

truncate table public.daily_metrics, public.top_pages, public.articles, public.monthly_reports,
  public.geo_checks, public.quick_wins, public.social_posts, public.client_requests,
  public.sync_logs, public.workspaces;

-- ------------------------------------------------------------------ workspace
insert into public.workspaces (name, domain, plan, indexed_pages, total_pages, pagespeed_ar, pagespeed_en, gbp_rating, gbp_reviews, gbp_monthly_updates)
values ('أرضون للاستشارات الهندسية والمقاولات العامة', 'ardonoffice.com', 'pro', 48, 100, 98, 100, 4.5, 128, 4);

-- ------------------------------------------------------------------ daily metrics (last 180 days)
insert into public.daily_metrics (date, impressions, clicks, ctr, avg_position, users, sessions, click_whatsapp, click_phone, cta_start_project, click_service_card, generate_lead)
with days as (
  select d::date as day, (current_date - d::date) as days_ago
  from generate_series(current_date - 179, current_date, interval '1 day') as d
),
calc as (
  select
    day,
    179 - days_ago as idx,
    (0.55 + 0.45 * (179 - days_ago) / 179.0) as f,
    case extract(dow from day)::int
      when 0 then 1.02 when 1 then 1.10 when 2 then 1.12
      when 3 then 1.08 when 4 then 1.00 when 5 then 0.72 else 0.82
    end as wd,
    (0.90 + 0.20 * ((abs(hashtext('ardon' || days_ago::text)) % 1000) / 1000.0)) as noise
  from days
),
imp as (
  select c.*,
    greatest(1, round(1050 * f * wd * noise))::int as impressions,
    (0.036 + 0.010 * idx / 179.0) as base_ctr
  from calc c
),
clk as (
  select i.*, greatest(1, round(impressions * base_ctr))::int as clicks
  from imp i
),
ses as (
  select ck.*, greatest(1, round(clicks * 1.14 + 36 * f * wd))::int as sessions
  from clk ck
)
select
  day,
  impressions,
  clicks,
  round(clicks::numeric / greatest(impressions, 1), 4),
  round((17.0 - 4.6 * idx / 179.0 + (noise - 1.0) * 2.4)::numeric, 2),
  greatest(1, round(sessions * 0.78)::int),
  sessions,
  greatest(0, round(sessions * 0.026 * (0.62 + 0.38 * f) * (0.80 + (noise - 0.9) * 2))::int),
  greatest(0, round(sessions * 0.0125 * (0.62 + 0.38 * f) * (0.80 + (noise - 0.9) * 2))::int),
  greatest(0, round(sessions * 0.011 * (0.62 + 0.38 * f) * (0.80 + (noise - 0.9) * 2))::int),
  greatest(0, round(sessions * 0.0125 * (0.62 + 0.38 * f) * (0.80 + (noise - 0.9) * 2))::int),
  greatest(0, round(sessions * 0.009 * (0.62 + 0.38 * f) * (0.80 + (noise - 0.9) * 2))::int)
from ses;

-- ------------------------------------------------------------------ top pages
insert into public.top_pages (url, title_ar, title_en, sessions, clicks, leads) values
('https://www.ardonoffice.com/services/surveying', 'الرفع المساحي المعتمد', 'Accredited Land Surveying', 782, 438, 34),
('https://www.ardonoffice.com/services/roof-insulation', 'عزل الأسطح والعزل المائي', 'Roof Insulation & Waterproofing', 613, 352, 28),
('https://www.ardonoffice.com/projects/villas', 'تصميم وإشراف الفلل والقصور', 'Villa & Palace Design', 541, 287, 22),
('https://www.ardonoffice.com/services/engineering-consulting', 'الاستشارات الهندسية والمقاولات العامة', 'Engineering Consultancy & Contracting', 427, 233, 19),
('https://www.ardonoffice.com/insights/property-unit-subdivision-guide', 'فرز الوحدات العقارية: الدليل الكامل', 'Property Unit Subdivision: Full Guide', 318, 192, 11),
('https://www.ardonoffice.com/services/interior-design', 'التصميم الداخلي', 'Interior Design', 246, 128, 8);

-- ------------------------------------------------------------------ articles
insert into public.articles (title_ar, title_en, url, keyword, lang, type, status, published_at)
select a.title_ar, a.title_en, a.url, a.keyword, a.lang, a.type, 'published',
       least(current_date, date_trunc('quarter', current_date)::date + a.day_offset)
from (values
  ('الرفع المساحي المعتمد في جدة: متى تحتاجه ولماذا؟', 'Accredited Land Surveying in Jeddah: When You Need It and Why', 'https://www.ardonoffice.com/insights/accredited-land-surveying-jeddah', 'مكتب مساحة معتمد في جدة', 'ar', 'aeo_geo', 6),
  ('عزل الأسطح في جدة: دليل شامل لاختيار النظام المناسب', 'Roof Insulation in Jeddah: Choosing the Right System', 'https://www.ardonoffice.com/insights/roof-insulation-jeddah-guide', 'شركة عزل اسطح جدة', 'ar', 'guide', 19),
  ('فرز الوحدات العقارية: الخطوات والمتطلبات النظامية', 'Property Unit Subdivision (Farz): Steps and Requirements', 'https://www.ardonoffice.com/insights/property-unit-subdivision-guide', 'فرز الوحدات العقارية', 'ar', 'guide', 32),
  ('كيف تختار مكتب استشارات هندسية موثوقًا في جدة؟', 'How to Choose a Reliable Engineering Consultancy in Jeddah', 'https://www.ardonoffice.com/insights/choosing-engineering-consultant-jeddah', 'مكتب استشارات هندسية في جدة', 'ar', 'aeo_geo', 46),
  ('الإشراف الهندسي على التنفيذ: لماذا يوفّر أضعاف تكلفته؟', 'Engineering Supervision: Why It Pays for Itself', 'https://www.ardonoffice.com/insights/engineering-supervision-value', 'الإشراف الهندسي على التنفيذ', 'ar', 'aeo_geo', 60),
  ('تصميم الفلل في جدة: من الفكرة إلى الترخيص', 'Villa Design in Jeddah: From Brief to Building Permit', 'https://www.ardonoffice.com/insights/villa-design-jeddah-guide', 'تصميم فلل جدة', 'ar', 'aeo_geo', 73),
  ('Accredited Land Surveying in Jeddah: A Practical Guide', 'Accredited Land Surveying in Jeddah: A Practical Guide', 'https://www.ardonoffice.com/en/insights/accredited-land-surveying-jeddah', 'land surveyor jeddah', 'en', 'guide', 12),
  ('Roof Insulation in Jeddah: Choosing the Right System', 'Roof Insulation in Jeddah: Choosing the Right System', 'https://www.ardonoffice.com/en/insights/roof-insulation-jeddah-guide', 'roof insulation jeddah', 'en', 'aeo_geo', 26),
  ('Property Unit Subdivision (Farz): What Owners Need to Know', 'Property Unit Subdivision (Farz): What Owners Need to Know', 'https://www.ardonoffice.com/en/insights/property-unit-subdivision-guide', 'property subdivision saudi arabia', 'en', 'guide', 40),
  ('Engineering Supervision: Protecting Your Construction Budget', 'Engineering Supervision: Protecting Your Construction Budget', 'https://www.ardonoffice.com/en/insights/engineering-supervision-value', 'engineering supervision jeddah', 'en', 'aeo_geo', 54),
  ('الاستشارات الهندسية للمشاريع التجارية في جدة', 'Engineering Consultancy for Commercial Projects in Jeddah', 'https://www.ardonoffice.com/insights/commercial-engineering-consultancy-jeddah', 'مكتب هندسي جدة', 'ar', 'aeo_geo', -22),
  ('أخطاء شائعة في ترميم المباني القديمة', 'Common Mistakes When Renovating Older Buildings', 'https://www.ardonoffice.com/insights/building-renovation-mistakes', 'ترميم مباني جدة', 'ar', 'guide', -48)
) as a(title_ar, title_en, url, keyword, lang, type, day_offset);

-- ------------------------------------------------------------------ monthly reports
insert into public.monthly_reports (month_label, month_label_en, summary_ar, summary_en, highlights_json, metrics_snapshot_json, next_steps_ar, next_steps_en, created_at)
with q as (
  select date_trunc('quarter', current_date)::date as qstart
)
select r.month_ar, r.month_en, r.summary_ar, r.summary_en, r.highlights::jsonb, r.metrics::jsonb,
       r.next_ar, r.next_en, least(now(), q.qstart + r.created_offset)
from q
cross join lateral (values
  (
    'الشهر الأول · ' || (array['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'])[extract(month from q.qstart)::int] || ' ' || extract(year from q.qstart)::text,
    'Month 1 · ' || to_char(q.qstart, 'FMMonth YYYY'),
    'بدأ الربع الرابع بأساس تقني مستقر: 100 صفحة ثنائية اللغة جاهزة للفهرسة، وسرعة تحميل 98 للنسخة العربية و100 للإنجليزية على الجوال. توسّع ظهور الموقع خارج النطاق التجاري إلى خدمات الرفع المساحي والعزل، وسجّل 92 عميلًا محتملًا خلال الشهر.',
    'The quarter opened on a stable technical footing: 100 bilingual pages ready for indexing and mobile PageSpeed scores of 98 (Arabic) and 100 (English). Search visibility expanded beyond the commercial category into surveying and insulation services, generating 92 leads during the month.',
    '[{"ar":"فهرسة 31 صفحة جديدة من أصل 100 صفحة","en":"31 new pages indexed out of 100"},{"ar":"نشر أول 6 مقالات AEO بالعربية والإنجليزية","en":"Published the first 6 bilingual AEO articles"},{"ar":"تحسّن متوسط الترتيب في جوجل من 17.6 إلى 16.4","en":"Average Google position improved from 17.6 to 16.4"},{"ar":"أول استشهاد بأرضون في Perplexity عند السؤال عن شهادة الرفع المساحي","en":"First Ardon citation in Perplexity for accredited surveying queries"}]',
    '{"impressions":27600,"clicks":1030,"users":1480,"sessions":1960,"leads":92,"avg_position":16.4}',
    'في نوفمبر نركّز على محتوى عزل الأسطح وفرز الوحدات العقارية، وإعادة كتابة عناوين 6 صفحات تقع في المراكز من 11 إلى 20، وتشغيل حملة التحديثات الشهرية على ملف نشاطك التجاري في خرائط جوجل.',
    'In November we focus on roof insulation and property subdivision content, rewriting titles for 6 pages ranked 11 to 20, and activating monthly updates on your Google Business Profile.',
    interval '29 days 15 hours'
  ),
  (
    'الشهر الثاني · ' || (array['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'])[extract(month from q.qstart + interval '1 month')::int] || ' ' || extract(year from q.qstart + interval '1 month')::text,
    'Month 2 · ' || to_char(q.qstart + interval '1 month', 'FMMonth YYYY'),
    'شهر النمو الأسرع حتى الآن: ارتفاع الظهور في جوجل بنسبة 13% والزيارات بنسبة 23% مقارنة بالشهر الأول. اقترب الموقع من الصفحة الأولى في 3 كلمات مفتاحية جديدة، وأصبحت أرضون تُذكر في إجابات الذكاء الاصطناعي في 3 من 6 استعلامات.',
    'The fastest growth month so far: Google impressions up 13% and organic visits up 23% versus the first month. Three new keywords moved to the edge of page one, and Ardon started appearing in AI answers for 3 of 6 tested prompts.',
    '[{"ar":"ارتفاع الظهور 13% والزيارات 23% مقارنة بالشهر الأول","en":"Impressions up 13% and visits up 23% vs. the first month"},{"ar":"3 كلمات مفتاحية دخلت نطاق المراكز من 11 إلى 20","en":"3 keywords entered positions 11 to 20"},{"ar":"إضافة 4 مقالات جديدة ليصبح المجموع 10 في الربع","en":"4 new articles added, bringing the quarter total to 10"},{"ar":"مراجعة تقنية شاملة: صفر أخطاء زحف أو صفحات بطيئة","en":"Full technical review: zero crawl errors or slow pages"}]',
    '{"impressions":31400,"clicks":1290,"users":1790,"sessions":2340,"leads":118,"avg_position":15.3}',
    'في ديسمبر نستهدف تحويل الفرص القريبة إلى الصفحة الأولى، ونختبر تحديث عناوين الصفحات الخدمية لتناسب أسئلة الذكاء الاصطناعي، ونجهّز منشورات نهاية العام لموقعَي إنستغرام وخرائط جوجل.',
    'In December we aim to push near-page-one opportunities over the line, test service-page titles written for AI answers, and prepare year-end posts for Instagram and Google Maps.',
    interval '59 days 15 hours'
  ),
  (
    'الشهر الثالث · ' || (array['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'])[extract(month from q.qstart + interval '2 months')::int] || ' ' || extract(year from q.qstart + interval '2 months')::text,
    'Month 3 · ' || to_char(q.qstart + interval '2 months', 'FMMonth YYYY'),
    'أفضل شهر منذ بداية العمل: 146 عميلًا محتملًا بارتفاع 24% عن الشهر الثاني، وأكثر من 34 ألف ظهور في جوجل. أصبحت أرضون تُذكر في 4 من 6 أسئلة يطرحها العملاء على أدوات الذكاء الاصطناعي، ووصلت كلمتان إلى الصفحة الأولى.',
    'The strongest month to date: 146 leads, up 24% on the previous month, and more than 34,000 Google impressions. Ardon is now cited in 4 of 6 prompts tested across AI answer engines, and two keywords reached page one.',
    '[{"ar":"146 عميلًا محتملًا — أعلى رقم شهري حتى الآن بزيادة 24%","en":"146 leads — the highest monthly figure so far, up 24%"},{"ar":"أرضون مذكورة في 4 من 6 استعلامات ذكاء اصطناعي","en":"Ardon cited in 4 of 6 AI prompts"},{"ar":"كلمتان مفتاحيتان دخلتا الصفحة الأولى","en":"Two keywords reached page one"},{"ar":"اكتمال 10 صفحات من أصل 30 صفحة مستهدفة للربع","en":"10 of the 30 target pages for the quarter completed"}]',
    '{"impressions":34600,"clicks":1520,"users":2110,"sessions":2750,"leads":146,"avg_position":14.4}',
    'في الربع الأول 2027 نوسّع محتوى التصميم الداخلي، ونضيف 3 دراسات حالة جديدة بأسماء عملاء موثوقة، ونعيد فحص المنافسين المحليين بعد تحديث خرائط جوجل.',
    'In Q1 2027 we expand interior design content, add 3 new case studies with verifiable client references, and re-run the local competitor benchmark after the Google Maps refresh.',
    interval '89 days 15 hours'
  )
) as r(month_ar, month_en, summary_ar, summary_en, highlights, metrics, next_ar, next_en, created_offset);

-- ------------------------------------------------------------------ geo checks (AI visibility)
insert into public.geo_checks (prompt, prompt_en, platform, cited, excerpt, excerpt_en, checked_at) values
('أفضل مكتب مساحة معتمد في جدة', 'Best accredited surveying office in Jeddah', 'chatgpt', true,
 'تعد أرضون للاستشارات الهندسية من الخيارات البارزة في جدة للرفع المساحي المعتمد، إذ تجمع بين فريق مساحين معتمدين وخبرة في المقاولات العامة.',
 'Ardon Engineering Consultancy stands out in Jeddah for accredited land surveying, combining licensed surveyors with in-house contracting experience.',
 now() - interval '2 days'),
('مكتب استشارات هندسية ومقاولات في جدة', 'Engineering consultancy and contracting office in Jeddah', 'gemini', true,
 'من بين المكاتب التي ظهرت: أرضون للاستشارات الهندسية والمقاولات العامة، وتُذكر بخدمات التصميم والإشراف والتنفيذ تحت سقف واحد.',
 'Among the offices listed: Ardon Engineering Consultancy and General Contracting, noted for design, supervision, and execution under one roof.',
 now() - interval '3 days'),
('شركة عزل أسطح في جدة', 'Roof insulation company in Jeddah', 'chatgpt', false,
 'ترشّح الإجابة عدة شركات متخصصة في العزل، ولم تتضمن أرضون ضمن القائمة المباشرة رغم ظهور صفحة الخدمة في نتائج الويب.',
 'The answer recommended several specialist insulation firms. Ardon was not in the direct list even though its service page ranks in web results.',
 now() - interval '2 days'),
('من يصدر شهادة الرفع المساحي المعتمدة في جدة؟', 'Who issues an accredited land survey certificate in Jeddah?', 'perplexity', true,
 'تشير المصادر إلى مكاتب المساحة المعتمدة من الهيئة السعودية للمهندسين، وتُذكر أرضون ضمن الجهات التي تقدم الخدمة في جدة.',
 'Sources point to survey offices accredited by the Saudi Council of Engineers, and Ardon is listed among the providers serving Jeddah.',
 now() - interval '1 day'),
('أفضل مكتب فرز وحدات عقارية في جدة', 'Best property unit subdivision office in Jeddah', 'ai_overview', true,
 'يعرض ملخص الذكاء الاصطناعي أرضون ضمن الخيارات، مع رابط الدليل الكامل لفرز الوحدات المنشور هذا الربع.',
 'The AI overview lists Ardon among the options, linking to the full unit subdivision guide published this quarter.',
 now() - interval '4 days'),
('مكتب تصميم وإشراف على الفلل في جدة', 'Villa design and supervision office in Jeddah', 'gemini', false,
 'أدرجت الإجابة عدة مكاتب تصميم ولم يظهر اسم أرضون؛ تحتاج صفحة الفلل إلى تعزيز الأدلة المنشورة والمراجعات.',
 'The answer listed several design offices without mentioning Ardon. The villa page needs stronger published proof and reviews.',
 now() - interval '2 days');

-- ------------------------------------------------------------------ quick wins (positions 11-20 + one promoted)
insert into public.quick_wins (keyword, target_url, position, impressions, status) values
('مكتب مساحة معتمد جدة', 'https://www.ardonoffice.com/services/surveying', 11.8, 2140, 'optimized'),
('عزل اسطح جدة', 'https://www.ardonoffice.com/services/roof-insulation', 12.4, 1880, 'in_progress'),
('فرز وحدات عقارية جدة', 'https://www.ardonoffice.com/insights/property-unit-subdivision-guide', 13.9, 1320, 'optimized'),
('مكتب هندسي جدة', 'https://www.ardonoffice.com/', 15.2, 2760, 'in_progress'),
('تصميم فيلا جدة', 'https://www.ardonoffice.com/projects/villas', 16.7, 980, 'in_progress'),
('إشراف هندسي على التنفيذ', 'https://www.ardonoffice.com/insights/engineering-supervision-value', 9.6, 1180, 'page_one');

-- ------------------------------------------------------------------ social posts
insert into public.social_posts (platform, copy_text, copy_text_en, article_url, article_title, is_published, month_label, created_at)
select p.platform, p.copy_text, p.copy_text_en, p.article_url, p.article_title, p.is_published,
       (array['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'])[extract(month from current_date)::int] || ' ' || extract(year from current_date)::text,
       now() - (p.days_old || ' days')::interval
from (values
  ('google_maps',
   'هل تفكر في فرز وحدات عقارك؟ فرز الوحدات يفتح لك خيارات بيع وتأجير أوسع، لكنه يبدأ بمتطلبات هندسية نظامية واضحة: رفع مساحي معتمد، توزيع مداخل وخدمات، ومطابقة للمخططات. شرحنا الخطوات في دليلنا الكامل، وفريق أرضون جاهز لدراسة عقارك.',
   'Considering subdividing your property? Unit subdivision unlocks stronger sale and rental options, but it starts with clear engineering requirements: an accredited survey, access and services layout, and code-compliant drawings.',
   'https://www.ardonoffice.com/insights/property-unit-subdivision-guide', 'فرز الوحدات العقارية: الخطوات والمتطلبات النظامية', false, 2),
  ('instagram',
   'سطح بيتك في جدة يستحق أكثر من طبقة عزل تجميلية.

في دليلنا الجديد نشرح بالتفصيل: متى تحتاج العزل المائي؟ وما الفرق بين العزل الحراري والتظليل؟ وكيف تقيس جدوى الاستثمار قبل أن تبدأ؟

اقرأ الدليل كاملًا عبر الرابط في البايو.

#أرضون #عزل_أسطح #جدة #مقاولات_عامة',
   'Your roof in Jeddah deserves more than a cosmetic layer of insulation. Our new guide covers when you actually need waterproofing, how thermal insulation differs from reflective coating, and how to measure the payback before you spend. Full guide — link in bio.',
   'https://www.ardonoffice.com/insights/roof-insulation-jeddah-guide', 'عزل الأسطح في جدة: دليل شامل لاختيار النظام المناسب', false, 3),
  ('tiktok',
   'الرفع المساحي المعتمد مو مجرد ورقة تحتاجها البلدية

في 40 ثانية نشوف: وش الفرق بين مكتب مساحة معتمد ومكتب تقليدي؟ ومتى تصير شهادة الرفع شرطًا قبل أي بناء أو تقسيم؟

التفاصيل في مقالنا الجديد، والرابط في البايو.

#أرضون #رفع_مساحي #جدة #عقار',
   'Accredited land surveying is not just another stamp for the municipality. In 40 seconds: what separates a licensed survey office from a traditional one, and when a survey certificate becomes mandatory before you build or subdivide.',
   'https://www.ardonoffice.com/insights/accredited-land-surveying-jeddah', 'الرفع المساحي المعتمد في جدة: متى تحتاجه ولماذا؟', true, 8),
  ('instagram',
   'كيف تختار مكتب استشارات هندسية في جدة؟

أغلب الملاك يسأل عن السعر أولًا، والصح أن يسأل عن: الترخيص، فريق العمل، وضوح العقد، وسجل مشاريع مشابهة.

كتبنا المعايير كاملة في مقال جديد بالعربية والإنجليزية.

#أرضون #استشارات_هندسية #جدة',
   'How should an owner pick an engineering consultancy in Jeddah? Price is rarely the first question to ask. Licensing, team credentials, contract clarity, and a track record on comparable projects matter more. Full criteria in our latest article.',
   'https://www.ardonoffice.com/insights/choosing-engineering-consultant-jeddah', 'كيف تختار مكتب استشارات هندسية موثوقًا في جدة؟', true, 11),
  ('google_maps',
   'تصميم فيلا جديدة في جدة؟ نبدأ معك من فكرة العميل واحتياجات الأسرة، ثم نضبط المساحات مع الأنظمة، ونرافقك حتى رخصة البناء. استعرضنا في مقالنا خطوات المشروع كاملة من أول جلسة حتى الترخيص.',
   'Planning a new villa in Jeddah? We start from your brief and family needs, align the layout with the building code, and stay with you until the permit is issued. Our article walks through every step.',
   'https://www.ardonoffice.com/insights/villa-design-jeddah-guide', 'تصميم الفلل في جدة: من الفكرة إلى الترخيص', false, 4),
  ('linkedin',
   'الإشراف الهندسي على التنفيذ يوفر على مالك المشروع أضعاف تكلفته: ضبط المخططات، فحص المواد قبل التركيب، ومراقبة مراحل الصب. في مقالنا الأخير شاركنا 5 حالات حقيقية من مشاريع جدة.',
   'Engineering supervision protects your budget by controlling drawings, checking materials before installation, and monitoring every concrete pour. Five real cases from Jeddah projects in our latest article.',
   'https://www.ardonoffice.com/insights/engineering-supervision-value', 'الإشراف الهندسي على التنفيذ: لماذا يوفّر أضعاف تكلفته؟', false, 6)
) as p(platform, copy_text, copy_text_en, article_url, article_title, is_published, days_old);

-- ------------------------------------------------------------------ client requests (sample)
insert into public.client_requests (title, request_type, category, scope, notes, image_urls, status, created_at) values
('إضافة مشروع فيلا الياقوت — أبحر الشمالية', 'new_project', 'villas', 'design_build',
 'فيلا بمساحة 620 م² على شارعين، تصميم عصري بواجهات رخامية وحوش داخلي. نرجو إضافة المشروع لصفحة الأعمال مع 4 صور جاهزة عندكم، وربطه بخدمة تصميم الفلل.',
 '[]', 'in_progress', now() - interval '9 days'),
('تحديث صور مجمع النخيل التجاري', 'update_info', 'commercial', 'design',
 'استبدال الصور الحالية بصور التصوير المعماري النهائية، وتحديث الوصف ليشمل مساحة التأجير 4,200 م² وعدد الوحدات 18.',
 '[]', 'published', now() - interval '21 days'),
('تدقيق بيانات الاعتماد في صفحة «من نحن»', 'note', null, null,
 'نرجو التأكد من ذكر عضوية الهيئة السعودية للمهندسين ورقم ترخيص المقاولات بشكل واضح أعلى الصفحة.',
 '[]', 'new', now() - interval '1 day');

-- ------------------------------------------------------------------ sync logs
insert into public.sync_logs (status, message, synced_at) values
('success', 'تمت مزامنة بيانات Search Console و Google Analytics بنجاح: 180 يومًا من المقاييس، 6 صفحات رئيسية، و5 فرص سريعة.', current_date - 1 + interval '3 hours'),
('success', 'تمت مزامنة بيانات Search Console و Google Analytics بنجاح: 180 يومًا من المقاييس، 6 صفحات رئيسية، و5 فرص سريعة.', current_date + interval '3 hours');

commit;
