import type { MenuItemType } from "@/layout/layout-menu/types";
import type { AppRouteRecordRaw } from "@/router/types";

import { create } from "zustand";
import { rootRoute, router } from "@/router";
import { ROOT_ROUTE_ID } from "@/router/constants";
import { baseRoutes } from "@/router/routes";
import { ascending } from "@/router/utils/ascending";
import { flattenRoutes } from "@/router/utils/flatten-routes";
import { generateMenuItemsFromRoutes } from "@/router/utils/generate-menu-items-from-routes";
import { prepareRoutes } from "@/router/utils/prepare-routes";
import { resolveDefaultChild } from "@/router/utils/resolve-redirect";

/**
 * @zh 从路由列表中解析用户首页路径
 * 优先级：
 * 1. 找到第一个非隐藏、可渲染的路由作为首页
 * 2. 如果没有可见路由，使用环境变量配置的默认首页
 * @en Resolve user's home path from route list
 */
function resolveHomePath(routes: AppRouteRecordRaw[]): string {
	// 优先查找第一个可见的叶子路由
	for (const route of routes) {
		// 跳过隐藏路由和特殊路由
		if (route.handle?.hideInMenu || route.path === "*" || route.path?.startsWith("/exception")) {
			continue;
		}

		// 如果有子路由，递归查找
		if (route.children?.length) {
			const childPath = resolveHomePath(route.children);
			if (childPath) {
				return childPath;
			}
			// 如果没有找到合适的子路由，但当前路由有 redirect，使用 redirect
			if (route.redirect) {
				return route.redirect;
			}
			// 尝试使用 resolveDefaultChild 找到默认子路由
			const defaultPath = resolveDefaultChild(route);
			if (defaultPath) {
				return defaultPath;
			}
		}

		// 叶子路由，直接返回 path
		if (route.path && !route.index) {
			return route.path;
		}
	}

	// 兜底：返回环境变量配置的默认首页
	return import.meta.env.VITE_BASE_HOME_PATH || "/home";
}

interface AccessState {
	// 路由菜单
	wholeMenus: MenuItemType[]
	// 有权限的 React Router 路由
	routeList: AppRouteRecordRaw[]
	// 扁平化后的路由，路由 id 作为索引 key
	flatRouteList: Record<string, AppRouteRecordRaw>
	// 是否获取到权限
	isAccessChecked: boolean
	// 用户首页路径，根据权限动态计算
	homePath: string
}

const initialState: AccessState = {
	wholeMenus: generateMenuItemsFromRoutes(baseRoutes),
	routeList: baseRoutes,
	flatRouteList: flattenRoutes(baseRoutes),
	isAccessChecked: false,
	homePath: import.meta.env.VITE_BASE_HOME_PATH || "/home",
};

interface AccessAction {
	setAccessStore: (routes: AppRouteRecordRaw[]) => AccessState
	reset: () => void
};

export const useAccessStore = create<AccessState & AccessAction>(set => ({
	...initialState,

	setAccessStore: (routes) => {
		const preparedRoutes = prepareRoutes(routes);
		const newRoutes = ascending([...baseRoutes, ...preparedRoutes]);
		/* 添加新的路由到根路由 */
		router.patchRoutes(ROOT_ROUTE_ID, preparedRoutes);
		const flatRouteList = flattenRoutes(newRoutes);
		const wholeMenus = generateMenuItemsFromRoutes(newRoutes);
		const homePath = resolveHomePath(newRoutes);
		const newState = {
			wholeMenus,
			routeList: newRoutes,
			flatRouteList,
			isAccessChecked: true,
			homePath,
		};
		set(() => newState);
		return newState;
	},

	reset: () => {
		/* 移除动态路由 */
		router._internalSetRoutes(rootRoute);
		set(initialState);
	},
}));
