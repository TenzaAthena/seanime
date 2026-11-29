import { useServerStatus } from "@/app/(main)/_hooks/use-server-status"
import { NavigationMenu, NavigationMenuProps } from "@/components/ui/navigation-menu"
import { usePathname } from "@/lib/navigation"
import React, { useMemo } from "react"

interface OfflineTopMenuProps {
    children?: React.ReactNode
}

export const OfflineTopMenu: React.FC<OfflineTopMenuProps> = (props) => {

    const { children, ...rest } = props

    const serverStatus = useServerStatus()

    const pathname = usePathname()

    const navigationItems = useMemo<NavigationMenuProps["items"]>(() => {

        return [
            {
                href: "/offline",
                // icon: IoLibrary,
                isCurrent: pathname === "/offline",
                name: "Anime Library",
            },
            ...[serverStatus?.settings?.library?.enableManga && {
                href: "/offline/manga",
                icon: null,
                isCurrent: pathname.includes("/offline/manga"),
                name: "Manga",
            }].filter(Boolean) as NavigationMenuProps["items"],
        ].filter(Boolean)
    }, [pathname, serverStatus?.settings?.library?.enableManga])

    return (
        <NavigationMenu
            className="p-0 hidden lg:flex h-full"
            desktopListClass="space-x-0 h-full"
            itemClass="!text-[0.95rem] font-semibold h-[3.75rem] px-4 rounded-none border-b-[3px] border-transparent hover:bg-white/5 data-[current=true]:border-[--brand] data-[current=true]:bg-white/5"
            items={navigationItems}
        />
    )

}
