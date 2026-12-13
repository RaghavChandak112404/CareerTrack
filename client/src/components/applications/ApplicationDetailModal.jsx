import { ExternalLink, MapPin, Calendar, Briefcase } from 'lucide-react';
import Modal from '../common/Modal';
import StatusBadge from '../common/StatusBadge';
import { JOB_TYPE_LABELS, PLATFORM_LABELS, PRIORITY_LABELS } from '../../utils/constants';
import { formatDate } from '../../utils/formatters';

export default function ApplicationDetailModal({ application, isOpen, onClose, onEdit }) {
  if (!application) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Application Details" maxWidth="max-w-lg">
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h4 className="text-base font-semibold text-ink">{application.jobTitle}</h4>
            <p className="text-sm text-ink-secondary">{application.company}</p>
          </div>
          <StatusBadge status={application.status} />
        </div>

        <div className="grid grid-cols-2 gap-3 p-3 rounded-lg bg-canvas border border-line text-xs">
          <div>
            <span className="text-ink-secondary block">Platform</span>
            <span className="font-medium text-ink">
              {PLATFORM_LABELS[application.platform] || application.platform}
            </span>
          </div>
          <div>
            <span className="text-ink-secondary block">Priority</span>
            <span className="font-medium text-ink">
              {PRIORITY_LABELS[application.priority] || application.priority}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <Briefcase className="w-3.5 h-3.5 text-ink-secondary" />
            <span className="font-medium text-ink">
              {JOB_TYPE_LABELS[application.jobType] || application.jobType}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-ink-secondary" />
            <span className="font-medium text-ink">{application.location || 'Not specified'}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-ink-secondary" />
            <span className="font-medium text-ink">{formatDate(application.appliedAt)}</span>
          </div>
          <div>
            <span className="text-ink-secondary block">Compensation</span>
            <span className="font-medium text-ink">{application.salary || 'Not specified'}</span>
          </div>
        </div>

        {application.jobUrl && (
          <a
            href={application.jobUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-brand hover:underline"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Open Original Job Posting
          </a>
        )}

        <div>
          <h5 className="text-xs font-semibold text-ink mb-1">Notes</h5>
          <div className="p-3 rounded-lg bg-canvas border border-line text-xs text-ink-secondary whitespace-pre-wrap min-h-[60px]">
            {application.notes || 'No notes recorded yet.'}
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-line">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-2 text-xs font-medium text-ink bg-white border border-line rounded-lg hover:bg-canvas"
          >
            Close
          </button>
          {onEdit && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onEdit(application);
              }}
              className="px-3.5 py-2 text-xs font-medium text-white bg-brand rounded-lg hover:bg-brand-dark"
            >
              Edit Application
            </button>
          )}
        </div>
      </div>
    </Modal>
  );
}
