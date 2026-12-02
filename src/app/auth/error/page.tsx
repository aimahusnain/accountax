import Link from "next/link"
import type { Metadata } from "next"
import { AlertCircle, ArrowLeft, LifeBuoy } from "lucide-react"

export const metadata: Metadata = {
  title: "Sign-in problem — AccounTax",
  description: "We ran into a problem signing you in.",
}

export const instant = false

const ERROR_COPY: Record<
  string,
  { title: string; body: string; showSignIn: boolean }
> = {
  Configuration: {
    title: "Google sign-in isn't available",
    body: "This sign-in method isn't configured on the server right now. You can still sign in with your email and password, or contact support if you don't have a password set up.",
    showSignIn: true,
  },
  AccessDenied: {
    title: "Access denied",
    body: "We couldn't find an AccounTax account for that sign-in, or your invitation hasn't been accepted yet. Try signing in with email, or ask your administrator to invite you.",
    showSignIn: true,
  },
  OAuthAccountNotLinked: {
    title: "Account not linked",
    body: "An account with this email already exists, but it isn't linked to Google. Sign in with your email and password instead.",
    showSignIn: true,
  },
  OAuthCallback: {
    title: "Google sign-in failed",
    body: "Something went wrong while talking to Google. Please try again — if it keeps happening, sign in with your email and password or contact support.",
    showSignIn: true,
  },
  OAuthCreateAccount: {
    title: "Account not found",
    body: "We couldn't create an account automatically. AccounTax accounts are provisioned by an administrator — ask your team to invite you.",
    showSignIn: false,
  },
  Callback: {
    title: "Sign-in session expired",
    body: "Your sign-in attempt took too long and expired. Please try again.",
    showSignIn: true,
  },
  Default: {
    title: "Something went wrong",
    body: "We ran into an unexpected error while signing you in. Please try again.",
    showSignIn: true,
  },
}

export default async function AuthErrorPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const { error } = await searchParams
  const copy = (error && ERROR_COPY[error]) || ERROR_COPY.Default
  const isServerIssue = error === "Configuration"

  return (
    <main className="flex flex-1 items-center justify-center px-5 py-16">
      <div className="w-full max-w-md rounded-[14px] border border-black/5 bg-white p-8 text-[#141416] shadow-[0_8px_18px_rgba(0,0,0,0.08)] sm:p-10">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#151515]"
        >
          <span aria-hidden="true" className="size-5 rounded-[6px] bg-[#151515]" />
          <span className="text-[20px] font-semibold tracking-[-0.04em] text-[#151515]">
            AccounTax
          </span>
        </Link>

        <div className="mt-8 flex size-11 items-center justify-center rounded-full bg-[#f5f5f5]">
          <AlertCircle className="size-5 text-[#141416]" aria-hidden="true" />
        </div>

        <h1 className="mt-5 text-[clamp(1.6rem,4vw,2rem)] leading-tight tracking-tighter text-[#141416]">
          {copy.title}
        </h1>
        <p className="mt-2 text-sm leading-6 text-[#66676a]">{copy.body}</p>

        {isServerIssue && (
          <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-[13px] leading-5 text-amber-800">
            If you&apos;re the site administrator, check that{" "}
            <code className="font-mono text-[12px]">GOOGLE_CLIENT_ID</code> and{" "}
            <code className="font-mono text-[12px]">GOOGLE_CLIENT_SECRET</code> are
            set correctly in your environment.
          </p>
        )}

        <div className="mt-8 flex flex-col gap-3">
          {copy.showSignIn && (
            <Link
              href="/sign-in"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#151515] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#2a2a2a]"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              Back to sign in
            </Link>
          )}
          <Link
            href="/contact"
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-black/10 px-4 py-2.5 text-sm font-medium text-[#141416] transition-colors hover:bg-black/5"
          >
            <LifeBuoy className="size-4" aria-hidden="true" />
            Contact support
          </Link>
        </div>

        <p className="mt-6 text-center text-[13px] text-[#66676a]">
          Reference: <span className="font-mono text-[12px]">{error ?? "unknown"}</span>
        </p>
      </div>
    </main>
  )
}
