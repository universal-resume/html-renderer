import { clean } from "./format.js";

/**
 * One item of a section, on a single heading line: "<b>Organization</b> /
 * Role (kind)" on the left, "dates · place" on the right; then the summary,
 * the bullets and the keywords as badges. Every item is its own `<section>`
 * with `data-type` and `data-path`, so the page can be split between items and
 * an app can point at the JSON behind each of them.
 */
export type Entry = {
	type: string;
	path: string;
	/** Bold: the organization, the degree's school, the award… */
	title: string;
	/** Where the title links to, if anywhere. */
	url?: URL | string | undefined;
	/** After a slash: the role, the degree, the issuer… */
	role?: string | undefined;
	/** In parentheses after the role: "Freelance", "Internship"… */
	kind?: string | undefined;
	/** Right of the heading line, joined with a dot: dates, place. */
	meta?: ReadonlyArray<string | undefined>;
	summary?: string | undefined;
	highlights?: readonly string[] | undefined;
	tags?: readonly string[] | undefined;
	/** Extra lines, such as "Coursework: …"; the label has its colon. */
	notes?: ReadonlyArray<{ label: string; text: string }>;
	/**
	 * Another role at the organization of the item above: the organization is
	 * left out of the heading, unless the item starts a page.
	 */
	continued?: boolean | undefined;
};

const SEPARATOR = `<span class="mx-1.5 text-gray-300">/</span>`;

/** Keywords as quiet outlined badges. */
export const badges = (tags: readonly string[], size = "text-[10.5px]") =>
	tags
		.map(clean)
		.filter(Boolean)
		.map(
			(tag) =>
				`<span class="${size} inline-flex items-center px-1.5 py-px rounded border border-gray-300 text-gray-600 leading-snug">${tag}</span>`,
		)
		.join("");

export const EntryHtmlElement = (
	entry: Entry,
	primary: string,
): HTMLElement => {
	const section = document.createElement("section");
	section.classList.add(
		"accent-entry",
		entry.continued ? "pt-1" : "pt-2.5",
		"pb-0.5",
	);
	section.setAttribute("data-type", entry.type);
	section.setAttribute("data-path", entry.path);

	const title = clean(entry.title);
	const titleHtml = entry.url
		? `<a href="${entry.url}" target="_blank" rel="noopener noreferrer" class="hover:underline">${title}</a>`
		: title;
	const role = entry.role
		? `<span class="text-gray-800">${clean(entry.role)}</span>${entry.kind ? ` <span class="text-gray-500">(${entry.kind})</span>` : ""}`
		: "";
	const meta = (entry.meta ?? []).filter(Boolean).join(" · ");
	const highlights = (entry.highlights ?? []).map(clean).filter(Boolean);
	const tags = badges(entry.tags ?? []);

	section.innerHTML = `
		<div class="flex justify-between items-baseline gap-6">
			<span class="text-pretty"><strong class="accent-title font-semibold text-gray-950"${entry.continued ? ` style="display:none"` : ""}>${titleHtml}</strong>${entry.continued || !role ? "" : SEPARATOR}${role}</span>
			${meta ? `<span class="shrink-0 whitespace-nowrap tabular-nums text-[11.5px] text-gray-500">${meta}</span>` : ""}
		</div>
		${entry.summary ? `<p class="mt-0.5 text-gray-700 text-pretty">${clean(entry.summary)}</p>` : ""}
		${
			highlights.length > 0
				? `<ul class="mt-0.5 text-pretty">${highlights
						.map(
							(highlight) =>
								`<li class="relative pl-3.5"><span class="absolute left-0 font-semibold text-${primary}-600" aria-hidden="true">›</span>${highlight}</li>`,
						)
						.join("")}</ul>`
				: ""
		}
		${(entry.notes ?? [])
			.filter((note) => note.text)
			.map(
				(note) =>
					`<p class="mt-0.5 text-gray-700 text-pretty"><span class="font-medium text-gray-900">${note.label}</span> ${note.text}</p>`,
			)
			.join("")}
		${tags ? `<div class="mt-1.5 flex flex-wrap gap-1">${tags}</div>` : ""}
	`;
	if (entry.continued) section.dataset.continued = "true";
	return section;
};

/**
 * Shows the organization of a continued item again, when it starts a page:
 * the heading reads "Organization / Role" there too.
 */
export const showTitle = (element: HTMLElement) => {
	if (element.dataset.continued !== "true") return;
	const title = element.querySelector<HTMLElement>(".accent-title");
	if (!title) return;
	title.style.removeProperty("display");
	title.insertAdjacentHTML("afterend", SEPARATOR);
	delete element.dataset.continued;
};

/** A plain line: "<b>Languages:</b> French (native) · English (fluent)". */
export const LineHtmlElement = (
	type: string,
	path: string,
	label: string,
	text: string,
): HTMLElement => {
	const section = document.createElement("section");
	section.classList.add("accent-entry", "pt-1.5", "text-pretty");
	section.setAttribute("data-type", type);
	section.setAttribute("data-path", path);
	section.innerHTML = `<p><strong class="font-semibold text-gray-950">${clean(label)}</strong> <span class="text-gray-700">${text}</span></p>`;
	return section;
};
