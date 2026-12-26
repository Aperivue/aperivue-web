/** First item of a numbered impression without its number, with the notes that belong to it. */
export function firstItem(impression: string): string {
  return impression.split(/\n(?=\d+\. )/)[0].replace(/^\d+\. /, "");
}
