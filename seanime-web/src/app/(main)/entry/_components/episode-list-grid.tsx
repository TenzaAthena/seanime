import { Pagination, PaginationEllipsis, PaginationItem, PaginationTrigger } from "@/components/ui/pagination"
import React, { useState } from "react"

/**
 * How episode items inside a grid render.
 * - "row": thumbnail on the left, text on the right (used outside grids,
 *   e.g. the video player's playlist).
 * - "card": streaming-site style card, 16:9 thumbnail on top, text below.
 */
export type EpisodeGridLayout = "row" | "card"
export const EpisodeGridLayoutContext = React.createContext<EpisodeGridLayout>("row")

export function useEpisodeGridLayout() {
    return React.useContext(EpisodeGridLayoutContext)
}

/**
 * `maxCol` was written for the row layout. Cards are narrower, so it maps to:
 * 1 -> keep the row layout, 2 -> at most 2 cards, 3 -> at most 4 cards,
 * anything else -> up to 6 cards on very wide screens.
 */
function getEpisodeGridLayout(maxCol?: number): EpisodeGridLayout {
    return maxCol === 1 ? "row" : "card"
}

function getEpisodeGridClass(maxCol?: number) {
    if (maxCol === 1) return "grid grid-cols-1 gap-4"
    if (maxCol === 2) return "grid grid-cols-1 min-[480px]:grid-cols-2 gap-x-4 gap-y-6"
    if (maxCol === 3) return "grid grid-cols-1 min-[480px]:grid-cols-2 md:grid-cols-3 2xl:grid-cols-4 gap-x-4 gap-y-6"
    return "grid grid-cols-1 min-[480px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 min-[2000px]:grid-cols-6 gap-x-4 gap-y-6"
}

type EpisodeListGridProps = {
    children?: React.ReactNode
    maxCol?: number
}

export function EpisodeListGrid(props: EpisodeListGridProps) {

    const {
        children,
        maxCol,
        ...rest
    } = props


    return (
        <EpisodeGridLayoutContext.Provider value={getEpisodeGridLayout(maxCol)}>
            <div
                className={getEpisodeGridClass(maxCol)}
                {...rest}
                data-episode-list-grid
                data-layout={getEpisodeGridLayout(maxCol)}
            >
                {children}
            </div>
        </EpisodeGridLayoutContext.Provider>
    )
}

type EpisodeListPaginatedGridProps = {
    length: number
    renderItem: (index: number) => React.ReactNode
    itemsPerPage?: number
    minLengthBeforePagination?: number
    shouldDefaultToPageWithEpisode?: number // episode number
    maxCol?: number
}

export function EpisodeListPaginatedGrid(props: EpisodeListPaginatedGridProps) {
    const {
        length,
        renderItem,
        itemsPerPage = 24,
        minLengthBeforePagination = 29,
        shouldDefaultToPageWithEpisode,
        maxCol,
    } = props

    const [page, setPage] = useState(1)

    // Update page when shouldDefaultToPageWithEpisode changes
    React.useEffect(() => {
        if (shouldDefaultToPageWithEpisode && length >= minLengthBeforePagination) {
            const targetPage = Math.ceil(shouldDefaultToPageWithEpisode / itemsPerPage)
            const maxPage = Math.ceil(length / itemsPerPage)
            const validPage = Math.min(Math.max(1, targetPage), maxPage)
            setPage(validPage)
        } else {
            setPage(1)
        }
    }, [shouldDefaultToPageWithEpisode])

    // Only use pagination if we have enough items
    const shouldPaginate = length >= minLengthBeforePagination

    const totalPages = shouldPaginate ? Math.ceil(length / itemsPerPage) : 1
    const startIndex = shouldPaginate ? (page - 1) * itemsPerPage : 0
    const endIndex = shouldPaginate ? Math.min(startIndex + itemsPerPage, length) : length

    const currentItems = Array.from({ length: endIndex - startIndex }, (_, index) => renderItem(startIndex + index))

    // Calculate which page numbers to show
    const getVisiblePages = () => {
        const pages: (number | "ellipsis")[] = []
        const maxVisiblePages = 5

        if (totalPages <= maxVisiblePages) {
            // Show all pages if total is small
            for (let i = 1; i <= totalPages; i++) {
                pages.push(i)
            }
        } else {
            // Always show first page
            pages.push(1)

            if (page <= 3) {
                // Show pages 1,2,3,4,5 with ellipsis at end
                for (let i = 2; i <= 4; i++) {
                    pages.push(i)
                }
                if (totalPages > 4) {
                    pages.push("ellipsis")
                    pages.push(totalPages)
                }
            } else if (page >= totalPages - 2) {
                // Show ellipsis at start and last few pages
                pages.push("ellipsis")
                for (let i = totalPages - 3; i <= totalPages; i++) {
                    if (i > 1) pages.push(i)
                }
            } else {
                // Show ellipsis on both sides
                pages.push("ellipsis")
                pages.push(page - 1)
                pages.push(page)
                pages.push(page + 1)
                pages.push("ellipsis")
                pages.push(totalPages)
            }
        }

        return pages
    }

    const handlePageChange = (newPage: number) => {
        if (newPage >= 1 && newPage <= totalPages) {
            setPage(newPage)
        }
    }

    if (length === 0) {
        return null
    }

    return (
        <>
            <EpisodeGridLayoutContext.Provider value={getEpisodeGridLayout(maxCol)}>
                <div
                    className={getEpisodeGridClass(maxCol)}
                    data-episode-list-grid
                    data-layout={getEpisodeGridLayout(maxCol)}
                >
                    {currentItems}
                </div>
            </EpisodeGridLayoutContext.Provider>

            {shouldPaginate && totalPages > 1 && (
                <div className="flex justify-center mt-6">
                    <Pagination>
                        <PaginationTrigger
                            direction="previous"
                            data-disabled={page === 1}
                            onClick={() => handlePageChange(page - 1)}
                        />

                        {getVisiblePages().map((pageNum, index) => (
                            pageNum === "ellipsis" ? (
                                <PaginationEllipsis key={`ellipsis-${index}`} />
                            ) : (
                                <PaginationItem
                                    key={pageNum}
                                    value={pageNum}
                                    data-selected={page === pageNum}
                                    onClick={() => handlePageChange(pageNum)}
                                />
                            )
                        ))}

                        <PaginationTrigger
                            direction="next"
                            data-disabled={page === totalPages}
                            onClick={() => handlePageChange(page + 1)}
                        />
                    </Pagination>
                </div>
            )}
        </>
    )
}
