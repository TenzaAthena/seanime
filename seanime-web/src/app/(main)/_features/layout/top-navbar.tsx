import { TopMenu } from "@/app/(main)/_features/navigation/top-menu"
import { OfflineTopMenu } from "@/app/(main)/_features/offline/_components/offline-top-menu"
import { ManualProgressTrackingButton } from "@/app/(main)/_features/progress-tracking/manual-progress-tracking"
import { PlaybackManagerProgressTrackingButton } from "@/app/(main)/_features/progress-tracking/playback-manager-progress-tracking"
import { useServerStatus } from "@/app/(main)/_hooks/use-server-status"
import { ChapterDownloadsButton } from "@/app/(main)/manga/_containers/chapter-downloads/chapter-downloads-button"
import { __manga_chapterDownloadsDrawerIsOpenAtom } from "@/app/(main)/manga/_containers/chapter-downloads/chapter-downloads-drawer"
import { SeaLink } from "@/components/shared/sea-link"
import { AppSidebarTrigger } from "@/components/ui/app-layout"
import { IconButton } from "@/components/ui/button"
import { cn } from "@/components/ui/core/styling"
import { VerticalMenu } from "@/components/ui/vertical-menu"
import { usePathname } from "@/lib/navigation"
import { useThemeSettings } from "@/lib/theme/theme-hooks"
import { __isDesktop__ } from "@/types/constants"
import { useSetAtom } from "jotai/react"
import React from "react"
import { FiSearch } from "react-icons/fi"
import { LuFolderDown, LuSettings } from "react-icons/lu"
import { PluginSidebarTray } from "../plugin/tray/plugin-sidebar-tray"

type TopNavbarProps = {
    children?: React.ReactNode
}

export function TopNavbar(props: TopNavbarProps) {

    const {
        children,
        ...rest
    } = props

    const serverStatus = useServerStatus()
    const isOffline = serverStatus?.isOffline
    const pathname = usePathname()

    return (
        <>
            {/*
              Streaming-site style top bar: solid, sticky, always visible.
              Hamburger opens the full menu (former sidebar) as a drawer.
            */}
            <header
                data-top-navbar
                className={cn(
                    "sticky top-0 z-[60] w-full h-[3.75rem] flex items-center",
                    "bg-[--background] shadow-[0_1px_0_0_rgba(255,255,255,0.06)]",
                )}
            >
                <div
                    data-top-navbar-content-container
                    className="relative z-10 w-full h-full px-2 lg:px-6 flex flex-row items-center"
                >
                    <div
                        data-top-navbar-content
                        className="flex items-center w-full h-full gap-1 lg:gap-2"
                        style={{ WebkitAppRegion: "no-drag" } as any}
                    >
                        <AppSidebarTrigger className="lg:block" />

                        <SeaLink
                            href={isOffline ? "/offline" : "/"}
                            data-top-navbar-logo
                            className="flex items-center gap-2 shrink-0 px-2 mr-2 lg:mr-4"
                        >
                            <img src="/seanime-logo.png" alt="" className="size-7 object-contain" />
                            <span className="hidden sm:inline text-xl font-bold tracking-tight text-[--brand]">
                                seanime
                            </span>
                        </SeaLink>

                        <div data-top-navbar-menu className="h-full hidden lg:flex items-stretch">
                            {!isOffline ? <TopMenu /> : <OfflineTopMenu />}
                        </div>

                        <PlaybackManagerProgressTrackingButton />
                        <ManualProgressTrackingButton />

                        <div data-top-navbar-content-separator className="flex flex-1"></div>

                        <PluginSidebarTray place="top" />
                        {!isOffline && <ChapterDownloadsButton />}

                        {!isOffline && <SeaLink href="/search" data-top-navbar-search>
                            <IconButton
                                intent={pathname.startsWith("/search") ? "white-subtle" : "gray-basic"}
                                icon={<FiSearch className="text-xl" />}
                                aria-label="Search"
                                className="rounded-none h-[3.75rem] w-12"
                            />
                        </SeaLink>}
                        <SeaLink href="/settings" data-top-navbar-settings>
                            <IconButton
                                intent={pathname.startsWith("/settings") ? "white-subtle" : "gray-basic"}
                                icon={<LuSettings className="text-xl" />}
                                aria-label="Settings"
                                className="rounded-none h-[3.75rem] w-12"
                            />
                        </SeaLink>
                    </div>
                </div>
            </header>
        </>
    )
}


type SidebarNavbarProps = {
    isCollapsed: boolean
    handleExpandSidebar: () => void
    handleUnexpandedSidebar: () => void
}

export function SidebarNavbar(props: SidebarNavbarProps) {

    const {
        isCollapsed,
        handleExpandSidebar,
        handleUnexpandedSidebar,
        ...rest
    } = props

    const serverStatus = useServerStatus()
    const ts = useThemeSettings()
    const pathname = usePathname()

    const openDownloadQueue = useSetAtom(__manga_chapterDownloadsDrawerIsOpenAtom)
    const isMangaPage = pathname.startsWith("/manga")

    if (!ts.hideTopNavbar && !__isDesktop__) return null

    return (
        <div data-sidebar-navbar className="flex flex-col gap-1">
            {/*<div data-sidebar-navbar-spacer className="px-4 lg:py-1">*/}
            {/*    <Separator className="px-4" />*/}
            {/*</div>*/}
            {!serverStatus?.isOffline && <VerticalMenu
                data-sidebar-navbar-vertical-menu
                className="px-4"
                collapsed={isCollapsed}
                itemClass="relative"
                onMouseEnter={handleExpandSidebar}
                onMouseLeave={handleUnexpandedSidebar}
                isSidebar
                items={[
                    ...(isMangaPage ? [
                        {
                            iconType: LuFolderDown,
                            name: "Manga Downloads",
                            onClick: () => {
                                openDownloadQueue(true)
                            },
                        },
                    ] : []),
                ]}
            />}
            <div data-sidebar-navbar-playback-manager-progress-tracking-button className="flex justify-center">
                <PlaybackManagerProgressTrackingButton asSidebarButton />
            </div>
            <div data-sidebar-navbar-manual-progress-tracking-button className="flex justify-center">
                <ManualProgressTrackingButton asSidebarButton />
            </div>
        </div>
    )
}
