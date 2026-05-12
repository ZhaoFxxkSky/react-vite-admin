import type { AppRouteRecordRaw } from "@/router/types";

import { Outlet } from "react-router";
import { Iframe } from "@/components/iframe";

import ContainerLayout from "@/layout/container-layout";
import { $t } from "@/locales";
import { outside } from "@/router/extra-info";

const routes: AppRouteRecordRaw[] = [
	{
		path: "/outside",
		Component: ContainerLayout,
		handle: {
			icon: "carbon:launch",
			title: $t("common.menu.outside"),
			order: outside,
		},
		children: [
			{
				path: "/outside/embedded",
				Component: Outlet,
				handle: {
					icon: "carbon:embed",
					title: $t("common.menu.embedded"),
				},
				children: [
					{
						path: "/outside/embedded/ant-design",
						Component: Iframe,
						handle: {
							icon: "carbon:color-palette",
							title: $t("common.menu.antd"),
							iframeSrc: "https://ant.design/",
						},
					},
					{
						path: "/outside/embedded/project-docs",
						Component: Iframe,
						handle: {
							icon: "carbon:container-software",
							title: $t("common.menu.projectDocs"),
							iframeSrc: "https://ZhaoFxxkSkyblog.github.io/react-vite-admin/docs/",
						},
					},
				],
			},
			{
				path: "/outside/external-link",
				Component: Outlet,
				handle: {
					icon: "carbon:launch",
					title: $t("common.menu.externalLink"),
				},
				children: [
					{
						path: "/outside/external-link/react-docs",
						Component: Iframe,
						handle: {
							icon: "carbon:logo-react",
							title: $t("common.menu.reactDocs"),
							link: "https://react.dev/",
						},
					},
				],
			},
		],
	},
];

export default routes;
