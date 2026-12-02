import { cn } from "@/lib/utils";

export function BentoGrid({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "grid auto-rows-[minmax(5.5rem,auto)] grid-cols-2 gap-3",
        className,
      )}
    >
      {children}
    </div>
  );
}

type BentoGridItemProps = {
  title: React.ReactNode;
  description: React.ReactNode;
  icon?: React.ReactNode;
  className?: string;
};

/** Aceternity UI — Bento Grid item ringkas untuk kartu statistik. */
export function BentoGridItem({
  title,
  description,
  icon,
  className,
}: BentoGridItemProps) {
  return (
    <div
      className={cn(
        "group/bento flex flex-col justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.03] p-4 transition-colors hover:border-cyan-400/30 hover:bg-white/[0.05]",
        className,
      )}
    >
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
          {description}
        </span>
        {icon ? (
          <span className="text-cyan-300/80" aria-hidden="true">
            {icon}
          </span>
        ) : null}
      </div>
      <span className="text-lg font-semibold leading-tight text-white">
        {title}
      </span>
    </div>
  );
}
