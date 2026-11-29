import { cn } from "@/components/ui/core/styling"

// Banners used to be widened 5rem to the left so they slid under the slim
// left sidebar. The streaming layout has no inline sidebar (it's a drawer
// opened from the top bar), so banners now span the content width as-is.
export const TRANSPARENT_SIDEBAR_BANNER_IMG_STYLE = cn(
    "",
)
