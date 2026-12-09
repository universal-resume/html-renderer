import type { Theme } from "../../../renderer.js";

export const SectionLayout = (
	section: string,
	path: string,
	theme: Theme,
	content: string,
	sidebar?: string,
) => {
	const container = document.createElement("section");
	container.classList.add("flex", "relative");
	container.setAttribute("data-type", section);
	container.setAttribute("data-path", path);

	const sidebarContainer = document.createElement("div");
	sidebarContainer.classList.add(
		"w-1/4",
		"flex",
		"flex-col",
		"gap-1",
		"px-4",
		"py-4",
		"items-center",
		"justify-center",
		"relative",
	);

	if (section !== "reference") {
		const sidebarSeparator = document.createElement("div");
		sidebarSeparator.classList.add(
			"chronology-sidebar-separator",
			"absolute",
			"top-0",
			"inset-x-4",
			"border-t",
			`border-${theme.color.primary}-500`,
		);
		sidebarContainer.appendChild(sidebarSeparator);

		const sidebarArrow = document.createElement("div");
		sidebarArrow.classList.add(
			"absolute",
			"left-full",
			"top-1/2",
			"-translate-y-1/2",
			"z-10",
			"w-0",
			"h-0",
			"border-y-8",
			"border-y-transparent",
			"border-l-8",
			`border-l-${theme.color.primary}-900`,
		);
		sidebarContainer.appendChild(sidebarArrow);
	}

	const mainContainer = document.createElement("div");
	mainContainer.classList.add("w-3/4", "px-4");
	const border = document.createElement("div");
	if (section !== "reference") {
		border.classList.add(
			"border-t",
			`border-${theme.color.primary}-200`,
			"py-4",
			"flex",
			"flex-col",
			"items-center",
		);
	} else {
		border.classList.add("pb-4");
	}
	mainContainer.appendChild(border);

	container.appendChild(sidebarContainer);
	container.appendChild(mainContainer);

	border.innerHTML = content;
	sidebarContainer.insertAdjacentHTML("beforeend", sidebar || "");

	return container;
};
