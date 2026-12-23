export const DISH_IMAGE_VERSION = '2';

export function withDishImageVersion(src: string): string {
  if (!src) return src;
  if (src.startsWith('http://') || src.startsWith('https://') || src.startsWith('data:')) {
    return src;
  }
  const separator = src.includes('?') ? '&' : '?';
  if (src.includes('v=')) return src;
  return `${src}${separator}v=${DISH_IMAGE_VERSION}`;
}
