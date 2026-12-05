import type { ImageMetadata } from 'astro';
import { site } from './site';

/**
 * Optional photos listed in src/data/site.yaml. Each entry names a file in src/assets/photos/
 * (or src/assets/uploads/, where the CMS puts uploads). A bare file name or a full path both work.
 * With an empty list this returns [] and no page renders a photo block.
 */
const files = import.meta.glob<{ default: ImageMetadata }>('../assets/{photos,uploads}/*.{jpg,jpeg,png,webp,avif,gif,JPG,JPEG,PNG,WEBP,AVIF,GIF}', { eager: true });

const byName = new Map<string, ImageMetadata>();
for (const [path, mod] of Object.entries(files)) {
  const [folder, name] = path.split('/').slice(-2);
  // A file in photos/ wins over one of the same name in uploads/.
  if (folder === 'photos' || !byName.has(name)) byName.set(name, mod.default);
}

export interface Photo {
  src: ImageMetadata;
  alt: string;
  caption?: string;
}

export const photos: Photo[] = site.photos.map((p) => {
  const name = p.image.trim().split('/').pop()!;
  const src = byName.get(name);
  if (!src) {
    throw new Error(`site.yaml lists the photo "${p.image}", but there is no usable image called "${name}" in src/assets/photos/ or src/assets/uploads/ (jpg, png, webp, avif or gif, with the extension all lower-case or all upper-case). Add the file or remove the entry.`);
  }
  return { src, alt: p.alt, caption: p.caption };
});
