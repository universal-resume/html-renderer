export const TitleHtmlElement = ({ title }: { title: string }): string => {
	return `
		<div class="flex items-center justify-center text-center text-balance">
			${title}	
		</div>
    `;
};
