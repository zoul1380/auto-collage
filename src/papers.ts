export const papers = [
  { color: '#f2e9d8', name: 'Oat paper' },
  { color: '#e4e9de', name: 'Sage paper' },
  { color: '#eeded6', name: 'Rose paper' },
  { color: '#dfe7eb', name: 'Blue paper' },
  { color: '#faf9f6', name: 'White paper' },
  { color: '#303c37', name: 'Forest paper' },
];

export function isCustomPaper(color: string) {
  return !papers.some((paper) => paper.color === color);
}
