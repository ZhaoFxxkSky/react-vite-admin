import type { AppRouteRecordRaw } from "@/router/types";
import { lazy } from "react";
import ContainerLayout from "@/layout/container-layout";
import { $t } from "@/locales";

import { personalCenter } from "@/router/extra-info";

const MyProfile = lazy(() => import("@/pages/personal-center/my-profile"));
const Security = lazy(() => import("@/pages/personal-center/security"));

const routes: AppRouteRecordRaw[] = [
	{
		path: "/me",
		Component: ContainerLayout,
		handle: {
			order: personalCenter,
			title: $t("common.menu.personalCenter"),
			icon: "carbon:user-avatar",
		},
		children: [
			{
				path: "/me/profile",
				Component: MyProfile,
				handle: {
					title: $t("common.menu.profile"),
					icon: "carbon:identification",
				},
			},
			{
				path: "/me/security",
				Component: Security,
				handle: {
					title: $t("common.menu.security"),
					icon: "carbon:security",
				},
			},
		],
	},
];

export default routes;
