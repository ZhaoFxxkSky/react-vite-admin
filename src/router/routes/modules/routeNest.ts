import type { AppRouteRecordRaw } from "@/router/types";

import { lazy } from "react";

import ContainerLayout from "@/layout/container-layout";

import ParentLayout from "@/layout/parent-layout";
import { $t } from "@/locales";
import { routeNest } from "@/router/extra-info";

const Menu1And1 = lazy(() => import("@/pages/route-nest/menu1/menu1-1"));
const Menu1And2 = lazy(() => import("@/pages/route-nest/menu1/menu1-2"));
const Menu2 = lazy(() => import("@/pages/route-nest/menu2"));

const routes: AppRouteRecordRaw[] = [
	{
		path: "/route-nest",
		Component: ContainerLayout,
		handle: {
			order: routeNest,
			title: $t("common.menu.nestMenus"),
			icon: "carbon:tree-view",
		},
		children: [
			{
				path: "/route-nest/menu1",
				Component: ParentLayout,
				handle: {
					title: $t("common.menu.menu1"),
					icon: "carbon:tree-view-alt",
				},
				children: [
					{
						path: "/route-nest/menu1/menu1-1",
						Component: Menu1And1,
						handle: {
							title: $t("common.menu.menu1-1"),
							icon: "carbon:subflow",
						},
					},
					{
						path: "/route-nest/menu1/menu1-2",
						Component: Menu1And2,
						handle: {
							title: $t("common.menu.menu1-2"),
							icon: "carbon:subflow",
						},
					},
				],
			},
			{
				path: "/route-nest/menu2",
				Component: Menu2,
				handle: {
					title: $t("common.menu.menu2"),
					icon: "carbon:subflow",
				},
			},
		],
	},
];

export default routes;
