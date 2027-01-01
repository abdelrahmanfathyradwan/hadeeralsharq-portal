import { addDays, formatMonthYear, startOfQuarter, toISODate } from './format'
import type {
  Article,
  ClientRequest,
  DailyMetric,
  DemoSeed,
  GeoCheck,
  LeadItem,
  MonthlyReport,
  QuickWin,
  SocialPost,
  SyncLog,
  TopPage,
  Workspace,
} from './types'

const WEEKDAY_FACTOR = [1.02, 1.1, 1.12, 1.08, 1.0, 0.72, 0.82]

function pseudoRandom(seed: number): number {
  const value = Math.sin((seed + 1) * 12.9898) * 43758.5453
  return value - Math.floor(value)
}

function round(value: number) {
  return Math.round(value)
}

export function generateDailyMetrics(today: Date): DailyMetric[] {
  const rows: DailyMetric[] = []
  for (let idx = 0; idx < 180; idx += 1) {
    const date = addDays(today, idx - 179)
    const progress = idx / 179
    const growth = 0.55 + 0.45 * progress
    const weekday = WEEKDAY_FACTOR[date.getDay()]
    const noise = 0.9 + 0.2 * pseudoRandom(idx)

    const impressions = Math.max(1, round(1050 * growth * weekday * noise))
    const baseCtr = 0.036 + 0.01 * progress
    const clicks = Math.max(1, round(impressions * baseCtr))
    const sessions = Math.max(1, round(clicks * 1.14 + 36 * growth * weekday))
    const users = Math.max(1, round(sessions * 0.78))
    const leadFactor = (0.62 + 0.38 * growth) * (0.8 + (noise - 0.9) * 2)

    rows.push({
      date: toISODate(date),
      impressions,
      clicks,
      ctr: Math.round((clicks / impressions) * 10000) / 10000,
      avg_position: Math.round((17 - 4.6 * progress + (noise - 1) * 2.4) * 100) / 100,
      users,
      sessions,
      click_whatsapp: Math.max(0, round(sessions * 0.026 * leadFactor)),
      click_phone: Math.max(0, round(sessions * 0.0125 * leadFactor)),
      cta_start_project: Math.max(0, round(sessions * 0.011 * leadFactor)),
      click_service_card: Math.max(0, round(sessions * 0.012 * leadFactor)),
      generate_lead: Math.max(0, round(sessions * 0.009 * leadFactor)),
    })
  }
  return rows
}

const BASE = 'https://www.ardonoffice.com'

