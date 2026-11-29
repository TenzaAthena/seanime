import { __AppSidebarContext, useAppSidebarContext } from "@/components/ui/app-layout"
import React from "react"

/**
 * Renders the sidebar only as a slide-out drawer (opened by the hamburger
 * button in the top bar), at every screen size.
 *
 * The sidebar's components switch to their mobile layout when
 * `isBelowBreakpoint` is true, so we force that here. The inline (desktop)
 * copy of the sidebar is kept in a hidden wrapper; the drawer is portalled
 * to the body, so it still shows.
 */
export function DrawerOnlySidebar({ children }: { children: React.ReactNode }) {
    const ctx = useAppSidebarContext()

    const value = React.useMemo(() => ({
        ...ctx,
        isBelowBreakpoint: true,
    }), [ctx])

    return (
        <__AppSidebarContext.Provider value={value}>
            <div data-drawer-only-sidebar className="hidden">
                {children}
            </div>
        </__AppSidebarContext.Provider>
    )
}
