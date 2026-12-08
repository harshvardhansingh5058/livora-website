'use client';

export default function ErrorState({
  title = 'Unable to load content',
  message = 'Something went wrong while fetching data. Please try again.',
  onRetry,
}) {
  return (
    <div className="rounded-[2px] border border-border bg-surface px-6 py-8 text-left max-w-lg">
      <h3 className="font-serif text-[16px] font-bold text-navy">{title}</h3>
      <p className="mt-1.5 text-[14px] text-body leading-[1.5]">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 inline-flex items-center justify-center rounded-[2px] bg-navy px-[28px] py-[12px] text-[12px] font-medium uppercase tracking-[0.5px] text-white hover:bg-navy-hover transition-colors duration-150 cursor-pointer"
        >
          Try Again
        </button>
      )}
    </div>
  );
}