function buildArticles(today: Date): Article[] {
  const quarterStart = startOfQuarter(today)
  const raw: Array<Omit<Article, 'id' | 'status' | 'published_at'> & { offset: number }> = [
    {
      title_ar: 'الرفع المساحي المعتمد في جدة: متى تحتاجه ولماذا؟',
      title_en: 'Accredited Land Surveying in Jeddah: When You Need It and Why',
      url: `${BASE}/insights/accredited-land-surveying-jeddah`,
      keyword: 'مكتب مساحة معتمد في جدة',
      lang: 'ar',
      type: 'aeo_geo',
      offset: 6,
    },
    {
      title_ar: 'عزل الأسطح في جدة: دليل شامل لاختيار النظام المناسب',
      title_en: 'Roof Insulation in Jeddah: Choosing the Right System',
      url: `${BASE}/insights/roof-insulation-jeddah-guide`,
      keyword: 'شركة عزل اسطح جدة',
      lang: 'ar',
      type: 'guide',
      offset: 19,
    },
    {
      title_ar: 'فرز الوحدات العقارية: الخطوات والمتطلبات النظامية',
      title_en: 'Property Unit Subdivision (Farz): Steps and Requirements',
      url: `${BASE}/insights/property-unit-subdivision-guide`,
      keyword: 'فرز الوحدات العقارية',
      lang: 'ar',
      type: 'guide',
      offset: 32,
    },
    {
      title_ar: 'كيف تختار مكتب استشارات هندسية موثوقًا في جدة؟',
      title_en: 'How to Choose a Reliable Engineering Consultancy in Jeddah',
      url: `${BASE}/insights/choosing-engineering-consultant-jeddah`,
      keyword: 'مكتب استشارات هندسية في جدة',
      lang: 'ar',
      type: 'aeo_geo',
      offset: 46,
    },
    {
      title_ar: 'الإشراف الهندسي على التنفيذ: لماذا يوفّر أضعاف تكلفته؟',
      title_en: 'Engineering Supervision: Why It Pays for Itself',
      url: `${BASE}/insights/engineering-supervision-value`,
      keyword: 'الإشراف الهندسي على التنفيذ',
      lang: 'ar',
      type: 'aeo_geo',
      offset: 60,
    },
    {
      title_ar: 'تصميم الفلل في جدة: من الفكرة إلى الترخيص',
      title_en: 'Villa Design in Jeddah: From Brief to Building Permit',
      url: `${BASE}/insights/villa-design-jeddah-guide`,
      keyword: 'تصميم فلل جدة',
      lang: 'ar',
      type: 'aeo_geo',
      offset: 73,
    },
    {
      title_ar: 'Accredited Land Surveying in Jeddah: A Practical Guide',
      title_en: 'Accredited Land Surveying in Jeddah: A Practical Guide',
      url: `${BASE}/en/insights/accredited-land-surveying-jeddah`,
      keyword: 'land surveyor jeddah',
      lang: 'en',
      type: 'guide',
      offset: 12,
    },
    {
      title_ar: 'Roof Insulation in Jeddah: Choosing the Right System',
      title_en: 'Roof Insulation in Jeddah: Choosing the Right System',
      url: `${BASE}/en/insights/roof-insulation-jeddah-guide`,
      keyword: 'roof insulation jeddah',
      lang: 'en',
      type: 'aeo_geo',
      offset: 26,
    },
    {
      title_ar: 'Property Unit Subdivision (Farz): What Owners Need to Know',
      title_en: 'Property Unit Subdivision (Farz): What Owners Need to Know',
      url: `${BASE}/en/insights/property-unit-subdivision-guide`,
      keyword: 'property subdivision saudi arabia',
      lang: 'en',
      type: 'guide',
      offset: 40,
    },
    {
      title_ar: 'Engineering Supervision: Protecting Your Construction Budget',
      title_en: 'Engineering Supervision: Protecting Your Construction Budget',
      url: `${BASE}/en/insights/engineering-supervision-value`,
      keyword: 'engineering supervision jeddah',
      lang: 'en',
      type: 'aeo_geo',
      offset: 54,
    },
    {
      title_ar: 'الاستشارات الهندسية للمشاريع التجارية في جدة',
      title_en: 'Engineering Consultancy for Commercial Projects in Jeddah',
      url: `${BASE}/insights/commercial-engineering-consultancy-jeddah`,
      keyword: 'مكتب هندسي جدة',
      lang: 'ar',
      type: 'aeo_geo',
      offset: -22,
    },
    {
      title_ar: 'أخطاء شائعة في ترميم المباني القديمة',
      title_en: 'Common Mistakes When Renovating Older Buildings',
      url: `${BASE}/insights/building-renovation-mistakes`,
      keyword: 'ترميم مباني جدة',
      lang: 'ar',
      type: 'guide',
      offset: -48,
    },
  ]

  return raw.map(({ offset, ...article }, index) => {
    const date = addDays(quarterStart, offset)
    return {
      ...article,
      id: `article-${index + 1}`,
      status: 'published' as const,
      published_at: toISODate(date > today ? today : date),
    }
  })
}

