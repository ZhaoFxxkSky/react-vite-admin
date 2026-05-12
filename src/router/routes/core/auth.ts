import type { AppRouteRecordRaw } from "@/router/types";

import { lazy } from "react";
import { $t } from "@/locales";

import { loginPath } from "@/router/extra-info";

const Login = lazy(() => import("@/pages/login"));

const routes: AppRouteRecordRaw[] = [
	{
		path: loginPath,
		Component: Login,
		handle: {
			hideInMenu: true,
			title: $t("authority.login"),
		},
	},
];

export default routes;
