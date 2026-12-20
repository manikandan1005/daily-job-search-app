import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

interface ContainerProps {
  children: ReactNode;
  className?: string;
}

export default function Container({ children, className }: ContainerProps) {
  return (
    <div
      className={cn(
        "mx-auto w-full px-4 tab:px-6 tab:max-w-[960px] lap1:px-8 lap1:max-w-[1120px] lap2:px-10 lap2:max-w-[1280px] desk:px-12 desk:max-w-[1440px] xdesk:px-16 xdesk:max-w-[1760px]",
        className,
      )}
    >
      {children}
    </div>
  );
}