function buildReports(today: Date): MonthlyReport[] {
  const quarterStart = startOfQuarter(today)
  const monthAt = (offset: number) => {
    const date = new Date(quarterStart.getFullYear(), quarterStart.getMonth() + offset, 1)
    return { ar: formatMonthYear(date, 'ar'), en: formatMonthYear(date, 'en') }
  }
  const createdAt = (days: number) => {
    const target = addDays(quarterStart, days)
    const safe = target > today ? today : target
    return new Date(safe.getFullYear(), safe.getMonth(), safe.getDate(), 15, 0, 0).toISOString()
  }
  const m = [monthAt(0), monthAt(1), monthAt(2)]

  return [
    {
      id: 'report-1',
      month_label: `الشهر الأول · ${m[0].ar}`,
      month_label_en: `Month 1 · ${m[0].en}`,
      summary_ar:
        'بدأ الربع بأساس تقني مستقر: 100 صفحة ثنائية اللغة جاهزة للفهرسة، وسرعة تحميل 98 للنسخة العربية و100 للإنجليزية على الجوال. توسّع ظهور الموقع خارج النطاق التجاري إلى خدمات الرفع المساحي والعزل، وسجّل 92 عميلًا محتملًا خلال الشهر.',
      summary_en:
        'The quarter opened on a stable technical footing: 100 bilingual pages ready for indexing and mobile PageSpeed scores of 98 (Arabic) and 100 (English). Search visibility expanded beyond the commercial category into surveying and insulation services, generating 92 leads during the month.',
      highlights: [
        { ar: 'فهرسة 31 صفحة جديدة من أصل 100 صفحة', en: '31 new pages indexed out of 100' },
        { ar: 'نشر أول 6 مقالات AEO بالعربية والإنجليزية', en: 'Published the first 6 bilingual AEO articles' },
        { ar: 'تحسّن متوسط الترتيب في جوجل من 17.6 إلى 16.4', en: 'Average Google position improved from 17.6 to 16.4' },
        {
          ar: 'أول استشهاد بأرضون في Perplexity عند السؤال عن شهادة الرفع المساحي',
          en: 'First Ardon citation in Perplexity for accredited surveying queries',
        },
      ],
      metrics: { impressions: 27600, clicks: 1030, users: 1480, sessions: 1960, leads: 92, avg_position: 16.4 },
      next_steps_ar:
        'في الشهر الثاني نركّز على محتوى عزل الأسطح وفرز الوحدات العقارية، ونعيد كتابة عناوين 6 صفحات تقع في المراكز من 11 إلى 20، ونشغّل حملة التحديثات الشهرية على ملف نشاطك التجاري في خرائط جوجل.',
      next_steps_en:
        'Next month we focus on roof insulation and property subdivision content, rewrite titles for 6 pages ranked 11 to 20, and activate monthly updates on your Google Business Profile.',
      created_at: createdAt(29),
    },
    {
      id: 'report-2',
      month_label: `الشهر الثاني · ${m[1].ar}`,
      month_label_en: `Month 2 · ${m[1].en}`,
      summary_ar:
        'شهر النمو الأسرع حتى الآن: ارتفاع الظهور في جوجل بنسبة 13% والزيارات بنسبة 23% مقارنة بالشهر الأول. اقترب الموقع من الصفحة الأولى في 3 كلمات مفتاحية جديدة، وأصبحت أرضون تُذكر في إجابات الذكاء الاصطناعي في 3 من 6 استعلامات.',
      summary_en:
        'The fastest growth month so far: Google impressions up 13% and organic visits up 23% versus the first month. Three new keywords moved to the edge of page one, and Ardon started appearing in AI answers for 3 of 6 tested prompts.',
      highlights: [
        { ar: 'ارتفاع الظهور 13% والزيارات 23% مقارنة بالشهر الأول', en: 'Impressions up 13% and visits up 23% vs. the first month' },
        { ar: '3 كلمات مفتاحية دخلت نطاق المراكز من 11 إلى 20', en: '3 keywords entered positions 11 to 20' },
        { ar: 'إضافة 4 مقالات جديدة ليصبح المجموع 10 في الربع', en: '4 new articles added, bringing the quarter total to 10' },
        { ar: 'مراجعة تقنية شاملة: صفر أخطاء زحف أو صفحات بطيئة', en: 'Full technical review: zero crawl errors or slow pages' },
      ],
      metrics: { impressions: 31400, clicks: 1290, users: 1790, sessions: 2340, leads: 118, avg_position: 15.3 },
      next_steps_ar:
        'في الشهر الثالث نستهدف تحويل الفرص القريبة إلى الصفحة الأولى، ونختبر تحديث عناوين الصفحات الخدمية لتناسب أسئلة الذكاء الاصطناعي، ونجهّز منشورات نهاية العام لموقعَي إنستغرام وخرائط جوجل.',
      next_steps_en:
        'Next month we aim to push near-page-one opportunities over the line, test service-page titles written for AI answers, and prepare year-end posts for Instagram and Google Maps.',
      created_at: createdAt(59),
    },
    {
      id: 'report-3',
      month_label: `الشهر الثالث · ${m[2].ar}`,
      month_label_en: `Month 3 · ${m[2].en}`,
      summary_ar:
        'أفضل شهر منذ بداية العمل: 146 عميلًا محتملًا بارتفاع 24% عن الشهر الثاني، وأكثر من 34 ألف ظهور في جوجل. أصبحت أرضون تُذكر في 4 من 6 أسئلة يطرحها العملاء على أدوات الذكاء الاصطناعي، ووصلت كلمتان إلى الصفحة الأولى.',
      summary_en:
        'The strongest month to date: 146 leads, up 24% on the previous month, and more than 34,000 Google impressions. Ardon is now cited in 4 of 6 prompts tested across AI answer engines, and two keywords reached page one.',
      highlights: [
        { ar: '146 عميلًا محتملًا — أعلى رقم شهري حتى الآن بزيادة 24%', en: '146 leads — the highest monthly figure so far, up 24%' },
        { ar: 'أرضون مذكورة في 4 من 6 استعلامات ذكاء اصطناعي', en: 'Ardon cited in 4 of 6 AI prompts' },
        { ar: 'كلمتان مفتاحيتان دخلتا الصفحة الأولى', en: 'Two keywords reached page one' },
        { ar: 'اكتمال 10 صفحات من أصل 30 صفحة مستهدفة للربع', en: '10 of the 30 target pages for the quarter completed' },
      ],
      metrics: { impressions: 34600, clicks: 1520, users: 2110, sessions: 2750, leads: 146, avg_position: 14.4 },
      next_steps_ar:
        'في الربع القادم نوسّع محتوى التصميم الداخلي، ونضيف 3 دراسات حالة جديدة بأسماء عملاء موثوقة، ونعيد فحص المنافسين المحليين بعد تحديث خرائط جوجل.',
      next_steps_en:
        'Next quarter we expand interior design content, add 3 new case studies with verifiable client references, and re-run the local competitor benchmark after the Google Maps refresh.',
      created_at: createdAt(88),
    },
  ]
}

