export const TagsHtmlElement = (
	tags: readonly string[] | undefined,
	color: string,
): string => {
	if (!tags || tags.length === 0) return "";
	return `<div class="flex flex-wrap justify-center gap-3.5">${tags.map((tag) => `<span class="text-xs inline-flex items-center font-semibold px-2 py-0.5 bg-${color}-200 text-${color}-800 rounded-full">${tag}</span>`).join("")}</div>`;
};
