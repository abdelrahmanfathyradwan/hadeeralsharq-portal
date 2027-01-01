import Link from 'next/link'

export default function AuthErrorPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-background px-5 py-10">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 text-center shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <p className="text-sm font-semibold text-brand">أرضون · Ardon</p>
        <h1 className="mt-3 text-xl font-bold text-foreground">انتهت صلاحية الرابط أو تعذر التحقق منه</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          This sign-in link is invalid or has expired. You can sign in again with your email and password.
        </p>
        <Link
          href="/login"
          className="mt-6 inline-flex h-10 items-center justify-center rounded-xl bg-brand px-5 text-sm font-semibold text-white hover:bg-brand-strong"
        >
          العودة لتسجيل الدخول
        </Link>
      </div>
    </main>
  )
}
