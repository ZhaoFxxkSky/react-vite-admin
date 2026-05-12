import type { MenuProps } from "antd";

import type { MenuItemType } from "./types";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";

import { useMatches, useNavigate } from "react-router";
import { useCurrentRoute } from "@/hooks/use-current-route";
import { removeTrailingSlash } from "@/router/utils/remove-trailing-slash";

import { useAccessStore } from "@/store/access";
import { useLayout } from "../hooks";
import { findDeepestFirstItem, findRootMenuByPath, translateMenus } from "./utils";

function buildMenuQueryMap(items: MenuItemType[]): Map<string, Record<string, any>> {
	const map = new Map<string, Record<string, any>>();
	for (const item of items) {
		if (item.query) {
			map.set(item.key, item.query);
		}
		if (item.children?.length) {
			for (const [childKey, childQuery] of buildMenuQueryMap(item.children)) {
				map.set(childKey, childQuery);
			}
		}
	}
	return map;
}

function buildNavigatePath(key: string, query?: Record<string, any>): string {
	if (!query || !Object.keys(query).length) {
		return key;
	}
	const searchParams = new URLSearchParams();
	for (const [k, v] of Object.entries(query)) {
		if (v !== undefined && v !== null) {
			searchParams.set(k, String(v));
		}
	}
	return `${key}?${searchParams.toString()}`;
}

export function useMenu() {
	const wholeMenus = useAccessStore(state => state.wholeMenus);
	const { flatRouteList } = useAccessStore();
	const { isMixedNav, isTwoColumnNav } = useLayout();
	const navigate = useNavigate();
	const { t, i18n } = useTranslation();
	/**
	 * translateMenus 会深度遍历整棵菜单树并 cloneElement,放到 useMemo 中避免每次渲染重做。
	 * 依赖 i18n.language 而非 t 本身,因为 t 在某些版本下会因引用不稳定而触发不必要的重算。
	 */
	const translatedMenus = useMemo(() => translateMenus(wholeMenus, t), [wholeMenus, i18n.language]);

	const menuQueryMap = useMemo(() => buildMenuQueryMap(translatedMenus), [translatedMenus]);

	/**
	 * @zh 菜单项映射表，用于根据 key 查找菜单项
	 * @en Menu item map, used to find menu item by key.
	 */
	const menuItemMap = useMemo(() => {
		const map = new Map<string, MenuItemType>();
		const traverse = (items: MenuItemType[]) => {
			for (const item of items) {
				map.set(item.key, item);
				if (item.children?.length) {
					traverse(item.children);
				}
			}
		};
		traverse(translatedMenus);
		return map;
	}, [translatedMenus]);

	const { pathname } = useCurrentRoute();
	const matches = useMatches();
	/**
	 * 混合菜单模式下需要拆分 menu 的 items
	 */
	const shouldSplitMenuItems = useMemo(
		() => isMixedNav || isTwoColumnNav,
		[isMixedNav, isTwoColumnNav],
	);

	/**
	 * 混合导航模式下，侧边导航的顶级菜单 key
	 */
	const sideNavMenuKeyInSplitMode = useMemo(() => {
		if (!shouldSplitMenuItems)
			return "";

		// Try to find active menu from activePath first
		const activeMenuPath = matches.findLast(routeItem =>
			routeItem.handle?.activePath,
		)?.handle?.activePath;

		// Fallback to current pathname if no currentActiveMenu found
		const targetPath = activeMenuPath ? removeTrailingSlash(activeMenuPath) : removeTrailingSlash(pathname);

		const { rootMenuPath } = findRootMenuByPath(translatedMenus, targetPath);
		return rootMenuPath ?? "";
	}, [shouldSplitMenuItems, pathname, matches]);

	/* 混合菜单模式下需要拆分 menu 的 items */
	const splitSideNavItems = useMemo(
		() => {
			const foundMenu = translatedMenus.find(item => item?.key === sideNavMenuKeyInSplitMode);
			if (!foundMenu) {
				return [];
			}
			return foundMenu?.children ?? [foundMenu];
		},
		[sideNavMenuKeyInSplitMode, translatedMenus],
	);

	/**
	 * 头部菜单
	 */
	const topNavItems = useMemo(() => {
		if (!shouldSplitMenuItems) {
			return translatedMenus;
		}
		return translatedMenus.map((item) => {
			return {
				...item,
				/* children 为空数组，无法触发 menu 的 onSelect 事件 */
				children: undefined,
			};
		});
	}, [shouldSplitMenuItems, translatedMenus]);

	/**
	 * 侧边菜单
	 */
	const sideNavItems = useMemo(() => {
		return shouldSplitMenuItems ? splitSideNavItems : translatedMenus;
	}, [shouldSplitMenuItems, splitSideNavItems, translatedMenus]);

	/**
	 * @zh 根据菜单 key 获取导航路径，有 children 时自动跳转到第一个子项
	 * @en Get navigation path by menu key, auto-navigate to first child if has children.
	 */
	const getNavigatePathByMenuKey = (key: string): string => {
		const menuItem = menuItemMap.get(key);
		// 如果菜单项有子项，递归找到第一个叶子节点
		if (menuItem?.children?.length) {
			const firstChild = findDeepestFirstItem(menuItem.children);
			if (firstChild) {
				return buildNavigatePath(firstChild.key, menuQueryMap.get(firstChild.key));
			}
		}
		// 菜单项没有 children，但路由原始数据有 children（hideChildrenInMenu 场景），导航到第一个可见子路由
		const route = flatRouteList[key];
		if (route?.children?.length) {
			const firstVisibleChild = route.children.find(child => !child.index && !child.handle?.hideInMenu);
			if (firstVisibleChild?.path) {
				return buildNavigatePath(firstVisibleChild.path, menuQueryMap.get(firstVisibleChild.path));
			}
		}
		return buildNavigatePath(key, menuQueryMap.get(key));
	};

	/**
	 * 菜单点击事件处理
	 */
	const handleMenuSelect = (key: string, mode: MenuProps["mode"]) => {
		if (key === removeTrailingSlash(pathname)) {
			return;
		}

		// eslint-disable-next-line regexp/no-unused-capturing-group
		if (/http(s)?:/.test(key)) {
			window.open(key);
			return;
		}

		/* 1. 非混合导航模式 2. 混合导航模式下的侧边导航 */
		if (!shouldSplitMenuItems || mode !== "horizontal") {
			navigate(getNavigatePathByMenuKey(key));
		}
		else {
			/* 混合导航模式下的顶部导航 */
			const rootMenu = translatedMenus.find(item => item?.key === key);
			const targetMenu = findDeepestFirstItem(rootMenu?.children ?? []);
			/* 点击顶部的导航默认跳转到菜单下的第一个子项 */
			if (!targetMenu) {
				navigate(getNavigatePathByMenuKey(key));
			}
			else {
				navigate(buildNavigatePath(targetMenu.key, menuQueryMap.get(targetMenu.key)));
			}
		}
	};

	return {
		handleMenuSelect,
		sideNavMenuKeyInSplitMode,
		topNavItems,
		sideNavItems,
	};
}
