export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="py-8 px-4 text-center flex flex-col items-center">
      {Icon && (
        <div className="w-10 h-10 rounded-full bg-canvas border border-line flex items-center justify-center text-ink-secondary mb-3">
          <Icon className="w-5 h-5" />
        </div>
      )}
      <p className="text-sm font-medium text-ink">{title}</p>
      {description && <p className="text-xs text-ink-secondary mt-1 max-w-xs">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
