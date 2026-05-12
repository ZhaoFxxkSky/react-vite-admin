import type { TabsProps } from "antd";
import type { TabItemProps } from "@/store/tabs";

import { RedoOutlined } from "@ant-design/icons";
import { Button, Tabs } from "antd";
import { clsx } from "clsx";
import { useCallback, useEffect, useMemo, useRef } from "react";
import { useTranslation } from "react-i18next";

import { useLocation, useNavigate } from "react-router";

import { useCurrentRoute } from "@/hooks/use-current-route";
import { Icon } from "@/icons/dynamic-icon";
import { LucidePin } from "@/icons/lucide.js";
import { removeTrailingSlash } from "@/router/utils/remove-trailing-slash";
import { useAccessStore } from "@/store/access";
import { usePreferencesStore } from "@/store/preferences";
import { useTabsStore } from "@/store/tabs";

import { isString } from "@/utils/is";
import { tabbarHeight } from "../constants";
import { DraggableTabBar } from "./components/draggable-tab-bar";
import { TabMaximize } from "./components/tab-maximize";
import { TabOptions } from "./components/tab-options";
import { TabActionKeys } from "./constants/tab-action-keys";
import { useDropdownMenu } from "./hooks/use-dropdown-menu";
import { useStyles } from "./style";

/**
 * LayoutTabbar 组件
 * 用于渲染和管理应用程序的标签页导航
 */
