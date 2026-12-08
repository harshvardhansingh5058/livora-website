import Link from 'next/link';

export default function EmptyState({
  title = 'Nothing here yet',
  description = 'No matching items were found.',
  actionLabel,
  actionHref,
  onAction,
}) {
  return (
    <div className="rounded-[2px] border border-border bg-surface px-6 py-10 text-left max-w-lg">
      <h3 className="font-serif text-[16px] font-bold text-navy">{title}</h3>
      <p className="mt-2 text-[14px] text-body leading-[1.5]">{description}</p>

      {actionLabel && actionHref && (
        <Link
          href={actionHref}
          className="mt-5 inline-flex items-center justify-center rounded-[2px] bg-navy px-[28px] py-[12px] text-[12px] font-medium uppercase tracking-[0.5px] text-white hover:bg-navy-hover transition-colors duration-150"
        >
          {actionLabel}
        </Link>
      )}

      {actionLabel && !actionHref && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 inline-flex items-center justify-center rounded-[2px] bg-navy px-[28px] py-[12px] text-[12px] font-medium uppercase tracking-[0.5px] text-white hover:bg-navy-hover transition-colors duration-150 cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
