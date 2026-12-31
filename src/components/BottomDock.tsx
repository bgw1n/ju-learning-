import type { ReactNode } from 'react'

export function BottomDock({ children }: { children: ReactNode }) {
  return (
    <div className="bottom-dock" data-bottom-dock>
      {children}
    </div>
  )
}
