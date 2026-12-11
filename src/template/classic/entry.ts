import { clean } from "./format.js";

/**
 * One item of a section (a position, a degree, an award…), Harvard style: the
 * organization and its place on the first line, the role and the dates on the
 * second, then the summary and the bullets. Every item is its own `<section>`
 * with `data-type` and `data-path`, so the page can be split between items and
 * an app can point at the JSON behind each of them.
 */
export type Entry = {
	type: string;
	path: string;
	/** Bold, left of the first line. */
	title: string;
	/** Where the title links to, if anywhere. */
	url?: URL | string | undefined;
	/** Right of the first line: a place, or the dates of a one-line item. */
	aside?: string | undefined;
	/** Italic, left of the second line. */
	subtitle?: string | undefined;
	/** Right of the second line. */
	dates?: string | undefined;
	summary?: string | undefined;
	highlights?: readonly string[] | undefined;
	/**
	 * Another role at the organization of the item above: its first line is
	 * hidden, unless the item starts a page.
	 */
	continued?: boolean | undefined;
	/** Extra lines under the bullets, such as "Skills: …"; the label has its colon. */
	notes?: ReadonlyArray<{ label: string; text: string }>;
};

const line = (
	left: string,
	right: string | undefined,
	leftClass: string,
	lineClass = "",
) => `
	<div class="${lineClass} flex justify-between items-baseline gap-6">
		<span class="${leftClass}">${left}</span>
		${right ? `<span class="shrink-0 whitespace-nowrap tabular-nums text-gray-800">${right}</span>` : ""}
	</div>`;

export const EntryHtmlElement = (entry: Entry): HTMLElement => {
	const section = document.createElement("section");
	section.classList.add(
		"classic-entry",
		entry.continued ? "pt-1" : "pt-2",
		"pb-1",
	);
	section.setAttribute("data-type", entry.type);
	section.setAttribute("data-path", entry.path);

	const title = clean(entry.title);
	const titleHtml = entry.url
		? `<a href="${entry.url}" target="_blank" rel="noopener noreferrer" class="hover:underline">${title}</a>`
		: title;

	const highlights = (entry.highlights ?? []).map(clean).filter(Boolean);

	section.innerHTML = `
		${line(`<strong class="font-semibold text-gray-950">${titleHtml}</strong>`, entry.aside, "", "classic-title-line")}
		${entry.subtitle || entry.dates ? line(clean(entry.subtitle ?? ""), entry.dates, "italic") : ""}
		${entry.summary ? `<p class="mt-1 text-pretty">${clean(entry.summary)}</p>` : ""}
		${
			highlights.length > 0
				? `<ul class="mt-1 list-disc pl-[1.15em] marker:text-gray-500 text-pretty">${highlights
						.map((highlight) => `<li class="pl-[0.2em]">${highlight}</li>`)
						.join("")}</ul>`
				: ""
		}
		${(entry.notes ?? [])
			.filter((note) => note.text)
			.map(
				(note) =>
					`<p class="mt-1 text-pretty"><span class="italic">${note.label}</span> ${note.text}</p>`,
			)
			.join("")}
	`;
	if (entry.continued) {
		section
			.querySelector<HTMLElement>(".classic-title-line")
			?.style.setProperty("display", "none");
	}
	return section;
};

/** Shows the first line of a continued item again, when it starts a page. */
export const showTitleLine = (element: HTMLElement) => {
	element
		.querySelector<HTMLElement>(".classic-title-line")
		?.style.removeProperty("display");
};

/** A line of the closing section: "<b>Languages:</b> French (bilingual), …"; the label has its colon. */
export const LineHtmlElement = (
	type: string,
	path: string,
	label: string,
	text: string,
): HTMLElement => {
	const section = document.createElement("section");
	section.classList.add("classic-entry", "pt-1", "text-pretty");
	section.setAttribute("data-type", type);
	section.setAttribute("data-path", path);
	section.innerHTML = `<p><strong class="font-semibold text-gray-950">${clean(label)}</strong> ${text}</p>`;
	return section;
};
