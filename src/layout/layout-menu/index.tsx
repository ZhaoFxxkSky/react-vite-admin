import type { MenuProps } from "antd";
import type { MenuItemType } from "./types";

import { Menu } from "antd";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useMatches } from "react-router";

import { useDeviceType } from "@/hooks/use-device-type";
import { usePreferences } from "@/hooks/use-preferences";

import { removeTrailingSlash } from "@/router/utils/remove-trailing-slash";
import { useAccessStore } from "@/store/access";
import { cn } from "@/utils/cn";

import { useStyles } from "./style";
import { getParentKeys } from "./utils";

interface LayoutMenuProps {
	mode?: MenuProps["mode"]
	/**
	 * 控制是否自动展开当前路由对应的菜单项
	 *
	 * Why?
	 * 注意：当菜单模式为顶部导航模式，菜单 mode 为 horizontal，初次进入页面时，菜单不应自动展开，可以指定 autoExpandCurrentMenu 为 false 关闭自动展开功能
	 * @see https://github.com/user-attachments/assets/705ae01d-db7f-4f42-b4dd-66adba0dd68f
	 */
	autoExpandCurrentMenu?: boolean
	menus?: MenuItemType[]
	handleMenuSelect?: (key: string, mode: MenuProps["mode"]) => void
}

