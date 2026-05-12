import type { AppRouteRecordRaw } from "@/router/types";
import { lazy } from "react";
import ContainerLayout from "@/layout/container-layout";

import { system } from "@/router/extra-info";

const User = lazy(() => import("@/pages/system/user"));
const Organization = lazy(() => import("@/pages/system/organization"));
const Role = lazy(() => import("@/pages/system/role"));
const Permission = lazy(() => import("@/pages/system/permission"));
const Sessions = lazy(() => import("@/pages/system/sessions"));
const Files = lazy(() => import("@/pages/system/files"));
const DataPermissions = lazy(() => import("@/pages/system/data-permissions"));
const ApiPermissions = lazy(() => import("@/pages/system/api-permissions"));

const routes: AppRouteRecordRaw[] = [
	{
		path: "/system",
		Component: ContainerLayout,
		handle: {
			icon: "carbon:settings",
			title: "common.menu.system",
			order: system,
		},
		children: [
			{
				path: "/system/user",
				Component: User,
				handle: {
					icon: "carbon:user",
					title: "common.menu.user",
					badgeType: "normal",
					badge: "123",
				},
			},
			{
				path: "/system/role",
				Component: Role,
				handle: {
					icon: "carbon:group",
					title: "common.menu.role",
				},
			},
			{
				path: "/system/permission",
				Component: Permission,
				handle: {
					icon: "carbon:license",
					title: "common.menu.permission",
				},
			},
			{
				path: "/system/organization",
				Component: Organization,
				handle: {
					icon: "carbon:enterprise",
					title: "common.menu.organization",
				},
			},
			{
				path: "/system/sessions",
				Component: Sessions,
				handle: {
					icon: "carbon:cloud-monitoring",
					title: "common.menu.sessions",
				},
			},
			{
				path: "/system/files",
				Component: Files,
				handle: {
					icon: "carbon:folder",
					title: "common.menu.files",
				},
			},
			{
				path: "/system/data-permissions",
				Component: DataPermissions,
				handle: {
					icon: "carbon:security",
					title: "common.menu.dataPermissions",
				},
			},
			{
				path: "/system/api-permissions",
				Component: ApiPermissions,
				handle: {
					icon: "carbon:api",
					title: "common.menu.apiPermissions",
				},
			},
		],
	},
];

export default routes;
