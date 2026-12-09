export const HighlightsHtmlElement = (
	highlights: readonly string[] | undefined,
): string => {
	if (!highlights || highlights.length === 0) return "";
	return `<ul class="list-disc list-inside text-xs leading-relaxed text-gray-700 marker:text-gray-400 py-2 text-pretty">${highlights.map((highlight) => `<li>${highlight}</li>`).join("")}</ul>`;
};
