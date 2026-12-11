import type { Resume } from "@universal-resume/ts-schema";
import type { Lang, Theme } from "./renderer.js";
import { accent } from "./template/accent.js";
import { chronology } from "./template/chronology.js";
import { classic } from "./template/classic.js";

export const TEMPLATES = {
	chronology: chronology,
	classic: classic,
	accent: accent,
} as const;
export const DEFAULT_TEMPLATE: TemplateId = "chronology";

export type TemplateId = keyof typeof TEMPLATES;

export type Page = {
	index: number;
	element: HTMLElement;
};

export type RendererActions = {
	addPage: () => Page;
	getPages: () => Page[];
};

const FONT_URL =
	"https://cdn.jsdelivr.net/npm/@fontsource-variable/inter@5.3.1/index.css";

const loadFont = async () => {
	if (!document.getElementById("page-font")) {
		const link = document.createElement("link");
		link.id = "page-font";
		link.rel = "stylesheet";
		link.href = FONT_URL;
		const loaded = new Promise((resolve) => {
			link.addEventListener("load", resolve);
			link.addEventListener("error", resolve);
		});
		document.head.appendChild(link);
		await loaded;
	}
	// Sections are measured to split pages, so the font must be ready first.
	await Promise.all(
		[400, 500, 600, 700].map((weight) =>
			document.fonts.load(`${weight} 12px "Inter Variable"`).catch(() => []),
		),
	);
};

const createPageStyles = () => {
	const styles = document.getElementById("page-styles");
	if (!styles) {
		const pageStyles = document.createElement("style");
		pageStyles.id = "page-styles";
		pageStyles.type = "text/css";
		pageStyles.innerHTML = `
            .page {
                page-break-after: always;
                width: 210mm;
                height: 297mm;
                box-sizing: border-box;
                background-color: white;
                box-shadow: 0 0 10px rgba(0, 0, 0, 0.2);
                margin-top: 32px;
                font-family: "Inter Variable", ui-sans-serif, system-ui, sans-serif;
                font-feature-settings: "cv11", "ss01";
                color: #1f2937;
                -webkit-font-smoothing: antialiased;
            }
            .page:last-child {
                margin-bottom: 32px;
            }
            @media print {
                html {
                    -webkit-print-color-adjust: exact;
                    color-adjust: exact;
                }

                .page {
                    margin-top: 0;
                    margin-bottom: 0;
                }

                .page:last-child {
                    margin-bottom: 0;
                }
            }
        `;

		document.head.appendChild(pageStyles);
	}
};

export const Template = (id: TemplateId = DEFAULT_TEMPLATE) => {
	const renderer = TEMPLATES[id];

	if (!renderer) {
		throw new Error(`Template "${id}" not found`);
	}

	createPageStyles();

	const pages: Page[] = [];

	const addPage = (parent: HTMLElement) => (): Page => {
		const index = pages.length;
		const domElement = document.createElement("div");
		const page = {
			index,
			element: domElement,
		};

		domElement.id = `page-${index + 1}`;
		domElement.classList.add("page");

		pages.push(page);

		parent.appendChild(page.element);

		return page;
	};

	const getPages = () => pages;

	return {
		render: async (
			resume: Resume.Type,
			domElement: HTMLElement,
			theme: Theme,
			lang: Lang,
		) => {
			await loadFont();
			return renderer(resume, theme, lang, {
				addPage: addPage(domElement),
				getPages,
			});
		},
	};
};
