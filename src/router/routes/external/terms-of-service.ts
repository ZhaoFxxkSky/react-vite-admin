import type { AppRouteRecordRaw } from "@/router/types";
import { lazy } from "react";

import { Outlet } from "react-router";
import { $t } from "@/locales";

const TermsOfService = lazy(() => import("@/pages/terms-of-service"));

const routes: AppRouteRecordRaw[] = [
	{
		path: "/terms-of-service",
		Component: Outlet,
		handle: {
			hideInMenu: true,
			title: $t("authority.termsOfService"),
		},
		children: [
			{
				index: true,
				Component: TermsOfService,
				handle: {
					title: $t("authority.termsOfService"),
				},
			},
		],
	},
];

export default routes;
