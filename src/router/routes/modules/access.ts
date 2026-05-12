import type { AppRouteRecordRaw } from "@/router/types";

import { lazy } from "react";
import ContainerLayout from "@/layout/container-layout";
import { $t } from "@/locales";

import { access } from "@/router/extra-info";

const PageControl = lazy(() => import("@/pages/access/page-control"));
const ButtonControl = lazy(() => import("@/pages/access/button-control"));
const AdminVisible = lazy(() => import("@/pages/access/admin-visible"));
const CommonVisible = lazy(() => import("@/pages/access/common-visible"));

const routes: AppRouteRecordRaw[] = [
	{
		path: "/access",
		Component: ContainerLayout,
		handle: {
			icon: "carbon:security",
			title: $t("common.menu.access"),
			order: access,
		},
		children: [
			{
				path: "/access/page-control",
				Component: PageControl,
				handle: {
					icon: "carbon:document",
					title: $t("common.menu.pageControl"),
				},
			},
			{
				path: "/access/button-control",
				Component: ButtonControl,
				handle: {
					icon: "carbon:locked",
					title: $t("common.menu.buttonControl"),
				},
			},
			{
				path: "/access/admin-visible",
				Component: AdminVisible,
				handle: {
					icon: "carbon:view",
					title: $t("common.menu.adminVisible"),
					authority: ["admin"],
				},
			},
			{
				path: "/access/common-visible",
				Component: CommonVisible,
				handle: {
					icon: "carbon:view",
					title: $t("common.menu.commonVisible"),
					authority: ["common"],
				},
			},
		],
	},
];

export default routes;
