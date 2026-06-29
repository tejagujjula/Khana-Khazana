/**
 * Premium card shell: rounded shadow, optional themed header.
 */
export default function SectionCard({
  title,
  subtitle,
  headerClassName = "border-bottom border-secondary border-opacity-25",
  bodyClassName = "p-4 p-md-4",
  children,
}) {
  return (
    <div className="card glass-card border-0 shadow-sm rounded-4 h-100 overflow-hidden">
      <div
        className={`card-header border-0 py-3 px-4 ${headerClassName}`.trim()}
      >
        <h2 className="h5 mb-0 fw-semibold">{title}</h2>
        {subtitle ? (
          <p className="small mb-0 mt-2 opacity-90">{subtitle}</p>
        ) : null}
      </div>
      <div className={`card-body ${bodyClassName}`.trim()}>{children}</div>
    </div>
  );
}
