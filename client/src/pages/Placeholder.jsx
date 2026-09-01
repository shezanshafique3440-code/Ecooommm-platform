import { Card } from '../components/ui';

/**
 * Screens whose designs arrive in the next batch of reference screenshots.
 * The API behind each one is already live, so the page states what is wired up
 * rather than pretending to be finished.
 */
export default function Placeholder({ title, endpoint, summary }) {
  return (
    <div className="space-y-4">
      <h1 className="text-[15px] font-medium text-ink">{title}</h1>

      <Card>
        <div className="flex flex-col items-center gap-3 py-12 text-center">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-50 text-brand-500">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
              <path d="M12 8v5m0 3h.01" />
              <circle cx="12" cy="12" r="9" />
            </svg>
          </span>
          <p className="text-[14px] font-semibold text-ink">Design pending</p>
          <p className="max-w-md text-[12.5px] leading-relaxed text-ink-soft">
            {summary || `The ${title} screen is built once its reference screenshot arrives.`}
          </p>
          {endpoint && (
            <p className="mt-1 text-[11.5px] text-ink-mute">
              Backend is live at <code className="rounded bg-canvas px-1.5 py-0.5">{endpoint}</code>
            </p>
          )}
        </div>
      </Card>
    </div>
  );
}