function buildGeoChecks(today: Date): GeoCheck[] {
  const at = (daysAgo: number) => {
    const date = addDays(today, -daysAgo)
    return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 10, 30, 0).toISOString()
  }
  return [
    {
      id: 'geo-1',
      prompt: 'أفضل مكتب مساحة معتمد في جدة',
      prompt_en: 'Best accredited surveying office in Jeddah',
      platform: 'chatgpt',
      cited: true,
      excerpt:
        'تعد أرضون للاستشارات الهندسية من الخيارات البارزة في جدة للرفع المساحي المعتمد، إذ تجمع بين فريق مساحين معتمدين وخبرة في المقاولات العامة.',
      excerpt_en:
        'Ardon Engineering Consultancy stands out in Jeddah for accredited land surveying, combining licensed surveyors with in-house contracting experience.',
      checked_at: at(2),
    },
    {
      id: 'geo-2',
      prompt: 'مكتب استشارات هندسية ومقاولات في جدة',
      prompt_en: 'Engineering consultancy and contracting office in Jeddah',
      platform: 'gemini',
      cited: true,
      excerpt:
        'من بين المكاتب التي ظهرت: أرضون للاستشارات الهندسية والمقاولات العامة، وتُذكر بخدمات التصميم والإشراف والتنفيذ تحت سقف واحد.',
      excerpt_en:
        'Among the offices listed: Ardon Engineering Consultancy and General Contracting, noted for design, supervision, and execution under one roof.',
      checked_at: at(3),
    },
    {
      id: 'geo-3',
      prompt: 'شركة عزل أسطح في جدة',
      prompt_en: 'Roof insulation company in Jeddah',
      platform: 'chatgpt',
      cited: false,
      excerpt:
        'ترشّح الإجابة عدة شركات متخصصة في العزل، ولم تتضمن أرضون ضمن القائمة المباشرة رغم ظهور صفحة الخدمة في نتائج الويب.',
      excerpt_en:
        'The answer recommended several specialist insulation firms. Ardon was not in the direct list even though its service page ranks in web results.',
      checked_at: at(2),
    },
    {
      id: 'geo-4',
      prompt: 'من يصدر شهادة الرفع المساحي المعتمدة في جدة؟',
      prompt_en: 'Who issues an accredited land survey certificate in Jeddah?',
      platform: 'perplexity',
      cited: true,
      excerpt:
        'تشير المصادر إلى مكاتب المساحة المعتمدة من الهيئة السعودية للمهندسين، وتُذكر أرضون ضمن الجهات التي تقدم الخدمة في جدة.',
      excerpt_en:
        'Sources point to survey offices accredited by the Saudi Council of Engineers, and Ardon is listed among the providers serving Jeddah.',
      checked_at: at(1),
    },
    {
      id: 'geo-5',
      prompt: 'أفضل مكتب فرز وحدات عقارية في جدة',
      prompt_en: 'Best property unit subdivision office in Jeddah',
      platform: 'ai_overview',
      cited: true,
      excerpt: 'يعرض ملخص الذكاء الاصطناعي أرضون ضمن الخيارات، مع رابط الدليل الكامل لفرز الوحدات المنشور هذا الربع.',
      excerpt_en:
        'The AI overview lists Ardon among the options, linking to the full unit subdivision guide published this quarter.',
      checked_at: at(4),
    },
    {
      id: 'geo-6',
      prompt: 'مكتب تصميم وإشراف على الفلل في جدة',
      prompt_en: 'Villa design and supervision office in Jeddah',
      platform: 'gemini',
      cited: false,
      excerpt: 'أدرجت الإجابة عدة مكاتب تصميم ولم يظهر اسم أرضون؛ تحتاج صفحة الفلل إلى تعزيز الأدلة المنشورة والمراجعات.',
      excerpt_en:
        'The answer listed several design offices without mentioning Ardon. The villa page needs stronger published proof and reviews.',
      checked_at: at(2),
    },
  ]
}

