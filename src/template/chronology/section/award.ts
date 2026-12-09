import type { Award } from "@universal-resume/ts-schema";
import type { Lang, Theme } from "../../../renderer.js";
import { DateHtmlElement, SubDateHtmlElement } from "../component/date.js";
import { SectionLayout } from "../component/layout.js";
import { LocationHtmlElement } from "../component/location.js";
import { SummaryHtmlElement } from "../component/summary.js";
import { TagsHtmlElement } from "../component/tags.js";
import { TitleHtmlElement } from "../component/title.js";
import { TypeHtmlElement } from "../component/type.js";

const i18n = {
	en: {
		from: "from",
	},
	fr: {
		from: "par",
	},
} as const;

export function AwardHtmlElement(
	{ issuer, date, summary, location, tags, title }: Award.Type,
	theme: Theme,
	lang: Lang,
	path: string,
) {
	return {
		build: () => {
			const main = `
                ${TitleHtmlElement({
									title: `<span class="text-sm text-gray-900"><span class="font-semibold">${title}</span> <span class="text-gray-500">${i18n[lang].from}</span> <span class="font-semibold">${issuer.name}</span></span>`,
								})}
                ${LocationHtmlElement(location, theme)}
                ${SummaryHtmlElement(summary)}
                ${TagsHtmlElement(tags, theme.color.primary)}
            `;
			const sidebar = `${DateHtmlElement({ date }, lang)} ${TypeHtmlElement({ type: "award" }, lang, theme.color.secondary)} ${SubDateHtmlElement({ date }, lang)}`;
			return SectionLayout("award", path, theme, main, sidebar);
		},
	};
}
