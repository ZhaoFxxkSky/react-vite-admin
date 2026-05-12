import type { MenuItemType } from "@/layout/layout-menu/types";
import type { AppRouteRecordRaw } from "@/router/types";

import { Badge } from "antd";
import { createElement } from "react";

import { Link } from "react-router";
import { Icon } from "@/icons/dynamic-icon";

/**
 * 根据路由列表生成菜单项数组
 *
 * @param routeList 路由列表，类型为 AppRouteRecordRaw 数组
 * @returns 返回菜单项数组，数组元素类型为 MenuItemType
 */
export function generateMenuItemsFromRoutes(routeList: AppRouteRecordRaw[]) {
	return routeList.reduce<MenuItemType[]>((acc, item) => {
		const label = item.handle?.title;
		const link = item?.handle?.link;
		const iconName = item?.handle?.icon;

		let extra;

		if (item.handle?.badge !== undefined || item.handle?.badgeType === "dot") {
			const isDot = item.handle?.badgeType === "dot";
			const badgeNode = createElement(
				Badge,
				{ dot: isDot, status: item.handle.badgeVariants as "success" | "error" | "warning" | "default" | "processing" | undefined, count: isDot ? undefined : item.handle.badge, size: "medium", style: { boxShadow: "none", transform: "unset", fontSize: 10, padding: isDot ? undefined : "0 6px", marginLeft: 6 } },
			);

			extra = badgeNode;
		}

		const menuItem: MenuItemType = {
			key: item.path!,
			label: link
				? createElement(
					Link,
					{
						// 阻止事件冒泡，防止触发菜单的点击事件
						onClick: (e) => {
							e.stopPropagation();
						},
						to: link,
						target: item.handle?.openInNewWindow ? "_blank" : undefined,
						rel: "noopener noreferrer",
					},
					label,
				)
				: (
					label
				),
			extra,
		} as MenuItemType;
		if (iconName) {
			menuItem.icon = createElement(Icon, { name: iconName as string });
		}
		if (item.handle?.activeIcon) {
			menuItem.activeIcon = createElement(Icon, { name: item.handle.activeIcon as string });
		}
		if (item.handle?.query) {
			menuItem.query = item.handle.query;
		}
		if (Array.isArray(item.children) && item.children.length > 0 && !item.handle?.hideChildrenInMenu) {
			// 过滤掉非首页，且不显示在菜单中的路由
			const noIndexRoute = item.children.filter(route => !route.index && !route?.handle?.hideInMenu);
			if (noIndexRoute.length > 0) {
				menuItem.children = generateMenuItemsFromRoutes(noIndexRoute);
			}
		}
		if (item?.handle?.hideInMenu) {
			return acc;
		}
		return [...acc, menuItem];
	}, []);
}