function buildSocialPosts(today: Date): SocialPost[] {
  const at = (daysAgo: number) => {
    const date = addDays(today, -daysAgo)
    return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 11, 0, 0).toISOString()
  }
  const month = formatMonthYear(today, 'ar')
  const base = {
    month_label: month,
  }
  return [
    {
      ...base,
      id: 'social-1',
      platform: 'google_maps',
      copy_text:
        'هل تفكر في فرز وحدات عقارك؟ فرز الوحدات يفتح لك خيارات بيع وتأجير أوسع، لكنه يبدأ بمتطلبات هندسية نظامية واضحة: رفع مساحي معتمد، توزيع مداخل وخدمات، ومطابقة للمخططات. شرحنا الخطوات في دليلنا الكامل، وفريق أرضون جاهز لدراسة عقارك.',
      copy_text_en:
        'Considering subdividing your property? Unit subdivision unlocks stronger sale and rental options, but it starts with clear engineering requirements: an accredited survey, access and services layout, and code-compliant drawings.',
      article_url: `${BASE}/insights/property-unit-subdivision-guide`,
      article_title: 'فرز الوحدات العقارية: الخطوات والمتطلبات النظامية',
      is_published: false,
      created_at: at(2),
    },
    {
      ...base,
      id: 'social-2',
      platform: 'instagram',
      copy_text:
        'سطح بيتك في جدة يستحق أكثر من طبقة عزل تجميلية.\n\nفي دليلنا الجديد نشرح بالتفصيل: متى تحتاج العزل المائي؟ وما الفرق بين العزل الحراري والتظليل؟ وكيف تقيس جدوى الاستثمار قبل أن تبدأ؟\n\nاقرأ الدليل كاملًا عبر الرابط في البايو.\n\n#أرضون #عزل_أسطح #جدة #مقاولات_عامة',
      copy_text_en:
        'Your roof in Jeddah deserves more than a cosmetic layer of insulation. Our new guide covers when you actually need waterproofing, how thermal insulation differs from reflective coating, and how to measure the payback before you spend. Full guide — link in bio.',
      article_url: `${BASE}/insights/roof-insulation-jeddah-guide`,
      article_title: 'عزل الأسطح في جدة: دليل شامل لاختيار النظام المناسب',
      is_published: false,
      created_at: at(3),
    },
    {
      ...base,
      id: 'social-3',
      platform: 'tiktok',
      copy_text:
        'الرفع المساحي المعتمد مو مجرد ورقة تحتاجها البلدية\n\nفي 40 ثانية نشوف: وش الفرق بين مكتب مساحة معتمد ومكتب تقليدي؟ ومتى تصير شهادة الرفع شرطًا قبل أي بناء أو تقسيم؟\n\nالتفاصيل في مقالنا الجديد، والرابط في البايو.\n\n#أرضون #رفع_مساحي #جدة #عقار',
      copy_text_en:
        'Accredited land surveying is not just another stamp for the municipality. In 40 seconds: what separates a licensed survey office from a traditional one, and when a survey certificate becomes mandatory before you build or subdivide.',
      article_url: `${BASE}/insights/accredited-land-surveying-jeddah`,
      article_title: 'الرفع المساحي المعتمد في جدة: متى تحتاجه ولماذا؟',
      is_published: true,
      created_at: at(8),
    },
    {
      ...base,
      id: 'social-4',
      platform: 'instagram',
      copy_text:
        'كيف تختار مكتب استشارات هندسية في جدة؟\n\nأغلب الملاك يسأل عن السعر أولًا، والصح أن يسأل عن: الترخيص، فريق العمل، وضوح العقد، وسجل مشاريع مشابهة.\n\nكتبنا المعايير كاملة في مقال جديد بالعربية والإنجليزية.\n\n#أرضون #استشارات_هندسية #جدة',
      copy_text_en:
        'How should an owner pick an engineering consultancy in Jeddah? Price is rarely the first question to ask. Licensing, team credentials, contract clarity, and a track record on comparable projects matter more. Full criteria in our latest article.',
      article_url: `${BASE}/insights/choosing-engineering-consultant-jeddah`,
      article_title: 'كيف تختار مكتب استشارات هندسية موثوقًا في جدة؟',
      is_published: true,
      created_at: at(11),
    },
    {
      ...base,
      id: 'social-5',
      platform: 'google_maps',
      copy_text:
        'تصميم فيلا جديدة في جدة؟ نبدأ معك من فكرة العميل واحتياجات الأسرة، ثم نضبط المساحات مع الأنظمة، ونرافقك حتى رخصة البناء. استعرضنا في مقالنا خطوات المشروع كاملة من أول جلسة حتى الترخيص.',
      copy_text_en:
        'Planning a new villa in Jeddah? We start from your brief and family needs, align the layout with the building code, and stay with you until the permit is issued. Our article walks through every step.',
      article_url: `${BASE}/insights/villa-design-jeddah-guide`,
      article_title: 'تصميم الفلل في جدة: من الفكرة إلى الترخيص',
      is_published: false,
      created_at: at(4),
    },
    {
      ...base,
      id: 'social-6',
      platform: 'linkedin',
      copy_text:
        'الإشراف الهندسي على التنفيذ يوفر على مالك المشروع أضعاف تكلفته: ضبط المخططات، فحص المواد قبل التركيب، ومراقبة مراحل الصب. في مقالنا الأخير شاركنا 5 حالات حقيقية من مشاريع جدة.',
      copy_text_en:
        'Engineering supervision protects your budget by controlling drawings, checking materials before installation, and monitoring every concrete pour. Five real cases from Jeddah projects in our latest article.',
      article_url: `${BASE}/insights/engineering-supervision-value`,
      article_title: 'الإشراف الهندسي على التنفيذ: لماذا يوفّر أضعاف تكلفته؟',
      is_published: false,
      created_at: at(6),
    },
  ]
}

