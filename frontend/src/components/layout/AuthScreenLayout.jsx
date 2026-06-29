/**
 * Centers auth forms vertically and horizontally with consistent padding.
 */
export default function AuthScreenLayout({ title, subtitle, children }) {
  return (
    <main className="min-vh-100 d-flex align-items-center justify-content-center px-3 py-5">
      <div className="w-100" style={{ maxWidth: "28rem" }}>
        {title ? (
          <h1 className="h3 fw-bold text-center mb-2">{title}</h1>
        ) : null}
        {subtitle ? (
          <p className="text-muted text-center small mb-4 px-2">{subtitle}</p>
        ) : null}
        {children}
      </div>
    </main>
  );
}
