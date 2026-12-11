import type {
	Award,
	Certificate,
	Education,
	Employment,
	Initiative,
	Publication,
	Resume,
} from "@universal-resume/ts-schema";
import type { Lang, Theme } from "../renderer.js";
import type { RendererActions } from "../template.js";
import {
	type Entry,
	EntryHtmlElement,
	LineHtmlElement,
	showTitle,
} from "./accent/entry.js";
import { clean, dateRange, label, place } from "./accent/format.js";
import { HeaderHtmlElement, KeySkillsHtmlElement } from "./accent/header.js";
import { i18n } from "./accent/i18n.js";

/**
 * A one-column resume for everyone: sans-serif type, one accent from
 * the theme's primary color (the bar beside the name, the headings, the
 * bullets, the first skills), keywords as quiet badges, each position on one
 * heading line. No photo. It reads top to bottom, as an applicant tracking
 * system does. Independent of the other templates: it shares nothing with
 * them but the page.
 */

const FONT_URLS = [
	"https://cdn.jsdelivr.net/npm/@fontsource-variable/dm-sans@5.3.1/wght.css",
	"https://cdn.jsdelivr.net/npm/@fontsource-variable/dm-sans@5.3.1/wght-italic.css",
];
const FONT_FAMILY = `"DM Sans Variable", ui-sans-serif, system-ui, sans-serif`;

const loadFont = async () => {
	await Promise.all(
		FONT_URLS.map((href, index) => {
			const id = `accent-font-${index}`;
			if (document.getElementById(id)) return Promise.resolve();
			const link = document.createElement("link");
			link.id = id;
			link.rel = "stylesheet";
			link.href = href;
			const loaded = new Promise<void>((resolve) => {
				link.addEventListener("load", () => resolve());
				link.addEventListener("error", () => resolve());
			});
			document.head.appendChild(link);
			return loaded;
		}),
	);
	// Items are measured to split pages, so the font must be ready first.
	await Promise.all(
		["400", "500", "600", "700"].map((weight) =>
			document.fonts.load(`${weight} 13px "DM Sans Variable"`).catch(() => []),
		),
	);
};

type Page = { content: HTMLElement };

const createPage = (actions: RendererActions): Page => {
	const root = document.createElement("div");
	root.classList.add("accent-template-page", "bg-white", "text-gray-900");
	// Inline, not utility classes: pages are measured before a stylesheet
	// generated on the fly (Tailwind's CDN) would apply.
	Object.assign(root.style, {
		height: "100%",
		boxSizing: "border-box",
		padding: "14mm 16mm 12mm",
		fontFamily: FONT_FAMILY,
		fontFeatureSettings: "normal",
		fontSize: "12.5px",
		lineHeight: "1.45",
	});

	const content = document.createElement("div");
	content.classList.add("accent-content");
	Object.assign(content.style, {
		height: "100%",
		display: "flex",
		flexDirection: "column",
	});
	root.appendChild(content);

	actions.addPage().element.appendChild(root);
	return { content };
};

/** Utility classes generated on the fly apply by the next frame. */
const nextFrame = () =>
	new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

const overflows = async (page: Page) => {
	await nextFrame();
	return page.content.scrollHeight > page.content.clientHeight + 0.5;
};

/** "Experience ————————", the title in the theme's color, a hairline after. */
const heading = (text: string, primary: string) => {
	const element = document.createElement("h2");
	element.classList.add(
		"accent-heading",
		"mt-4",
		"flex",
		"items-center",
		"gap-3",
		"text-[13.5px]",
		"font-semibold",
		`text-${primary}-700`,
	);
	element.innerHTML = `<span class="shrink-0">${text}</span><span class="flex-1 border-t border-gray-200" aria-hidden="true"></span>`;
	return element;
};

/**
 * Lays the blocks out page after page. A heading never ends a page: it moves
 * to the next one with the first item under it.
 */
const Layout = (actions: RendererActions, primary: string) => {
	let page = createPage(actions);

	const append = async (elements: HTMLElement[]) => {
		for (const element of elements) page.content.appendChild(element);
		if (
			!(await overflows(page)) ||
			page.content.childElementCount === elements.length
		)
			return;
		for (const element of elements) element.remove();
		page = createPage(actions);
		elements[0]?.classList.remove("mt-4");
		for (const element of elements) showTitle(element);
		for (const element of elements) page.content.appendChild(element);
	};

	return {
		section: async (title: string, items: HTMLElement[]) => {
			const [first, ...rest] = items;
			if (!first) return;
			await append([heading(title, primary), first]);
			for (const item of rest) await append([item]);
		},
		block: (element: HTMLElement) => append([element]),
	};
};

const byStartDesc = <T>(items: readonly T[], date: (item: T) => Date) =>
	items
		.map((item, index) => ({ item, index }))
		.sort((a, b) => date(b.item).getTime() - date(a.item).getTime());

const employmentEntry = (
	employment: Employment.Type,
	index: number,
	lang: Lang,
	previous?: Employment.Type,
): Entry => {
	const where = place(
		employment.location ?? employment.organization.location,
		lang,
	);
	return {
		continued:
			previous !== undefined &&
			previous.organization.name === employment.organization.name &&
			place(previous.location ?? previous.organization.location, lang) ===
				where,
		type: "work",
		path: `employments.${index}`,
		title: employment.organization.name,
		url: employment.url,
		role: employment.position,
		kind: i18n[lang].employment[employment.type],
		meta: [dateRange(employment, lang), where],
		summary: employment.summary,
		highlights: employment.highlights,
		tags: employment.tags,
	};
};

