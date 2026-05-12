import type { AppRouteRecordRaw } from "@/router/types";
import { lazy } from "react";
import ContainerLayout from "@/layout/container-layout";

import { $t } from "@/locales";
import { about } from "@/router/extra-info";

const About = lazy(() => import("@/pages/about"));

const routes: AppRouteRecordRaw[] = [
	{
		path: "/about",
		Component: ContainerLayout,
		handle: {
			order: about,
			title: $t("common.menu.about"),
			icon: "carbon:copyright",
			affixTab: true,
			noBasicLayout: true,
		},
		children: [
			{
				index: true,
				Component: About,
				handle: {
					title: $t("common.menu.about"),
					icon: "carbon:copyright",
					affixTab: true,
				},
			},
		],
	},
];

export default routes;
