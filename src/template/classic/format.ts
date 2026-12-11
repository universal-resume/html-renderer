import type { Lang } from "../../renderer.js";

type Location =
	| {
			readonly city?: string | undefined;
			readonly region?: string | undefined;
			readonly countryCode?: string | undefined;
	  }
	| undefined;

const PICTOGRAPHS = /\p{Extended_Pictographic}|\u{FE0F}|\u{200D}|\u{20E3}/gu;

/**
 * A classic resume has no emoji: "🥇 1st Place" reads "1st Place". Markup the
 * text may carry (the `<mark>` of a tailored resume) is kept.
 */
export const clean = (text: string): string =>
	text
		.replace(PICTOGRAPHS, "")
		.replace(/\s{2,}/g, " ")
		.trim();

const capitalize = (text: string) =>
	text.charAt(0).toLocaleUpperCase() + text.slice(1);

/** "Aug 2024", "Août 2024". Dates are first days of months, in UTC. */
export const month = (date: Date, lang: Lang): string =>
	capitalize(
		date.toLocaleString(lang, {
			month: "short",
			year: "numeric",
			timeZone: "UTC",
		}),
	);

const PRESENT = { en: "Present", fr: "aujourd’hui" } as const;

/** "Oct 2023 – Jul 2024", "Oct 2023 – Present", or a single month. */
export const dateRange = (
	{
		date,
		startDate,
		endDate,
	}: {
		date?: Date | undefined;
		startDate?: Date | undefined;
		endDate?: Date | undefined;
	},
	lang: Lang,
): string => {
	if (date) return month(date, lang);
	if (!startDate) return "";
	if (!endDate) return `${month(startDate, lang)} – ${PRESENT[lang]}`;
	const start = month(startDate, lang);
	const end = month(endDate, lang);
	return start === end ? end : `${start} – ${end}`;
};

const countryName = (code: string, lang: Lang): string => {
	try {
		return new Intl.DisplayNames([lang], { type: "region" }).of(code) ?? code;
	} catch {
		return code;
	}
};

/** "Paris, France"; a city written "Lyon, France" keeps its country once. */
export const place = (location: Location, lang: Lang): string => {
	const city = location?.city?.trim();
	const country = location?.countryCode
		? countryName(location.countryCode, lang)
		: undefined;
	if (!city) return country ?? "";
	if (!country || city.toLowerCase().includes(country.toLowerCase()))
		return city;
	return `${city}, ${country}`;
};

/** "linkedin.com/in/jdoe" for "https://www.linkedin.com/in/jdoe/". */
export const shortUrl = (url: URL | string): string =>
	String(url)
		.replace(/^https?:\/\//, "")
		.replace(/^www\./, "")
		.replace(/\/$/, "");

/** "Skills:" in English, "Compétences :" in French. */
export const label = (text: string, lang: Lang): string =>
	lang === "fr" ? `${text} :` : `${text}:`;
