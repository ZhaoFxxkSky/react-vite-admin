import type { BreadcrumbProps } from "antd";

import { Breadcrumb } from "antd";

import { useTranslation } from "react-i18next";
import { useMatches } from "react-router";

const itemRender: BreadcrumbProps["itemRender"] = (route, params, routes) => {
	const last = routes.indexOf(route) === routes.length - 1;
	return last || !route.path
		? (
			<span>{route.title}</span>
		)
		: (
			<span>{route.title}</span>
			// <NavLink to={route.path}>{route.title}</NavLink>
		);
};

export function BreadcrumbViews() {
	const { t } = useTranslation();
	const matches = useMatches();

	return (
		<Breadcrumb
			className="hidden md:block"
			separator="->"
			// https://ant.design/components/breadcrumb#use-with-browserhistory
			itemRender={itemRender}
			items={matches
				// filter - root route & index route & hideInBreadcrumb
				.filter(match => match.handle && !match.pathname.endsWith("/") && !match.handle?.hideInBreadcrumb)
				.map((match) => {
					const title = match.handle?.title;
					return {
						title: title ? t(title as string) : "",
						path: match.pathname,
					};
				})}
		/>
	);
}
