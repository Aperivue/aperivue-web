"use client";

interface StepCardProps {
  number: number;
  title: string;
  children: React.ReactNode;
}

export default function StepCard({ number, title, children }: StepCardProps) {
  return (
    <div className="border-t border-border pt-6">
      <div className="flex items-start gap-4">
        <span className="w-6 shrink-0 font-mono text-lg leading-7 text-primary">
          {number}
        </span>
        <div className="flex-1">
          <h3 className="text-lg font-semibold">{title}</h3>
          <div className="mt-3 text-sm leading-relaxed text-foreground/70">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
