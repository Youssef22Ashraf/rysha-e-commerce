import type { Photo } from "@/core/product"

/** Columns for a grid in which all photos are equally high, and each keeps its own shape. */
export const columnsFor = (photos: readonly Photo[]): string =>
  photos.map(({ width, height }) => `minmax(0, ${(width / height).toFixed(3)}fr)`).join(" ")
