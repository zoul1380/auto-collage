/** Session limits include photos retained by undo/redo. */
export const LIMITS = {
  photos: 30,
  fileBytes: 20 * 1024 * 1024,
  imagePixels: 60_000_000,
  sessionPixels: 160_000_000,
  history: 30,
} as const;
