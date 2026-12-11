import type { Basics } from "@universal-resume/ts-schema";
import type { Lang } from "../../renderer.js";
import { clean, place, shortUrl } from "./format.js";

/**
 * Name, headline and one line of contact details, centered; then the summary.
 * No photo, no birth date, no nationality: a US recruiter is told to discard a
 * resume that shows them. The section has no nested `div > div`, so an app
 * looking for a photo to decorate finds none.
 */
export const HeaderHtmlElement = (
	basics: Basics.Type,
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
		basics.contact?.email
			? link(`mailto:${basics.contact.email}`, String(basics.contact.email))
			: "",
		basics.contact?.phone
			? link(
					`tel:${String(basics.contact.phone).replace(/\s/g, "")}`,
					String(basics.contact.phone),
				)
			: "",
		...urls.map((url) => link(url, shortUrl(url))),
	].filter(Boolean);

	const section = document.createElement("section");
	section.classList.add("classic-header", "pb-2", "text-center");
	section.setAttribute("data-type", "header");
	section.innerHTML = `
		<h1 class="text-[25px] leading-tight font-semibold tracking-[0.06em] uppercase text-black">${clean(basics.name)}</h1>
		${basics.headline ? `<p class="mt-0.5 text-[14.5px] italic text-gray-800">${clean(basics.headline)}</p>` : ""}
		${contact.length > 0 ? `<p class="mt-1.5 text-[12.5px] text-gray-800">${contact.map((item) => `<span class="whitespace-nowrap">${item}</span>`).join(`<span class="mx-2 text-gray-400">·</span> `)}</p>` : ""}
		${basics.summary ? `<p class="mt-3 text-left text-pretty">${clean(basics.summary)}</p>` : ""}
	`;
	return section;
};
