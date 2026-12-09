export const SummaryHtmlElement = (summary: string | undefined): string => {
	if (!summary) return "";
	return `<p class="text-xs leading-relaxed text-gray-700 py-2 text-center text-pretty">${summary}</p>`;
};
