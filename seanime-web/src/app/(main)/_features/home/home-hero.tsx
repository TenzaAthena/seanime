import { AL_BaseAnime } from "@/api/generated/types"
import { useAnilistListAnime } from "@/api/hooks/anilist.hooks"
import { useMediaPreviewModal } from "@/app/(main)/_features/media/_containers/media-preview-modal"
import { SeaImage } from "@/components/shared/sea-image"
import { SeaLink } from "@/components/shared/sea-link"
import { Button } from "@/components/ui/button"
import { cn } from "@/components/ui/core/styling"
import { Skeleton } from "@/components/ui/skeleton"
import { AnimatePresence, motion } from "motion/react"
import React from "react"
import { BiInfoCircle } from "react-icons/bi"
import { FaPlay } from "react-icons/fa"

const HERO_ROTATE_MS = 9000
const HERO_MAX_ITEMS = 6

function stripHtml(html?: string) {
    if (!html) return ""
    return html
        .replace(/<br\s*\/?>/gi, " ")
        .replace(/<[^>]+>/g, "")
        .replace(/\(Source:.*?\)/gi, "")
        .replace(/\s+/g, " ")
        .trim()
}

function formatLabel(media: AL_BaseAnime) {
    const parts: string[] = []
    if (media.format) parts.push(media.format === "TV" ? "Series" : media.format.replace(/_/g, " "))
    if (media.seasonYear) parts.push(String(media.seasonYear))
    if (media.episodes) parts.push(`${media.episodes} episode${media.episodes === 1 ? "" : "s"}`)
    return parts
}

/**
 * Full-width rotating hero banner for the home screen, in the style of
 * streaming sites: big artwork, title, short synopsis, and a large
 * call-to-action, with page indicators underneath.
 */
export function HomeHero() {
    const { data, isLoading } = useAnilistListAnime({
        page: 1,
        perPage: 20,
        sort: ["TRENDING_DESC"],
    }, true)

    const items = React.useMemo(() => {
        return (data?.Page?.media ?? [])
            .filter(Boolean)
            .filter(m => m.status !== "NOT_YET_RELEASED" && !!(m.bannerImage || m.coverImage?.extraLarge))
            .slice(0, HERO_MAX_ITEMS) as AL_BaseAnime[]
    }, [data])

    const [index, setIndex] = React.useState(0)
    const [paused, setPaused] = React.useState(false)

    React.useEffect(() => {
        if (paused || items.length <= 1) return
        const t = setInterval(() => setIndex(i => (i + 1) % items.length), HERO_ROTATE_MS)
        return () => clearInterval(t)
    }, [paused, items.length, index])

    React.useEffect(() => {
        if (index >= items.length) setIndex(0)
    }, [items.length])

    const { setPreviewModalMediaId } = useMediaPreviewModal()

    if (isLoading) {
        return (
            <div data-home-hero className="relative w-full h-[26rem] md:h-[32rem] lg:h-[min(44rem,calc(100vh-3.75rem))]">
                <Skeleton className="absolute inset-0 rounded-none" />
            </div>
        )
    }

    if (!items.length) return null

    const media = items[index] ?? items[0]
    const title = media.title?.userPreferred || media.title?.english || media.title?.romaji || ""
    const description = stripHtml(media.description)
    const meta = formatLabel(media)
    const genres = media.genres?.slice(0, 3) ?? []

    return (
        <section
            data-home-hero
            className="relative w-full h-[26rem] md:h-[32rem] lg:h-[min(44rem,calc(100vh-3.75rem))] overflow-hidden bg-black"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
        >
            {/* Artwork */}
            <AnimatePresence initial={false}>
                <motion.div
                    key={media.id}
                    className="absolute inset-0"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.7 }}
                >
                    <SeaImage
                        src={media.bannerImage || media.coverImage?.extraLarge || ""}
                        alt=""
                        fill
                        priority
                        className="object-cover object-center lg:object-[center_20%]"
                    />
                </motion.div>
            </AnimatePresence>

            {/* Readability gradients */}
            <div
                data-home-hero-gradient-left
                className="absolute inset-0 bg-gradient-to-r from-black via-black/70 to-transparent md:via-black/50 md:w-[75%]"
            />
            <div
                data-home-hero-gradient-bottom
                className="absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-[--background] via-black/40 to-transparent"
            />

            {/* Text and actions */}
            <AnimatePresence mode="wait" initial={false}>
                <motion.div
                    key={media.id}
                    data-home-hero-content
                    className="absolute left-0 bottom-16 lg:bottom-24 w-full px-5 md:px-10 lg:px-16 max-w-[44rem] space-y-4"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.35 }}
                >
                    <h1 className="text-3xl md:text-4xl lg:text-5xl font-extrabold leading-tight line-clamp-2 drop-shadow-lg">
                        {title}
                    </h1>

                    {(!!meta.length || !!genres.length) && (
                        <div data-home-hero-meta className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-gray-300">
                            {meta.map((m, i) => (
                                <React.Fragment key={m}>
                                    {i > 0 && <span className="text-gray-500">•</span>}
                                    <span>{m}</span>
                                </React.Fragment>
                            ))}
                            {!!genres.length && !!meta.length && <span className="text-gray-500">•</span>}
                            {!!genres.length && <span>{genres.join(", ")}</span>}
                        </div>
                    )}

                    {!!description && (
                        <p data-home-hero-description className="hidden md:block text-base text-gray-200 line-clamp-3 max-w-[36rem]">
                            {description}
                        </p>
                    )}

                    <div data-home-hero-actions className="flex items-center gap-3 pt-2">
                        <SeaLink href={`/entry?id=${media.id}`}>
                            <Button
                                intent="primary"
                                size="lg"
                                leftIcon={<FaPlay className="text-sm" />}
                                className="rounded-none uppercase tracking-wide font-bold px-6 !bg-opacity-100"
                            >
                                Start watching
                            </Button>
                        </SeaLink>
                        <Button
                            intent="white-outline"
                            size="lg"
                            leftIcon={<BiInfoCircle className="text-xl" />}
                            className="rounded-none uppercase tracking-wide font-bold"
                            onClick={() => setPreviewModalMediaId(media.id, "anime")}
                        >
                            More info
                        </Button>
                    </div>
                </motion.div>
            </AnimatePresence>

            {/* Page indicators */}
            {items.length > 1 && (
                <div data-home-hero-indicators className="absolute bottom-6 lg:bottom-10 left-5 md:left-10 lg:left-16 flex items-center gap-2">
                    {items.map((item, i) => (
                        <button
                            key={item.id}
                            aria-label={`Show item ${i + 1}`}
                            onClick={() => setIndex(i)}
                            className={cn(
                                "h-1.5 rounded-full transition-all duration-300",
                                i === index ? "w-10 bg-[--brand]" : "w-4 bg-white/30 hover:bg-white/60",
                            )}
                        />
                    ))}
                </div>
            )}
        </section>
    )
}
