import type { AppRouteRecordRaw } from "@/router/types";
import { Outlet, redirect } from "react-router";
import { resolveDefaultChild } from "./resolve-redirect";

/**
 * @zh 预处理路由配置
 * - 为 noBasicLayout 父路由挂上 Outlet，使其作为顶级嵌套容器渲染
 * - 为没有 index 子路由的父路由自动注入一个 index redirect 子路由
 *
 * @en Pre-process route configurations:
 * - Attach Outlet to noBasicLayout parents so they render as top-level nesting containers
 * - Auto-inject an index redirect child for parent routes that lack one
 */
export function prepareRoutes(
	routes: AppRouteRecordRaw[],
	visited?: Set<string>,
): AppRouteRecordRaw[] {
	const localVisited = visited ?? new Set<string>();

	return routes.map((route) => {
		const prepared: AppRouteRecordRaw = { ...route };

		// 1. 为 noBasicLayout 父路由挂上 Outlet
		if (route.handle?.noBasicLayout && prepared.children?.length) {
			prepared.Component = Outlet;
		}

		// 2. 递归处理子路由
		if (prepared.children?.length) {
			prepared.children = prepareRoutes(prepared.children, localVisited);

			// 3. 注入 index redirect（如果当前父路由没有 index 子路由）
			const hasIndex = prepared.children.some(child => child.index);
			if (!hasIndex) {
				const defaultPath = resolveDefaultChild(prepared, localVisited);
				if (defaultPath) {
					prepared.children = [
						{
							index: true,
							loader: () => redirect(defaultPath),
							handle: {
								title: prepared.handle?.title,
								hideInMenu: true,
								hideInBreadcrumb: true,
								hideInTab: true,
							},
						} as AppRouteRecordRaw,
						...prepared.children,
					];
				}
			}
		}

		return prepared;
	});
}
