import type { MenuProps } from "antd";
import {
	CloseOutlined,
	ExportOutlined,
	FullscreenExitOutlined,
	FullscreenOutlined,
	RedoOutlined,
	SwapOutlined,
	VerticalAlignBottomOutlined,
	VerticalAlignMiddleOutlined,
	VerticalAlignTopOutlined,
} from "@ant-design/icons";
import { useKeepAliveContext } from "keepalive-for-react";
import { useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useShallow } from "zustand/react/shallow";

import { LucidePin, LucidePinOff } from "@/icons/lucide.js";
import { useTabsStore } from "@/store/tabs";

import { TabActionKeys } from "../constants/tab-action-keys";

/**
 * 自定义钩子，用于处理标签页的下拉菜单
 * @returns {[Function, Function]} 返回一个元组，包含菜单项生成函数和菜单点击处理函数
 */
export function useDropdownMenu() {
	const { t } = useTranslation();
	const openTabs = useTabsStore(state => state.openTabs);
	const activeKey = useTabsStore(state => state.activeKey);
	const isMaximize = useTabsStore(state => state.isMaximize);
	const {
		removeTab,
		closeLeftTabs,
		closeRightTabs,
		closeOtherTabs,
		closeAllTabs,
		pinTab,
		unpinTab,
		toggleMaximize,
		setIsRefresh,
	} = useTabsStore(
		useShallow(state => ({
			removeTab: state.removeTab,
			closeLeftTabs: state.closeLeftTabs,
			closeRightTabs: state.closeRightTabs,
			closeOtherTabs: state.closeOtherTabs,
			closeAllTabs: state.closeAllTabs,
			pinTab: state.pinTab,
			unpinTab: state.unpinTab,
			toggleMaximize: state.toggleMaximize,
			setIsRefresh: state.setIsRefresh,
		})),
	);
	const { refresh } = useKeepAliveContext();
	/**
	 * 生成菜单项
	 * @param {string} tabKey - 当前标签页的键
	 * @returns {MenuProps["items"]} 菜单项配置
	 */
	const items = useCallback((tabKey: string): MenuProps["items"] => {
		const tabsArray = Array.from(openTabs.entries());
		const idx = tabsArray.findIndex(([key]) => key === tabKey);
		const leftTabs = tabsArray.slice(0, idx);
		const rightTabs = tabsArray.slice(idx + 1);
		const otherTabs = tabsArray.filter(([key]) => key !== tabKey);

		const hasUnpinnedLeft = leftTabs.some(([_, v]) => !v.pinned);
		const hasUnpinnedRight = rightTabs.some(([_, v]) => !v.pinned);
		const hasUnpinnedOther = otherTabs.some(([_, v]) => !v.pinned);
		const hasAnyUnpinned = tabsArray.some(([_, v]) => !v.pinned);
		const isOnlyTab = tabsArray.length <= 1;
		const isPinned = !!openTabs.get(tabKey)?.pinned;
		const isActive = activeKey === tabKey;
		return [
			{
				key: TabActionKeys.CLOSE,
				icon: <CloseOutlined />,
				label: t("preferences.tabbar.contextMenu.close"),
				disabled: isPinned || isOnlyTab,
			},
			{
				key: isPinned ? TabActionKeys.UNPIN : TabActionKeys.PIN,
				icon: isPinned ? <LucidePinOff /> : <LucidePin />,
				label: t(isPinned ? "preferences.tabbar.contextMenu.unpin" : "preferences.tabbar.contextMenu.pin"),
			},
			{
				key: isMaximize ? TabActionKeys.RESTORE_MAXIMIZE : TabActionKeys.MAXIMIZE,
				icon: isMaximize ? <FullscreenExitOutlined /> : <FullscreenOutlined />,
				label: t(isMaximize ? "preferences.tabbar.contextMenu.restoreMaximize" : "preferences.tabbar.contextMenu.maximize"),
				disabled: !isActive,
			},
			{
				key: TabActionKeys.REFRESH,
				icon: <RedoOutlined rotate={270} />,
				label: t("preferences.tabbar.contextMenu.refresh"),
				disabled: !isActive,
			},

			{
				key: TabActionKeys.OPEN_IN_NEW_WINDOW,
				icon: <ExportOutlined />,
				label: t("preferences.tabbar.contextMenu.openInNewWindow"),
			},

			{ type: "divider" },
			{
				key: TabActionKeys.CLOSE_LEFT,
				icon: <VerticalAlignBottomOutlined rotate={90} />,
				label: t("preferences.tabbar.contextMenu.closeLeft"),
				disabled: !hasUnpinnedLeft,
			},
			{
				key: TabActionKeys.CLOSE_RIGHT,
				icon: <VerticalAlignTopOutlined rotate={90} />,
				label: t("preferences.tabbar.contextMenu.closeRight"),
				disabled: !hasUnpinnedRight,
			},
			{
				key: TabActionKeys.CLOSE_OTHERS,
				icon: <VerticalAlignMiddleOutlined rotate={90} />,
				label: t("preferences.tabbar.contextMenu.closeOthers"),
				disabled: !hasUnpinnedOther,
			},
			{
				key: TabActionKeys.CLOSE_ALL,
				icon: <SwapOutlined />,
				label: t("preferences.tabbar.contextMenu.closeAll"),
				disabled: isOnlyTab || !hasAnyUnpinned,
			},

		];
	}, [t, activeKey, openTabs, isMaximize]);

	/**
	 * 定义菜单操作与对应的处理函数
	 */
	const actions = useMemo(() => ({
		[TabActionKeys.REFRESH]: (currentPath: string) => {
			// 刷新 KeepAlive 缓存的页面
			refresh(currentPath);
			// 重新渲染页面
			setIsRefresh(true);
		},
		[TabActionKeys.CLOSE]: removeTab,
		[TabActionKeys.CLOSE_RIGHT]: closeRightTabs,
		[TabActionKeys.CLOSE_LEFT]: closeLeftTabs,
		[TabActionKeys.CLOSE_OTHERS]: closeOtherTabs,
		[TabActionKeys.CLOSE_ALL]: closeAllTabs,
		[TabActionKeys.PIN]: pinTab,
		[TabActionKeys.UNPIN]: unpinTab,
		[TabActionKeys.OPEN_IN_NEW_WINDOW]: (tabKey: string) => {
			const tab = useTabsStore.getState().openTabs.get(tabKey);
			const search = tab?.historyState?.search ?? "";
			const hash = tab?.historyState?.hash ?? "";
			const base = (import.meta.env.BASE_URL ?? "/").replace(/\/$/, "");
			const url = `${window.location.origin}${base}${tabKey}${search}${hash}`;
			window.open(url, "_blank", "noopener,noreferrer");
		},
		[TabActionKeys.MAXIMIZE]: () => toggleMaximize(true),
		[TabActionKeys.RESTORE_MAXIMIZE]: () => toggleMaximize(false),
	}), [refresh, setIsRefresh, removeTab, closeRightTabs, closeLeftTabs, closeOtherTabs, closeAllTabs, pinTab, unpinTab, toggleMaximize]);

	/**
	 * 处理菜单点击事件
	 * @param {string} menuKey - 被点击的菜单项键
	 * @param {string} nodeKey - 当前标签页的键
	 */
	const onClickMenu = useCallback((menuKey: string, nodeKey: string) => {
		const action = actions[menuKey as keyof typeof actions];
		if (action) {
			action(nodeKey);
		}
	}, [actions]);

	return [items, onClickMenu] as const;
}
