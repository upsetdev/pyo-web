import type { ReactNode } from "react";

/**
 * The top of a marketing page: its title and what goes with it, on the
 * page's own colour.
 */
export function PageSky({
  children,
  className = "max-w-5xl",
  center = false,
}: {
  children: ReactNode;
  /** The column's width, the same as the page's under it. */
  className?: string;
  /** The title and what's under it in the middle, not at the left. */
  center?: boolean;
}) {
  return (
    <section>
      <div className={`mx-auto animate-fade-up px-5 pb-12 pt-14 sm:pb-16 sm:pt-20 ${className}`}>
        <div className={center ? "flex flex-col items-center text-center" : ""}>
          {children}
        </div>
      </div>
    </section>
  );
}