const educationEntry = (
	education: Education.Type,
	index: number,
	lang: Lang,
): Entry => ({
	type: "education",
	path: `education.${index}`,
	title: education.organization.name,
	url: education.url,
	role: [education.type, education.area]
		.filter(Boolean)
		.join(` ${i18n[lang].in} `),
	meta: [
		dateRange(education, lang),
		place(education.location ?? education.organization.location, lang),
	],
	notes: [
		{
			label: label(i18n[lang].score, lang),
			text: education.score ? clean(String(education.score)) : "",
		},
		{
			label: label(i18n[lang].coursework, lang),
			text: (education.courses ?? [])
				.map((course) => clean(course.name))
				.join(", "),
		},
	],
});

const initiativeEntry = (
	initiative: Initiative.Type,
	index: number,
	lang: Lang,
): Entry => ({
	type: "project",
	path: `initiatives.${index}`,
	title: initiative.organization
		? `${initiative.name}, ${initiative.organization.name}`
		: initiative.name,
	url: initiative.url,
	role: initiative.position,
	kind: i18n[lang].initiative[initiative.type],
	meta: [dateRange(initiative, lang), place(initiative.location, lang)],
	summary: initiative.summary,
	highlights: initiative.highlights,
	tags: initiative.tags,
});

const awardEntry = (award: Award.Type, index: number, lang: Lang): Entry => ({
	type: "award",
	path: `awards.${index}`,
	title: award.title,
	role: award.issuer.name,
	meta: [dateRange(award, lang)],
	summary: award.summary,
});

const certificateEntry = (
	certificate: Certificate.Type,
	index: number,
	lang: Lang,
): Entry => ({
	type: "certificate",
	path: `certificates.${index}`,
	title: certificate.name,
	url: certificate.url,
	role: certificate.issuer.name,
	meta: [dateRange(certificate, lang)],
});

const publicationEntry = (
	publication: Publication.Type,
	index: number,
	lang: Lang,
): Entry => ({
	type: "publication",
	path: `publications.${index}`,
	title: publication.name,
	url: publication.url,
	role: publication.publisher?.name,
	meta: [dateRange(publication, lang)],
	summary: publication.summary,
});

/**
 * Students and graduates lead with their education; anyone with a position
 * beyond an internship leads with experience.
 */
const educationFirst = (resume: Resume.Type) =>
	(resume.education?.length ?? 0) > 0 &&
	!(resume.employments ?? []).some(
		(employment) =>
			employment.type !== "internship" && employment.type !== "apprenticeship",
	);

export async function accent(
	resume: Resume.Type,
	theme: Theme,
	lang: Lang,
	actions: RendererActions,
) {
	await loadFont();
	const t = i18n[lang];
	const primary = theme.color.primary;
	const layout = Layout(actions, primary);
	const entry = (value: Entry) => EntryHtmlElement(value, primary);

	await layout.block(HeaderHtmlElement(resume.basics, primary, lang));

	const skills = KeySkillsHtmlElement(resume.skills ?? [], primary);
	if (skills) await layout.section(t.keySkills, [skills]);

	const experience = () =>
		layout.section(
			t.experience,
			byStartDesc(resume.employments ?? [], (item) => item.startDate).map(
				({ item, index }, position, sorted) =>
					entry(employmentEntry(item, index, lang, sorted[position - 1]?.item)),
			),
		);
	const education = () =>
		layout.section(
			t.education,
			byStartDesc(resume.education ?? [], (item) => item.startDate).map(
				({ item, index }) => entry(educationEntry(item, index, lang)),
			),
		);

	if (educationFirst(resume)) {
		await education();
		await experience();
	} else {
		await experience();
		await education();
	}

	await layout.section(
		t.projects,
		byStartDesc(resume.initiatives ?? [], (item) => item.startDate).map(
			({ item, index }) => entry(initiativeEntry(item, index, lang)),
		),
	);
	await layout.section(
		t.awards,
		byStartDesc(resume.awards ?? [], (item) => item.date).map(
			({ item, index }) => entry(awardEntry(item, index, lang)),
		),
	);
	await layout.section(
		t.certificates,
		byStartDesc(resume.certificates ?? [], (item) => item.date).map(
			({ item, index }) => entry(certificateEntry(item, index, lang)),
		),
	);
	await layout.section(
		t.publications,
		byStartDesc(resume.publications ?? [], (item) => item.date).map(
			({ item, index }) => entry(publicationEntry(item, index, lang)),
		),
	);

	const lines: HTMLElement[] = [];
	const languages = (resume.languages ?? [])
		.map((language) =>
			language.fluency
				? `${clean(language.name)} (${t.fluency[language.fluency]})`
				: clean(language.name),
		)
		.join(" · ");
	if (languages)
		lines.push(
			LineHtmlElement(
				"languages",
				"languages",
				label(t.languages, lang),
				languages,
			),
		);
	const interests = (resume.interests ?? [])
		.map((interest) => clean(interest.name))
		.join(" · ");
	if (interests)
		lines.push(
			LineHtmlElement(
				"interests",
				"interests",
				label(t.interests, lang),
				interests,
			),
		);
	await layout.section(t.additional, lines);
}
