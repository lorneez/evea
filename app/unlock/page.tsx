export const dynamic = "force-dynamic";

export default async function UnlockPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  const { error, next } = await searchParams;
  return (
    <main className="relative flex min-h-svh items-center justify-center overflow-hidden px-6">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_0%,#f4dde4_0%,transparent_70%),radial-gradient(50%_40%_at_85%_100%,rgba(123,30,58,0.10)_0%,transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className="anim-breathe absolute left-1/2 top-[6svh] h-[88svh] w-[min(94vw,560px)] -translate-x-1/2 rounded-t-[999px] rounded-b-[48px] border border-burgundy/20 bg-[linear-gradient(160deg,rgba(255,255,255,0.7),rgba(244,221,228,0.75)_55%,rgba(213,154,174,0.45))] shadow-[0_60px_120px_-60px_rgba(123,30,58,0.55)]"
      />
      <form
        method="post"
        action="/api/unlock"
        className="anim-fade-up relative w-full max-w-sm rounded-[28px] border border-line/70 bg-white/70 p-8 shadow-[0_40px_80px_-40px_rgba(123,30,58,0.35)] backdrop-blur-xl"
      >
        <p className="font-display text-[34px] leading-none text-burgundy lowercase">evéa</p>
        <p className="mt-5 text-[11px] tracking-[0.26em] uppercase text-rose-deep">private preview</p>
        <h1 className="mt-2 font-display text-[30px] leading-tight text-charcoal lowercase">
          come on in.
        </h1>
        <input type="hidden" name="next" value={next ?? "/"} />
        <label htmlFor="password" className="sr-only">
          password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          autoFocus
          required
          placeholder="password"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "pw-error" : undefined}
          className="mt-6 h-12 w-full rounded-full border border-line bg-white px-5 text-[15px] text-charcoal placeholder:text-charcoal-soft focus:border-burgundy focus:outline-none focus:ring-4 focus:ring-burgundy/10"
        />
        {error && (
          <p id="pw-error" role="alert" className="mt-3 text-sm text-raspberry">
            that isn&rsquo;t it — try again.
          </p>
        )}
        <button
          type="submit"
          className="mt-4 h-12 w-full rounded-full bg-burgundy text-sm font-medium tracking-wide text-ivory transition-all duration-300 hover:bg-burgundy-deep active:scale-[0.98]"
        >
          unlock
        </button>
      </form>
    </main>
  );
}
