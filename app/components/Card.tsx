import { ReactNode } from 'react';

interface CardProps {
  title: string;
  description: string;
  children?: ReactNode;
}

export function Card({ title, description, children }: CardProps) {
  return (
    <div className="rounded-[1.8rem] border border-border bg-background/85 p-6 shadow-glow">
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-4">
          <h3 className="text-xl font-semibold text-white">{title}</h3>
        </div>
        <p className="text-sm text-muted">{description}</p>
      </div>
      {children ? <div className="mt-6">{children}</div> : null}
    </div>
  );
}
