import type { Basics, Skill } from "@universal-resume/ts-schema";
import type { Lang } from "../../renderer.js";
import { clean, place, shortUrl } from "./format.js";

/**
 * Name, headline and contact details beside a bar of the theme's color, then
 * the summary. No photo: the section has no nested `div > div`, so an app
 * looking for a photo to decorate finds none.
 */
export const HeaderHtmlElement = (
	basics: Basics.Type,
	primary: string,
	lang: Lang,
): HTMLElement => {
	const link = (href: string, text: string) =>
		`<a href="${href}" target="_blank" rel="noopener noreferrer" class="hover:underline">${text}</a>`;

	const urls = [
		basics.contact?.linkedin,
		...(basics.profiles ?? []).map((profile) => profile.url),
		basics.website,
	]
		.filter((url): url is NonNullable<typeof url> => Boolean(url))
		.map((url) => String(url))
		.filter(
			(url, index, all) =>
				all.findIndex((other) => shortUrl(other) === shortUrl(url)) === index,
		);

	const contact = [
		place(basics.location, lang),
		basics.contact?.phone
			? link(
					`tel:${String(basics.contact.phone).replace(/\s/g, "")}`,
					String(basics.contact.phone),
				)
			: "",
		basics.contact?.email
			? link(`mailto:${basics.contact.email}`, String(basics.contact.email))
			: "",
		...urls.map((url) => link(url, shortUrl(url))),
	].filter(Boolean);

	const section = document.createElement("section");
	section.classList.add("accent-header", "pb-1");
	section.setAttribute("data-type", "header");
	section.innerHTML = `
		<div class="border-l-4 border-${primary}-600 pl-4 py-0.5">
			<h1 class="text-[28px] leading-none font-bold tracking-tight text-gray-950">${clean(basics.name)}</h1>
			${basics.headline ? `<p class="mt-1.5 text-[15px] font-medium text-${primary}-700">${clean(basics.headline)}</p>` : ""}
			${contact.length > 0 ? `<p class="mt-1 text-[11.5px] text-gray-500">${contact.map((item) => `<span class="whitespace-nowrap">${item}</span>`).join(`<span class="mx-1.5 text-gray-300">/</span> `)}</p>` : ""}
		</div>
		${basics.summary ? `<p class="mt-3 text-gray-800 text-pretty">${clean(basics.summary)}</p>` : ""}
	`;
	return section;
};

/** Key skills shown, the first of the list: the rest is kept, not shown. */
const MAX_KEY_SKILLS = 10;

/**
 * The first skill tags as badges. The first ones, the most important in a
 * tailored resume, are tinted with the theme's color; the rest are outlined.
 */
export const KeySkillsHtmlElement = (
	skills: readonly Skill.Type[],
	primary: string,
	tinted = 5,
): HTMLElement | undefined => {
	const tags = [
		...new Set(skills.flatMap((skill) => skill.tags ?? []).map(clean)),
	]
		.filter(Boolean)
		.slice(0, MAX_KEY_SKILLS);
	if (tags.length === 0) return undefined;

	const section = document.createElement("section");
	section.classList.add("accent-entry", "pt-2", "flex", "flex-wrap", "gap-1.5");
	section.setAttribute("data-type", "skills");
	section.setAttribute("data-path", "skills");
	section.innerHTML = tags
		.map((tag, index) =>
			index < tinted
				? `<span class="text-[11.5px] inline-flex items-center px-2 py-0.5 rounded-md border border-${primary}-200 bg-${primary}-50 text-${primary}-800 font-medium">${tag}</span>`
				: `<span class="text-[11.5px] inline-flex items-center px-2 py-0.5 rounded-md border border-gray-300 text-gray-700">${tag}</span>`,
		)
		.join("");
	return section;
};
