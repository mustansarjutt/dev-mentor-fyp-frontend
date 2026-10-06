const listFormat = new Intl.ListFormat("en", {
  style: "long",
  type: "conjunction",
});

export const formatList = (items: string[]) => listFormat.format(items);

export const plural = (count: number, word: string, pluralWord = `${word}s`) =>
  `${count} ${count === 1 ? word : pluralWord}`;

export function findingsLabel(bugs: number, suggestions: number) {
  const parts = [
    bugs > 0 ? plural(bugs, "bug") : null,
    suggestions > 0 ? plural(suggestions, "suggestion") : null,
  ].filter(Boolean);
  return parts.length > 0 ? parts.join(" · ") : "no issues";
}

const todayFormat = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
});

export const formatToday = () => todayFormat.format(new Date());
