import type { Employment } from "@universal-resume/ts-schema";

import type { Lang, Theme } from "../../../renderer.js";
import { DateHtmlElement, SubDateHtmlElement } from "../component/date.js";
import { HighlightsHtmlElement } from "../component/highlights.js";
import { SectionLayout } from "../component/layout.js";
import { LinkHtmlElement } from "../component/link.js";
import { LocationHtmlElement } from "../component/location.js";
import { SummaryHtmlElement } from "../component/summary.js";
import { TagsHtmlElement } from "../component/tags.js";
import { TitleHtmlElement } from "../component/title.js";
import { TypeHtmlElement } from "../component/type.js";

const i18n = {
	en: {
		at: "at",
	},
	fr: {
		at: "chez",
	},
} as const;

export function EmploymentHtmlElement(
	{
		position,
		organization,
		location,
		startDate,
		endDate,
		summary,
		highlights,
		url,
		type,
		tags,
	}: Employment.Type,
	theme: Theme,
	lang: Lang,
	path: string,
) {
	return {
		build: () => {
			const main = `
                ${TitleHtmlElement({
									title: `<span class="text-sm text-gray-900"><span class="font-semibold">${position}</span> <span class="text-gray-500">${i18n[lang].at}</span> <span class="font-semibold">${organization.name}</span></span>`,
								})}
                ${LocationHtmlElement(location, theme)}
                ${LinkHtmlElement(url, theme)}
                ${SummaryHtmlElement(summary)}
                ${HighlightsHtmlElement(highlights)}
                ${TagsHtmlElement(tags, theme.color.primary)}
	`;
			const sidebar = `${DateHtmlElement({ startDate, endDate }, lang)} ${TypeHtmlElement({ type: "employment" }, lang, theme.color.secondary)} ${TypeHtmlElement({ type }, lang, theme.color.primary)} ${SubDateHtmlElement({ startDate, endDate }, lang)} `;
			return SectionLayout("work", path, theme, main, sidebar);
		},
	};
}
