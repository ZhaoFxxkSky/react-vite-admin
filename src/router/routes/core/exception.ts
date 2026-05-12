import type { AppRouteRecordRaw } from "@/router/types";

import { lazy } from "react";
import ContainerLayout from "@/layout/container-layout";

import { $t } from "@/locales";
import { exception, exception403Path, exception404Path, exception500Path, exceptionPath, exceptionUnknownComponentPath } from "@/router/extra-info";

const Exception403 = lazy(() => import("@/pages/exception/403"));
const Exception404 = lazy(() => import("@/pages/exception/404"));
const Exception500 = lazy(() => import("@/pages/exception/500"));
const ExceptionUnknownComponent = lazy(() => import("@/pages/exception/unknown-component"));

const routes: AppRouteRecordRaw[] = [
	{
		path: exceptionPath,
		Component: ContainerLayout,
		handle: {
			order: exception,
			hideInMenu: true,
			title: $t("common.menu.exception"),
			icon: "carbon:checkmark-filled",
		},
		children: [
			{
				path: exception403Path,
				Component: Exception403,
				handle: {
					title: $t("common.menu.exception_403"),
					icon: "carbon:stop-sign",
				},
			},
			{
				path: exception404Path,
				Component: Exception404,
				handle: {
					title: $t("common.menu.exception_404"),
					icon: "carbon:subtract",
					hideInTab: true,
				},
			},
			{
				path: exception500Path,
				Component: Exception500,
				handle: {
					title: $t("common.menu.exception_500"),
					icon: "carbon:error",
					hideInTab: true,
				},
			},
			{
				path: exceptionUnknownComponentPath,
				Component: ExceptionUnknownComponent,
				handle: {
					title: $t("common.menu.exceptionUnknownComponent"),
					icon: "carbon:apps",
				},
			},
		],
	},
];

export default routes;
