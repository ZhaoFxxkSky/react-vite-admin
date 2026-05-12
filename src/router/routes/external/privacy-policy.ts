import type { AppRouteRecordRaw } from "@/router/types";
import { lazy } from "react";

import { Outlet } from "react-router";
import { $t } from "@/locales";

const PrivacyPolicy = lazy(() => import("@/pages/privacy-policy"));

const routes: AppRouteRecordRaw[] = [
	{
		path: "/privacy-policy",
		Component: Outlet,
		handle: {
			hideInMenu: true,
			title: $t("authority.privacyPolicy"),
		},
		children: [
			{
				index: true,
				Component: PrivacyPolicy,
				handle: {
					title: $t("authority.privacyPolicy"),
				},
			},
		],
	},
];

export default routes;
