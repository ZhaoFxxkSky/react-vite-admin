import type { AppRouteRecordRaw } from "@/router/types";
import { lazy } from "react";
import ContainerLayout from "@/layout/container-layout";

const WorkspaceDashboard = lazy(() => import("@/pages/workspace/dashboard"));

const routes: AppRouteRecordRaw[] = [
	{
		path: "/workspace",
		Component: ContainerLayout,
		handle: {
			icon: "carbon:workspace",
			title: "common.menu.workspace",
			order: 5,
		},
		children: [
			{
				path: "/workspace/dashboard",
				Component: WorkspaceDashboard,
				handle: {
					icon: "carbon:dashboard",
					title: "common.menu.workspaceDashboard",
				},
			},
		],
	},
];

export default routes;