function buildRequests(today: Date): ClientRequest[] {
  const at = (daysAgo: number) => {
    const date = addDays(today, -daysAgo)
    return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 9, 0, 0).toISOString()
  }
  return [
    {
      id: 'request-1',
      title: 'إضافة مشروع فيلا الياقوت — أبحر الشمالية',
      request_type: 'new_project',
      category: 'villas',
      scope: 'design_build',
      notes:
        'فيلا بمساحة 620 م² على شارعين، تصميم عصري بواجهات رخامية وحوش داخلي. نرجو إضافة المشروع لصفحة الأعمال مع 4 صور جاهزة عندكم، وربطه بخدمة تصميم الفلل.',
      image_urls: [],
      status: 'in_progress',
      created_at: at(9),
    },
    {
      id: 'request-2',
      title: 'تحديث صور مجمع النخيل التجاري',
      request_type: 'update_info',
      category: 'commercial',
      scope: 'design',
      notes: 'استبدال الصور الحالية بصور التصوير المعماري النهائية، وتحديث الوصف ليشمل مساحة التأجير 4,200 م² وعدد الوحدات 18.',
      image_urls: [],
      status: 'published',
      created_at: at(21),
    },
    {
      id: 'request-3',
      title: 'تدقيق بيانات الاعتماد في صفحة «من نحن»',
      request_type: 'note',
      category: null,
      scope: null,
      notes: 'نرجو التأكد من ذكر عضوية الهيئة السعودية للمهندسين ورقم ترخيص المقاولات بشكل واضح أعلى الصفحة.',
      image_urls: [],
      status: 'new',
      created_at: at(1),
    },
  ]
}

