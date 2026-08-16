import type { ReactNode } from "react";

interface PhoneFrameProps {
  children: ReactNode;
  footer?: ReactNode;
}

export function PhoneFrame({ children, footer }: PhoneFrameProps) {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-ink p-0 sm:p-3">
      <div className="flex h-dvh w-full max-w-[420px] flex-col overflow-hidden bg-paper shadow-[0_30px_60px_rgba(0,0,0,0.35)] sm:h-[min(94dvh,820px)] sm:rounded-[32px]">
        <div className="flex min-h-0 flex-1 flex-col">{children}</div>
        {footer}
      </div>
    </div>
  );
}