export default function LayoutTabbar() {
	// const { token } = theme.useToken();
	const classes = useStyles();
	const navigate = useNavigate();
	const location = useLocation();
	const { t } = useTranslation();
	const currentRoute = useCurrentRoute();

	const { tabbarStyleType, tabbarShowMaximize, tabbarShowMore } = usePreferencesStore();
	const { flatRouteList } = useAccessStore();
	const { activeKey, isRefresh, setActiveKey, setIsRefresh, openTabs, addTab, removeTab, insertBeforeTab, unpinTab } = useTabsStore();
	const [items, onClickMenu] = useDropdownMenu();
	const hasMounted = useRef(false);

	const isOnlyTab = openTabs.size <= 1;
	const tabItems: TabItemProps[] = Array.from(openTabs.values()).map((item) => {
		const tabLabel = item.newTabTitle ?? item.label;
		return {
			...item,
			closable: !item.pinned && !isOnlyTab,
			// 在label中自定义图标
			icon: undefined,
			activeIcon: undefined,
			label: (
				<div className="relative flex items-center">
					{/* 当前激活的标签页优先显示 activeIcon */}
					{item.key === activeKey && item.activeIcon
						? <Icon name={item.activeIcon} className="mr-1" />
						: item.icon
							? <Icon name={item.icon} className="mr-1" />
							: null}

					{isString(tabLabel) ? t(tabLabel) : tabLabel}

					{item.pinned
						? (
							<button
								type="button"
								className="ant-tabs-tab-remove"
								aria-label={t("preferences.tabbar.contextMenu.unpin")}
								onClick={(e) => {
									e.stopPropagation();
									unpinTab(item.key);
								}}
							>
								<LucidePin />
							</button>
						)
						: null}
				</div>
			),
		};
	});

	/**
	 * 自动重置刷新状态
	 */
	useEffect(() => {
		if (isRefresh) {
			const timer = setTimeout(() => {
				setIsRefresh(false);
			}, 500);

			return () => clearTimeout(timer);
		}
	}, [isRefresh, setIsRefresh]);

	/**
	 * 处理标签页切换
	 * @param {string} key - 被选中的标签页的key
	 */
	const handleChangeTabs = useCallback((key: string) => {
		const historyState = openTabs.get(key)?.historyState || { search: "", hash: "" };
		navigate(key + historyState.search + historyState.hash);
	}, [openTabs]);

	/**
	 * 处理标签页编辑（关闭）
	 * @param {React.MouseEvent | React.KeyboardEvent | string} key - 被编辑的标签页的key
	 * @param {string} action - 编辑动作，这里只处理 "remove"
	 */
	const handleEditTabs = useCallback<Required<TabsProps>["onEdit"]>((key, action) => {
		if (action === "remove") {
			onClickMenu(TabActionKeys.CLOSE, key as string);
		}
	}, [onClickMenu]);

	/**
	 * 自定义渲染标签栏，添加右键菜单功能
	 * @param {object} tabBarProps - 标签栏属性
	 * @param {React.ComponentType} DefaultTabBar - 默认标签栏组件
	 * @returns {JSX.Element} 渲染的标签栏
	 */
	const renderTabBar = useCallback<Required<TabsProps>["renderTabBar"]>((tabBarProps, DefaultTabBar) => {
		return (
			<DraggableTabBar
				DefaultTabBar={DefaultTabBar}
				tabBarProps={tabBarProps}
				items={items}
				tabItems={tabItems}
				onClickMenu={onClickMenu}
			/>
		);
	}, [tabItems, items, onClickMenu]);

	/**
	 * 生成标签栏额外内容
	 */
	const tabBarExtraContent = useMemo(() => ({
		right: (
			<div className="flex items-center" style={{ height: tabbarHeight }}>
				<Button
					icon={(
						<RedoOutlined
							rotate={270}
							className={clsx({ "animate-spin": isRefresh })}
						/>
					)}
					size="middle"
					type="text"
					className={clsx("rounded-none h-full border-l border-l-colorBorderSecondary")}
					onClick={() => onClickMenu(TabActionKeys.REFRESH, activeKey)}
				/>
				{tabbarShowMaximize ? (<TabMaximize className="h-full border-l rounded-none border-l-colorBorderSecondary" />) : null}
				{tabbarShowMore ? (<TabOptions activeKey={activeKey} className="h-full border-l rounded-none border-l-colorBorderSecondary" />) : null}
			</div>
		),
	}), [isRefresh, activeKey, onClickMenu, tabbarShowMore, tabbarShowMaximize]);

	/**
	 * 活动标签页被关闭，自动导航到合适路由
	 *
	 * Warning：除了初次进入系统（例如登录），项目中请统一使用 navigate(import.meta.env.VITE_BASE_HOME_PATH) 替代直接使用 navigate("/")，原因如下：
	 * 1. 直接导航到根路径("/")会导致路由根组件重新渲染
	 * 2. 此组件将无法正确监听到 location 变化
	 * 3. 会造成 activeKey 状态保持为上一个活动标签页（显示异常）
	 * 4. 结果 location.pathname 是新的，activeKey 状态却是上一个活动标签页，导致导航异常。
	 */
	useEffect(() => {
		/**
		 * 以下动作会触发活动标签页被关闭：
		 * 1. 关闭当前标签页
		 * 2. 当使用 关闭左边/右边/其他/所有标签页 功能，激活的标签页被关闭
		 *
		 * 此时 activeKey 是最新的，location.pathname 还未更新，使用 navigate 导航到最新的活动标签页，防止显示异常。
		 *
		 * 初次进入应用，activeKey 值为空，不触发自动导航
		 */
		const historyState = openTabs.get(activeKey)?.historyState || { search: "", hash: "" };
		const activeFullPath = activeKey + historyState.search + historyState.hash;
		const currentFullpath = location.pathname + location.search + location.hash;
		if (activeKey.length > 0 && activeFullPath !== currentFullpath) {
			navigate(activeFullPath);
		}
		/**
		 * 仅在 activeKey 变化时触发同步,刻意不依赖 location/openTabs:
		 * - 加上 location 会让浏览器后退被回弹回去(activeKey 还来不及随路由变化)
		 * - 加上 openTabs 后,任意 tab 的元数据更新都会触发一次冗余 navigate
		 * historyState 通过最新闭包读取,渲染拿到的就是最新的 openTabs。
		 */
	}, [activeKey]);

	/**
	 * 兜底：所有标签页被关闭后，自动创建首页标签页
	 */
	useEffect(() => {
		if (!hasMounted.current) {
			hasMounted.current = true;
			return;
		}
		if (openTabs.size === 0) {
			const homePath = useAccessStore.getState().homePath;
			const routeTitle = flatRouteList[homePath]?.handle?.title as string;
			const homeIconName = flatRouteList[homePath]?.handle?.icon as string;
			addTab(homePath, {
				key: homePath,
				label: routeTitle,
				closable: true,
				draggable: true,
				icon: homeIconName || undefined,
			});
			setActiveKey(homePath);
			navigate(homePath);
		}
	}, [openTabs, addTab, setActiveKey, flatRouteList, navigate]);

	/**
	 * 监听路由变化，添加标签页和激活标签页
	 */
	useEffect(() => {
		/**
		 * tab key 仅取 pathname,不含 search/hash —— 这是设计选择,不是 bug:
		 *   - /user?status=on   ←→ /user?status=off          共用一个 tab(过滤是页面内状态)
		 *   - /about#section1   ←→ /about#section2           共用一个 tab(锚点是页内导航)
		 *   - /user/edit/1      ←→ /user/edit/2              分两个 tab(path 段不同)
		 *   - /user/edit?id=1   ←→ /user/edit?id=2           ⚠ 合并成一个 tab,后者覆盖前者
		 * 注意 KeepAlive cacheKey 默认带 search(见 layout-content),与此处不一致:
		 * 同 path 不同 query 在 KeepAlive 里是多份缓存,在 tabbar 里只有一个入口。
		 * 推荐用 path 段(/user/edit/:id)区分业务实体,不要靠 query。
		 * 真要按 query 分 tab,后续再引入 handle.tabKeyMode 字段(目前无消费者,不预埋)。
		 */
		const activePath = location.pathname;
		const normalizedPath = removeTrailingSlash(activePath);
		// tabbarEnable 变量会导致本组件挂载和卸载，normalizedPath 可能与 activeKey 相同，增加判断防止 addTab 重复添加
		if (normalizedPath !== activeKey) {
			setActiveKey(normalizedPath);

			// hideInTab 为 true 时不添加到标签页
			if (currentRoute.handle?.hideInTab) {
				return;
			}

			const routeTitle = currentRoute.handle?.title as string;
			const routeIconName = currentRoute.handle?.icon as string;
			const routeActiveIconName = currentRoute.handle?.activeIcon as string;
			const isAffixTab = currentRoute.handle?.affixTab;
			const affixTabOrder = currentRoute.handle?.affixTabOrder;
			const maxNumOfOpenTab = currentRoute.handle?.maxNumOfOpenTab ?? -1;

			// 超过最大打开数量时，关闭最早的非固定标签页
			if (maxNumOfOpenTab > 0 && openTabs.size >= maxNumOfOpenTab && !openTabs.has(normalizedPath)) {
				const tabsArray = Array.from(openTabs.entries());
				const firstUnpinned = tabsArray.find(([_, tab]) => !tab.pinned);
				if (firstUnpinned) {
					removeTab(firstUnpinned[0]);
				}
			}

			const tabProps = {
				key: normalizedPath,
				// 保证 label 为 string 类型，存储到 sessionStorage。
				label: routeTitle,
				historyState: { search: location.search, hash: location.hash },
				closable: !isAffixTab,
				pinned: isAffixTab,
				draggable: true,
				icon: routeIconName || undefined,
				activeIcon: routeActiveIconName || undefined,
			};

			// affixTabOrder 有定义时，插入到标签栏前面以保持顺序
			if (isAffixTab && affixTabOrder !== undefined) {
				insertBeforeTab(normalizedPath, tabProps);
			}
			else {
				addTab(normalizedPath, tabProps);
			}
		}
	}, [location, currentRoute, setActiveKey, addTab, insertBeforeTab, removeTab]);

	return (
		<div className={classes.tabsContainer}>
			<Tabs
				className={clsx(
					classes.resetTabs,
					tabbarStyleType === "brisk" ? classes.brisk : "",
					tabbarStyleType === "plain" ? classes.plain : "",
					tabbarStyleType === "chrome" ? classes.chrome : "",
					tabbarStyleType === "card" ? classes.card : "",
				)}
				size="small"
				hideAdd
				animated
				onChange={handleChangeTabs}
				activeKey={removeTrailingSlash(activeKey)}
				type="editable-card"
				onEdit={handleEditTabs}
				items={tabItems}
				renderTabBar={renderTabBar}
				tabBarExtraContent={tabBarExtraContent}
			/>
		</div>
	);
}
