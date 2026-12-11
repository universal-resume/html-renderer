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
	showTitleLine,
} from "./classic/entry.js";
import { clean, dateRange, label, place } from "./classic/format.js";
import { HeaderHtmlElement } from "./classic/header.js";
import { i18n } from "./classic/i18n.js";

/**
 * A sober, one-column resume in the Harvard style: serif type, black on white,
 * no photo, sections under a ruled heading, organization and dates on the
 * same line. It reads top to bottom, as an applicant tracking system does.
 * The theme is ignored on purpose: black only, the opposite of chronology.
 * Independent of the other templates: it shares nothing with them but the
 * page.
 */

const FONT_URLS = [
	"https://cdn.jsdelivr.net/npm/@fontsource-variable/source-serif-4@5.3.2/wght.css",
	"https://cdn.jsdelivr.net/npm/@fontsource-variable/source-serif-4@5.3.2/wght-italic.css",
];
const FONT_FAMILY = `"Source Serif 4 Variable", Georgia, "Times New Roman", serif`;

const loadFont = async () => {
	await Promise.all(
		FONT_URLS.map((href, index) => {
			const id = `classic-font-${index}`;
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
		["400", "600", "italic 400"].map((style) =>
			document.fonts
				.load(`${style} 13px "Source Serif 4 Variable"`)
				.catch(() => []),
		),
	);
};

type Page = { content: HTMLElement };

const createPage = (actions: RendererActions): Page => {
	const root = document.createElement("div");
	root.classList.add("classic-template-page", "bg-white", "text-gray-900");
	// Inline, not utility classes: pages are measured before a stylesheet
	// generated on the fly (Tailwind's CDN) would apply.
	Object.assign(root.style, {
		height: "100%",
		boxSizing: "border-box",
		padding: "15mm 17mm 13mm",
		fontFamily: FONT_FAMILY,
		fontFeatureSettings: "normal",
		fontSize: "13px",
		lineHeight: "1.38",
	});

	const content = document.createElement("div");
	content.classList.add("classic-content");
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

const heading = (text: string) => {
	const element = document.createElement("h2");
	element.classList.add(
		"classic-heading",
		"mt-3",
		"pb-[1px]",
		"border-b",
		"border-black",
		"text-[12.5px]",
		"font-semibold",
		"uppercase",
		"tracking-[0.12em]",
		"text-black",
	);
	element.textContent = text;
	return element;
};

/**
 * Lays the blocks out page after page. A heading never ends a page: it moves
 * to the next one with the first item under it.
 */
const Layout = (actions: RendererActions) => {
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
		elements[0]?.classList.remove("mt-3");
		for (const element of elements) showTitleLine(element);
		for (const element of elements) page.content.appendChild(element);
	};

	return {
		section: async (title: string, items: HTMLElement[]) => {
			const [first, ...rest] = items;
			if (!first) return;
			await append([heading(title), first]);
			for (const item of rest) await append([item]);
		},
		block: (element: HTMLElement) => append([element]),
	};
};

const byStartDesc = <T>(items: readonly T[], date: (item: T) => Date) =>
	items
		.map((item, index) => ({ item, index }))
		.sort((a, b) => date(b.item).getTime() - date(a.item).getTime());

const withKind = (role: string, kind: string) =>
	kind
		? `${clean(role)} <span class="not-italic text-gray-700">(${kind})</span>`
		: clean(role);

const employmentEntry = (
	employment: Employment.Type,
	index: number,
	lang: Lang,
	previous?: Employment.Type,
): Entry => ({
	continued:
		previous !== undefined &&
		previous.organization.name === employment.organization.name &&
		place(previous.location ?? previous.organization.location, lang) ===
			place(employment.location ?? employment.organization.location, lang),
	type: "work",
	path: `employments.${index}`,
	title: employment.organization.name,
	url: employment.url,
	aside: place(employment.location ?? employment.organization.location, lang),
	subtitle: withKind(
		employment.position,
		i18n[lang].employment[employment.type],
	),
	dates: dateRange(employment, lang),
	summary: employment.summary,
	highlights: employment.highlights,
	notes: [
		{
			label: label(i18n[lang].skills, lang),
			text: (employment.tags ?? []).map(clean).filter(Boolean).join(", "),
		},
	],
});

const educationEntry = (
	education: Education.Type,
	index: number,
	lang: Lang,
): Entry => ({
	type: "education",
	path: `education.${index}`,
	title: education.organization.name,
	url: education.url,
	aside: place(education.location ?? education.organization.location, lang),
	subtitle: [education.type, education.area]
		.filter(Boolean)
		.join(` ${i18n[lang].in} `),
	dates: dateRange(education, lang),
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
	aside: place(initiative.location, lang),
	subtitle: withKind(
		initiative.position,
		i18n[lang].initiative[initiative.type],
	),
	dates: dateRange(initiative, lang),
	summary: initiative.summary,
	highlights: initiative.highlights,
	notes: [
		{
			label: label(i18n[lang].skills, lang),
			text: (initiative.tags ?? []).map(clean).filter(Boolean).join(", "),
		},
	],
});

const awardEntry = (award: Award.Type, index: number, lang: Lang): Entry => ({
	type: "award",
	path: `awards.${index}`,
	title: `${award.title}<span class="font-normal">, ${award.issuer.name}</span>`,
	aside: dateRange(award, lang),
	summary: award.summary,
});

const certificateEntry = (
	certificate: Certificate.Type,
	index: number,
	lang: Lang,
): Entry => ({
	type: "certificate",
	path: `certificates.${index}`,
	title: `${certificate.name}<span class="font-normal">, ${certificate.issuer.name}</span>`,
	url: certificate.url,
	aside: dateRange(certificate, lang),
});

const publicationEntry = (
	publication: Publication.Type,
	index: number,
	lang: Lang,
): Entry => ({
	type: "publication",
	path: `publications.${index}`,
	title: publication.publisher
		? `${publication.name}<span class="font-normal">, ${publication.publisher.name}</span>`
		: publication.name,
	url: publication.url,
	aside: dateRange(publication, lang),
	summary: publication.summary,
});

/**
 * Students and graduates lead with their education, as Harvard advises;
 * anyone with a position beyond an internship leads with experience.
 */
const educationFirst = (resume: Resume.Type) =>
	(resume.education?.length ?? 0) > 0 &&
	!(resume.employments ?? []).some(
		(employment) =>
			employment.type !== "internship" && employment.type !== "apprenticeship",
	);

export async function classic(
	resume: Resume.Type,
	_theme: Theme,
	lang: Lang,
	actions: RendererActions,
) {
	await loadFont();
	const t = i18n[lang];
	const layout = Layout(actions);

	await layout.block(HeaderHtmlElement(resume.basics, lang));

	const experience = () =>
		layout.section(
			t.experience,
			byStartDesc(resume.employments ?? [], (item) => item.startDate).map(
				({ item, index }, position, sorted) =>
					EntryHtmlElement(
						employmentEntry(item, index, lang, sorted[position - 1]?.item),
					),
			),
		);
	const education = () =>
		layout.section(
			t.education,
			byStartDesc(resume.education ?? [], (item) => item.startDate).map(
				({ item, index }) =>
					EntryHtmlElement(educationEntry(item, index, lang)),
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
			({ item, index }) => EntryHtmlElement(initiativeEntry(item, index, lang)),
		),
	);
	await layout.section(
		t.awards,
		byStartDesc(resume.awards ?? [], (item) => item.date).map(
			({ item, index }) => EntryHtmlElement(awardEntry(item, index, lang)),
		),
	);
	await layout.section(
		t.certificates,
		byStartDesc(resume.certificates ?? [], (item) => item.date).map(
			({ item, index }) =>
				EntryHtmlElement(certificateEntry(item, index, lang)),
		),
	);
	await layout.section(
		t.publications,
		byStartDesc(resume.publications ?? [], (item) => item.date).map(
			({ item, index }) =>
				EntryHtmlElement(publicationEntry(item, index, lang)),
		),
	);

	const lines: HTMLElement[] = [];
	for (const [index, skill] of (resume.skills ?? []).entries()) {
		const tags = (skill.tags ?? []).map(clean).filter(Boolean);
		if (tags.length > 0)
			lines.push(
				LineHtmlElement(
					"skills",
					`skills.${index}`,
					label(skill.name, lang),
					tags.join(", "),
				),
			);
	}
	const languages = (resume.languages ?? [])
		.map((language) =>
			language.fluency
				? `${clean(language.name)} (${t.fluency[language.fluency]})`
				: clean(language.name),
		)
		.join(", ");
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
		.join(", ");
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
