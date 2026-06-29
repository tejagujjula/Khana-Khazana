export default function PageLayout({ title, subtitle, children }) {
  return (
    <main className="py-4 py-md-5">
      <div className="container app-container">
        {title ? (
          <header className="mb-4 mb-md-5">
            <h1 className="h2 fw-bold mb-1">{title}</h1>
            {subtitle ? (
              <p className="text-muted mb-0 lead fs-6">{subtitle}</p>
            ) : null}
          </header>
        ) : null}
        {children}
      </div>
    </main>
  );
}
