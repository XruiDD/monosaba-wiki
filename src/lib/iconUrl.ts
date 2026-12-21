import type { WikiImage } from "../types/wiki";

/** Keep the URL stable until the pack actually changes a rendered image. */
export function iconUrl(image: WikiImage) {
  if (image.displayPlaceholder) return undefined;
  return image.sha256 ? image.path + "?v=" + image.sha256.slice(0, 12) : image.path;
}
