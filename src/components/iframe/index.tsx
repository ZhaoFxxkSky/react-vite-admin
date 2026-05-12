import { useTranslation } from "react-i18next";
import { useMatches } from "react-router";

export function Iframe() {
	const matches = useMatches();
	const { t } = useTranslation();
	const currentRoute = matches[matches.length - 1];
	const iframeSrc = currentRoute.handle?.iframeSrc;
	const routeTitle = currentRoute.handle?.title;

	const title = typeof routeTitle === "string" ? t(routeTitle) || routeTitle : "";

	/**
	 * use this tool https://iframegenerator.top/ to generate the iframe code
	 */
	return iframeSrc
		? (
			<iframe
				src={iframeSrc}
				title={title}
				width="100%"
				height="100%"
				loading="lazy"
				className="p-4 rounded-sm"
			/>
		)
		: null;
}
