import type { ImgHTMLAttributes, SyntheticEvent } from "react";
import { iconUrl } from "../lib/iconUrl";
import type { WikiImage } from "../types/wiki";

const FALLBACK_ICON = "assets/items/placeholder.png";

interface MinecraftItemIconProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, "src"> {
  src?: string | null;
  image?: WikiImage;
  label?: string;
}

/** Displays an icon produced from the Minecraft 1.21.10 item model. */
export function MinecraftItemIcon({ src, image, label, onError, loading = "lazy", decoding = "async", ...props }: MinecraftItemIconProps) {
  if (image?.displayPlaceholder) {
    const name = label || props.alt || "未绘制";
    const short = name.match(/[\p{Script=Han}A-Za-z0-9]/gu)?.slice(0, 2).join("") || "缺图";
    const hint = name + " · 资源包暂无专用贴图";
    return <b role="img" aria-label={hint} title={hint} className={"icon-initials " + (props.className || "")}>{short}</b>;
  }
  const handleError = (event: SyntheticEvent<HTMLImageElement>) => {
    onError?.(event);
    const image = event.currentTarget;
    if (image.dataset.fallbackApplied === "true") return;
    image.dataset.fallbackApplied = "true";
    image.src = FALLBACK_ICON;
  };

  return <img {...props} src={(image ? iconUrl(image) : src) || FALLBACK_ICON} loading={loading} decoding={decoding} onError={handleError}/>;
}
