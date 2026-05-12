import type { AppRouteRecordRaw } from "@/router/types";

import { lazy } from "react";
import ContainerLayout from "@/layout/container-layout";
import { $t } from "@/locales";
import { home } from "@/router/extra-info";

const Home = lazy(() => import("@/pages/home"));

const routes: AppRouteRecordRaw[] = [
	{
		path: "/home",
		Component: ContainerLayout,
		handle: {
			order: home,
			title: $t("common.menu.home"),
			icon: "carbon:home",
			activeIcon: "carbon:t",
		},
		children: [
			{
				index: true,
				Component: Home,
				handle: {
					title: $t("common.menu.home"),
					icon: "carbon:home",
					activeIcon: "carbon:t",
				},
			},
		],
	},
];

export default routes;
