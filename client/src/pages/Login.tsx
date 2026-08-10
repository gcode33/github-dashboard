import Logo from '../components/Logo'

function Login() {
  return (
    <div className="min-h-screen bg-bg-root flex items-center justify-center p-4 relative overflow-hidden">
      {/* Subtle radial gradient */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse 60% 50% at 50% 40%, #1a2332 0%, #0d1117 100%)',
        }}
      />

      {/* Dot pattern overlay */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.03]"
        style={{
          backgroundImage: 'radial-gradient(circle, #8b949e 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />

      {/* Login card */}
      <div className="relative bg-bg-card border border-border-default rounded-2xl p-8 w-full max-w-sm shadow-2xl">
        <div className="flex flex-col items-center text-center">
          {/* Logo */}
          <Logo size={48} className="mb-5" />

          {/* Title */}
          <h1 className="text-2xl font-bold text-text-primary mb-1.5">
            GitHub Dashboard
          </h1>

          {/* Subtitle */}
          <p className="text-sm text-text-secondary mb-8 leading-relaxed max-w-xs">
            Open your dashboard every morning instead of juggling GitHub tabs.
            PRs, issues, CI — all in one view.
          </p>

          {/* GitHub OAuth button */}
          <a
            href="/auth/github"
            className="inline-flex items-center justify-center gap-3 w-full bg-white text-gray-900 px-6 py-3 rounded-lg font-semibold text-sm hover:bg-gray-100 transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-accent"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.267 1.98-.4 3-.405 1.02.005 2.04.138 3 .405 2.28-1.56 3.285-1.23 3.285-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
            </svg>
            Continue with GitHub
          </a>

          {/* Footer text */}
          <p className="text-xs text-text-tertiary mt-5">
            Read-only access to your public &amp; private repos
          </p>
        </div>
      </div>
    </div>
  )
}

export default Login
