export type Plan = 'basic' | 'pro'
export type Role = 'client' | 'admin'
export type Bi = { ar: string; en: string }

export type ArticleLang = 'ar' | 'en'
export type ArticleType = 'aeo_geo' | 'guide'
export type ArticleStatus = 'published' | 'draft'
export type GeoPlatform = 'chatgpt' | 'gemini' | 'perplexity' | 'ai_overview'
export type QuickWinStatus = 'in_progress' | 'optimized' | 'page_one'
export type SocialPlatform = 'instagram' | 'tiktok' | 'google_maps' | 'linkedin' | 'x'
export type RequestType = 'new_project' | 'update_info' | 'note'
export type RequestCategory = 'villas' | 'commercial' | 'industrial' | 'interior'
export type RequestScope = 'design' | 'design_supervision' | 'design_build'
export type RequestStatus = 'new' | 'in_progress' | 'published'
export type LeadSource = 'website' | 'whatsapp' | 'phone' | 'manual'
export type LeadStatus = 'new' | 'contacted' | 'negotiating' | 'won' | 'archived'
export type SyncStatus = 'success' | 'skipped' | 'error'

export type Workspace = {
  id: string
  name: string
  domain: string
  plan: Plan
  indexed_pages: number
  total_pages: number
  pagespeed_ar: number
  pagespeed_en: number
  gbp_rating: number
  gbp_reviews: number
  gbp_monthly_updates: number
}

export type DailyMetric = {
  date: string
  impressions: number
  clicks: number
  ctr: number
  avg_position: number
  users: number
  sessions: number
  click_whatsapp: number
  click_phone: number
  cta_start_project: number
  click_service_card: number
  generate_lead: number
}

export type TopPage = {
  id: string
  url: string
  title_ar: string
  title_en: string
  sessions: number
  clicks: number
  leads: number
}

export type Article = {
  id: string
  title_ar: string
  title_en: string
  url: string
  keyword: string
  lang: ArticleLang
  type: ArticleType
  status: ArticleStatus
  published_at: string | null
}

export type ReportMetrics = {
  impressions: number
  clicks: number
  users: number
  sessions: number
  leads: number
  avg_position: number
}

export type MonthlyReport = {
  id: string
  month_label: string
  month_label_en: string
  summary_ar: string
  summary_en: string
  highlights: Bi[]
  metrics: ReportMetrics
  next_steps_ar: string
  next_steps_en: string
  created_at: string
}

export type GeoCheck = {
  id: string
  prompt: string
  prompt_en: string | null
  platform: GeoPlatform
  cited: boolean
  excerpt: string
  excerpt_en: string | null
  checked_at: string
}

export type QuickWin = {
  id: string
  keyword: string
  target_url: string
  position: number
  impressions: number
  status: QuickWinStatus
}

export type SocialPost = {
  id: string
  platform: SocialPlatform
  copy_text: string
  copy_text_en: string | null
  article_url: string
  article_title: string | null
  is_published: boolean
  month_label: string
  created_at: string
}

export type ClientRequest = {
  id: string
  title: string
  request_type: RequestType
  category: RequestCategory | null
  scope: RequestScope | null
  notes: string | null
  image_urls: string[]
  status: RequestStatus
  created_at: string
}

export type LeadItem = {
  id: string
  client_name: string
  phone: string
  service_type: string
  source: LeadSource
  status: LeadStatus
  notes: string | null
  created_at: string
}

export type SyncLog = {
  id: string
  status: SyncStatus
  message: string
  synced_at: string
}

export type DemoSeed = {
  workspace: Workspace
  dailyMetrics: DailyMetric[]
  topPages: TopPage[]
  articles: Article[]
  reports: MonthlyReport[]
  geoChecks: GeoCheck[]
  quickWins: QuickWin[]
  socialPosts: SocialPost[]
  requests: ClientRequest[]
  leads: LeadItem[]
  syncLogs: SyncLog[]
}

export type ActionState = { ok?: boolean; error?: string; detail?: string } | null
export type LoginState = { error?: string } | null
