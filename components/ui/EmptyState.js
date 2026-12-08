import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBoxOpen } from '@fortawesome/free-solid-svg-icons';

export default function EmptyState({
  icon = faBoxOpen,
  title = 'Nothing here yet',
  description = 'We could not find any matching items right now.',
  actionLabel,
  actionHref,
  onAction,
}) {
  return (
    <div className="rounded-xl border border-sage bg-white/85 px-6 py-14 text-center max-w-lg mx-auto">
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-cream text-brown">
        <FontAwesomeIcon icon={icon} className="h-6 w-6" />
      </div>
      <h3 className="text-xl font-semibold text-navy">{title}</h3>
      <p className="mt-2 text-sm text-navy/75 leading-relaxed">{description}</p>

      {actionLabel && actionHref && (
        <Link
          href={actionHref}
          className="mt-6 inline-flex items-center justify-center rounded-md bg-navy px-5 py-2.5 text-sm font-medium text-white hover:bg-brown transition-colors"
        >
          {actionLabel}
        </Link>
      )}

      {actionLabel && !actionHref && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-6 inline-flex items-center justify-center rounded-md bg-navy px-5 py-2.5 text-sm font-medium text-white hover:bg-brown transition-colors cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