const emptyArray: MenuItemType[] = [];
export default function LayoutMenu({
	mode = "inline",
	autoExpandCurrentMenu,
	handleMenuSelect,
	menus = emptyArray,
}: LayoutMenuProps) {
	const classes = useStyles();
	const matches = useMatches();
	const wholeMenus = useAccessStore(state => state.wholeMenus);
	const { sidebarCollapsed, sidebarTheme, isDark, accordion } = usePreferences();
	const [openKeys, setOpenKeys] = useState<string[]>([]);
	const { isMobile } = useDeviceType();

	const menuParentKeys = useMemo(() => {
		return getParentKeys(wholeMenus);
	}, [wholeMenus]);

	const getSelectedKeys = useMemo(
		() => {
			// First, try to find a route that specifies activePath (highest priority)
			const currentActiveMatch = matches.findLast(routeItem =>
				routeItem.handle?.activePath,
			);

			// If found, return the activePath path with its parent keys
			if (currentActiveMatch?.handle?.activePath) {
				const activeMenuPath = removeTrailingSlash(currentActiveMatch.handle.activePath);
				const parentKeys = menuParentKeys[activeMenuPath] || [];
				return [...parentKeys, activeMenuPath];
			}

			// Fallback: Find the last visible route (not hidden in menu)
			const latestVisibleMatch = matches.findLast(routeItem =>
				routeItem.handle?.hideInMenu !== true,
			);

			// If found, return the route ID path with its parent keys
			if (latestVisibleMatch?.id) {
				const routePath = removeTrailingSlash(latestVisibleMatch.id);
				// 如果当前路径不在菜单中，向上查找父路径
				let targetPath = routePath;
				if (menuParentKeys[targetPath] === undefined) {
					for (let i = matches.length - 1; i >= 0; i--) {
						const matchPath = removeTrailingSlash(matches[i].id);
						if (menuParentKeys[matchPath] !== undefined) {
							targetPath = matchPath;
							break;
						}
					}
				}
				const parentKeys = menuParentKeys[targetPath] || [];
				return [...parentKeys, targetPath];
			}
			// Default return empty array if no matches found
			return [];
		},
		[matches, menuParentKeys],
	);

	/**
	 * 根据当前选中的菜单项，切换激活图标
	 */
	const processedMenus = useMemo(() => {
		if (!menus?.length || !getSelectedKeys?.length)
			return menus;

		const selectedSet = new Set(getSelectedKeys);

		const processItems = (items: MenuItemType[]): MenuItemType[] => {
			return items.map(({ activeIcon, ...item }) => {
				const newItem = { ...item };
				if (selectedSet.has(item.key) && activeIcon) {
					newItem.icon = activeIcon;
				}
				if (item.children) {
					newItem.children = processItems(item.children);
				}

				return newItem;
			});
		};

		return processItems(menus);
	}, [menus, getSelectedKeys]);

	const menuInlineCollapsedProp = useMemo(() => {
		/* inlineCollapsed 只在 inline 模式可用 */
		if (mode === "inline") {
			return { inlineCollapsed: isMobile ? false : sidebarCollapsed };
		}
		return {};
	}, [mode, isMobile, sidebarCollapsed]);

	const handleOpenChange = useCallback<NonNullable<MenuProps["onOpenChange"]>>((keys) => {
		/**
		 * 1. 手风琴模式，点击菜单项，自动关闭其他菜单
		 * 2. 非手风琴模式且菜单是收起的，鼠标悬浮菜单自动关闭其他菜单
		 *
		 * 为什么不使用 antd menu 案例中的代码：
		 * @see https://ant.design/components/menu-cn#menu-demo-sider-current
		 * 原因：非手风琴模式下打开多个菜单，切换到手风琴模式下，点击菜单项，不会自动关闭其他菜单
		 */
		if (accordion || sidebarCollapsed) {
			// eslint-disable-next-line unicorn/prefer-includes
			const currentOpenKey = keys.find(key => openKeys.indexOf(key) === -1);
			// open
			if (currentOpenKey !== undefined) {
				const parentKeys = menuParentKeys[currentOpenKey] || [];
				setOpenKeys([...parentKeys, currentOpenKey]);
			}
			else {
				// eslint-disable-next-line unicorn/prefer-includes
				const currentCloseKey = openKeys.find(key => keys.indexOf(key) === -1);
				// close
				if (currentCloseKey) {
					setOpenKeys(menuParentKeys[currentCloseKey] ?? []);
				}
			}
		}
		else {
			setOpenKeys(keys);
		}
	}, [accordion, sidebarCollapsed, openKeys, menuParentKeys]);

	const menuOpenProps = useMemo(() => {
		// 如果开启了手风琴模式，则需要自动展开菜单
		if (autoExpandCurrentMenu) {
			return {
				openKeys,
				onOpenChange: handleOpenChange,
			};
		}
		return {};
	}, [autoExpandCurrentMenu, openKeys, handleOpenChange]);

	/**
	 * 侧边菜单展开时，自动展开激活的菜单
	 * 侧边菜单收起时，自动关闭所有激活的菜单
	 * @see https://github.com/user-attachments/assets/df2d7b63-acf4-4faa-bea6-7616b7e69621
	 */
	useEffect(() => {
		// 折叠
		if (sidebarCollapsed) {
			setOpenKeys([]);
		}
		// 展开
		else {
			// 手风琴模式，只展开当前激活的菜单
			if (accordion) {
				setOpenKeys(getSelectedKeys);
			}
			// 非手风琴模式，展开所有激活的菜单
			else {
				setOpenKeys((prevOpenKeys) => {
					if (prevOpenKeys.length === 0) {
						return getSelectedKeys;
					}
					return prevOpenKeys;
				});
			}
		}
	}, [matches, sidebarCollapsed, getSelectedKeys]);

	/**
	 * 动态路由 patch 后,wholeMenus 会被替换,openKeys 中可能含已不存在的旧 key,
	 * 触发 antd Menu 警告。这里收敛过滤一下。
	 */
	useEffect(() => {
		setOpenKeys(prev => prev.filter(k => menuParentKeys[k] !== undefined));
	}, [menuParentKeys]);

	return (
		<Menu
			/**
			 * min-w-0 flex-auto 解决在 Flex 布局中，Menu 没有按照预期响应式省略菜单
			 * @see https://ant-design.antgroup.com/components/menu#why-menu-do-not-responsive-collapse-in-flex-layout
			 */
			className={cn(
				"border-none! min-w-0 flex-auto",
				{
					/**
					 * @zh 当侧边菜单折叠时，添加背景色
					 * @en When the side menu is collapsed, add background color
					 */
					[classes.menuBackgroundColor]: sidebarCollapsed,
				},
			)}
			inlineIndent={16}
			{...menuInlineCollapsedProp}
			style={{ height: isMobile ? "100%" : "initial" }}
			mode={mode}
			theme={isDark ? "dark" : sidebarTheme}
			items={processedMenus as MenuProps["items"]}
			{...menuOpenProps}
			selectedKeys={getSelectedKeys}
			/**
			 * 使用 onClick 替代 onSelect 事件，原因是当子路由激活父菜单时，点击父菜单依然可以正常导航。
			 * @see https://github.com/user-attachments/assets/cf67a973-f210-45e4-8278-08727ab1b8ce
			 */
			onClick={({ key }) => handleMenuSelect?.(key, mode)}
		/>
	);
}
