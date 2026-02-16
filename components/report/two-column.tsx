import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

interface TwoColumnProps {
  children: ReactNode
  sidebar: ReactNode
  className?: string
  /** Whether sidebar goes first on mobile */
  sidebarFirst?: boolean
}

export function TwoColumn({
  children,
  sidebar,
  className,
  sidebarFirst = false,
}: TwoColumnProps) {
  return (
    <div className={cn("flex flex-col lg:flex-row gap-8 lg:gap-12", className)}>
      <div className={cn("flex-1 min-w-0", sidebarFirst && "lg:order-2")}>
        {children}
      </div>
      <aside
        className={cn(
          "w-full lg:w-72 xl:w-80 shrink-0 flex flex-col gap-4",
          sidebarFirst ? "lg:order-1" : "lg:order-2"
        )}
      >
        {sidebar}
      </aside>
    </div>
  )
}
