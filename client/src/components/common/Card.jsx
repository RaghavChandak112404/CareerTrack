export default function Card({ title, subtitle, action, children, className = '', bodyClassName = 'p-4' }) {
  return (
    <section className={`bg-white border border-line rounded-xl shadow-card ${className}`}>
      {(title || action) && (
        <div className="px-4 py-3 border-b border-line flex items-center justify-between gap-2">
          <div>
            {title && <h2 className="text-sm font-semibold text-ink">{title}</h2>}
            {subtitle && <p className="text-xs text-ink-secondary mt-0.5">{subtitle}</p>}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      <div className={bodyClassName}>{children}</div>
    </section>
  );
}
