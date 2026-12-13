import {
  STATUS_LABELS,
  STATUS_BADGE_CLASSES,
  OUTCOME_BADGE_CLASSES,
} from '../../utils/constants';

export default function StatusBadge({ status, type = 'application' }) {
  const classes =
    type === 'interview'
      ? OUTCOME_BADGE_CLASSES[status] || 'bg-slate-100 text-slate-700 border-slate-200'
      : STATUS_BADGE_CLASSES[status] || 'bg-slate-100 text-slate-700 border-slate-200';

  const label = type === 'interview' ? status : STATUS_LABELS[status] || status;

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium border ${classes}`}
    >
      {label}
    </span>
  );
}