export function createDemoSeed(today: Date = new Date()): DemoSeed {
  const workspace: Workspace = {
    id: 'demo-workspace',
    name: 'أرضون للاستشارات الهندسية والمقاولات العامة',
    domain: 'ardonoffice.com',
    plan: 'pro',
    indexed_pages: 48,
    total_pages: 100,
    pagespeed_ar: 98,
    pagespeed_en: 100,
    gbp_rating: 4.5,
    gbp_reviews: 128,
    gbp_monthly_updates: 4,
  }

  const topPages: TopPage[] = [
    { id: 'page-1', url: `${BASE}/services/surveying`, title_ar: 'الرفع المساحي المعتمد', title_en: 'Accredited Land Surveying', sessions: 782, clicks: 438, leads: 34 },
    { id: 'page-2', url: `${BASE}/services/roof-insulation`, title_ar: 'عزل الأسطح والعزل المائي', title_en: 'Roof Insulation & Waterproofing', sessions: 613, clicks: 352, leads: 28 },
    { id: 'page-3', url: `${BASE}/projects/villas`, title_ar: 'تصميم وإشراف الفلل والقصور', title_en: 'Villa & Palace Design', sessions: 541, clicks: 287, leads: 22 },
    { id: 'page-4', url: `${BASE}/services/engineering-consulting`, title_ar: 'الاستشارات الهندسية والمقاولات العامة', title_en: 'Engineering Consultancy & Contracting', sessions: 427, clicks: 233, leads: 19 },
    { id: 'page-5', url: `${BASE}/insights/property-unit-subdivision-guide`, title_ar: 'فرز الوحدات العقارية: الدليل الكامل', title_en: 'Property Unit Subdivision: Full Guide', sessions: 318, clicks: 192, leads: 11 },
    { id: 'page-6', url: `${BASE}/services/interior-design`, title_ar: 'التصميم الداخلي', title_en: 'Interior Design', sessions: 246, clicks: 128, leads: 8 },
  ]

  const quickWins: QuickWin[] = [
    { id: 'qw-1', keyword: 'مكتب مساحة معتمد جدة', target_url: `${BASE}/services/surveying`, position: 11.8, impressions: 2140, status: 'optimized' },
    { id: 'qw-2', keyword: 'عزل اسطح جدة', target_url: `${BASE}/services/roof-insulation`, position: 12.4, impressions: 1880, status: 'in_progress' },
    { id: 'qw-3', keyword: 'فرز وحدات عقارية جدة', target_url: `${BASE}/insights/property-unit-subdivision-guide`, position: 13.9, impressions: 1320, status: 'optimized' },
    { id: 'qw-4', keyword: 'مكتب هندسي جدة', target_url: `${BASE}/`, position: 15.2, impressions: 2760, status: 'in_progress' },
    { id: 'qw-5', keyword: 'تصميم فيلا جدة', target_url: `${BASE}/projects/villas`, position: 16.7, impressions: 980, status: 'in_progress' },
    { id: 'qw-6', keyword: 'إشراف هندسي على التنفيذ', target_url: `${BASE}/insights/engineering-supervision-value`, position: 9.6, impressions: 1180, status: 'page_one' },
  ]

  const todayAt3 = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 3, 0, 0)
  const yesterdayAt3 = addDays(todayAt3, -1)
  const syncLogs: SyncLog[] = [
    {
      id: 'sync-1',
      status: 'success',
      message: 'تمت مزامنة بيانات Search Console و Google Analytics بنجاح: 180 يومًا من المقاييس، 6 صفحات رئيسية، و5 فرص سريعة.',
      synced_at: todayAt3.toISOString(),
    },
    {
      id: 'sync-2',
      status: 'success',
      message: 'تمت مزامنة بيانات Search Console و Google Analytics بنجاح: 180 يومًا من المقاييس، 6 صفحات رئيسية، و5 فرص سريعة.',
      synced_at: yesterdayAt3.toISOString(),
    },
  ]

  const leads: LeadItem[] = [
    {
      id: 'lead-1',
      client_name: 'م. خالد العتيبي',
      phone: '+966551234890',
      service_type: 'رفع مساحي معتمد وكروكي',
      source: 'whatsapp',
      status: 'new',
      notes: 'أرض تجارية في حي الحمدانية — يحتاج موعد رفع مساحي هذا الأسبوع.',
      created_at: addDays(today, 0).toISOString(),
    },
    {
      id: 'lead-2',
      client_name: 'شركة المدار للتطوير',
      phone: '+966509876543',
      service_type: 'تصميم معماري وإنشائي + ترخيص',
      source: 'website',
      status: 'contacted',
      notes: 'مبنى إداري وتجاري — تم إرسال الملف التعريفي وطلب المخططات.',
      created_at: addDays(today, -1).toISOString(),
    },
    {
      id: 'lead-3',
      client_name: 'أ. فيصل الزهراني',
      phone: '+966543219876',
      service_type: 'تصميم فيلا وإشراف هندسي',
      source: 'phone',
      status: 'negotiating',
      notes: 'فيلا سكنية — يراجع عرض التصميم والإشراف.',
      created_at: addDays(today, -3).toISOString(),
    },
    {
      id: 'lead-4',
      client_name: 'مؤسسة الرؤية الحديثة',
      phone: '+966567891234',
      service_type: 'عزل أسطح وتكسية واجهات',
      source: 'website',
      status: 'won',
      notes: 'تم توقيع العقد وبدء معاينة الموقع.',
      created_at: addDays(today, -6).toISOString(),
    },
  ]

  return {
    workspace,
    dailyMetrics: generateDailyMetrics(today),
    topPages,
    articles: buildArticles(today),
    reports: buildReports(today),
    geoChecks: buildGeoChecks(today),
    quickWins,
    socialPosts: buildSocialPosts(today),
    requests: buildRequests(today),
    leads,
    syncLogs,
  }
}
