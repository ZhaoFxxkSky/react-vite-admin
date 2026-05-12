import type { TabPaneProps } from "antd";

import { create } from "zustand";
import { persist } from "zustand/middleware";

import { usePreferencesStore } from "@/store/preferences";
import { getAppNamespace } from "@/utils/get-app-namespace";

/**
 * @zh 标签页项目属性接口
 * @en Tab item properties interface.
 */
export interface TabItemProps extends Omit<TabPaneProps, "tab"> {
	key: string
	label: React.ReactNode
	/**
	 * @zh 是否可拖拽
	 * @en Whether it can be dragged.
	 */
	draggable?: boolean
	/**
	 * @zh 是否固定标签页（固定后不可关闭，且会被 closeOthers/closeLeft/closeRight/closeAll 跳过）
	 * @en Whether the tab is pinned (pinned tabs are not closable and skipped by close-* actions).
	 */
	pinned?: boolean
	/**
	 * @zh 标签页图标名称（如 carbon:workspace）
	 * @en Tab icon name (e.g. carbon:workspace).
	 */
	icon?: string
	/**
	 * 可选的历史状态值，如 search 和 hash，可存储于此
	 * 在目标路由中可通过 useLocation 钩子访问该状态
	 * @see {@link https://reactrouter.com/en/main/hooks/use-navigate#optionsstate | usenavigate - options state}
	 */
	historyState?: Record<string, any>
}

export interface TabStateType extends Omit<TabItemProps, "label"> {
	label: string
	/**
	 * @zh 标签页的新标题，用于修改标签页的标题
	 * @en The new title of the tab, used to modify the title of the tab.
	 */
	newTabTitle?: React.ReactNode

	/**
	 * @zh 标签页激活状态下的图标名称
	 * @en Tab active icon name.
	 */
	activeIcon?: string
}

/**
 * @zh 初始状态
 * @en Initial state.
 */
const initialState = {
	/**
	 * @zh 标签页集合
	 * @en Tab collection.
	 */
	openTabs: new Map<string, TabStateType>([]),
	/**
	 * @zh 当前激活的标签页
	 * @en The currently active tab.
	 */
	activeKey: "",
	/**
	 * @zh 标签页是否处于刷新状态
	 * @en Whether it is in a refresh state.
	 */
	isRefresh: false,
	/**
	 * @zh 标签页是否最大化
	 * @en Whether the tab is maximized.
	 */
	isMaximize: false,
};

type TabsState = typeof initialState;

/**
 * @zh 标签页的操作方法
 * @en Tab operation methods.
 */
interface TabsAction {
	setIsRefresh: (state: boolean) => void
	addTab: (routePath: string, tabProps: TabStateType) => void
	insertBeforeTab: (routePath: string, tabProps: TabStateType) => void
	removeTab: (routePath: string) => void
	closeRightTabs: (routePath: string) => void
	closeLeftTabs: (routePath: string) => void
	closeOtherTabs: (routePath: string) => void
	closeAllTabs: () => void
	pinTab: (routePath: string) => void
	unpinTab: (routePath: string) => void
	setActiveKey: (routePath: string) => void
	resetTabs: () => void
	changeTabOrder: (from: number, to: number) => void
	toggleMaximize: (state: boolean) => void
	setTableTitle: (routePath: string, title: string) => void
	resetTableTitle: (routePath: string) => void
};

/**
 * @zh 标签页状态管理
 * @en Tab state management.
 */
export const useTabsStore = create<TabsState & TabsAction>()(
	persist(
		set => ({
			...initialState,

			/**
			 * @zh 设置标签页是否处于刷新状态
			 * @en Set whether the tab is in a refresh state.
			 */
			setIsRefresh: (state: boolean) => {
				set({ isRefresh: state });
			},

			/**
			 * @zh 设置标签页
			 * @en Set the tab.
			 */
			setActiveKey: (routePath: string) => {
				set({ activeKey: routePath });
			},

			/**
			 * @zh 在最前面插入标签页
			 * @en Insert a tab at the front.
			 */
			insertBeforeTab: (routePath: string, tabProps: TabStateType) => {
				set((state) => {
					if (routePath.length) {
						const newMap = new Map([[routePath, tabProps]]);
						for (const [key, value] of state.openTabs) {
							newMap.set(key, value);
						}
						return { openTabs: newMap };
					}
					return state;
				});
			},

			/**
			 * @zh 添加标签页
			 * @en Add a tab.
			 */
			addTab: (routePath: string, tabProps: TabStateType) => {
				set((state) => {
					if (routePath.length) {
						const newTabs = new Map(state.openTabs);

						/**
						 * 1. 如果 tab 已经存在，则更新 historyState 属性，所以不去重，且 ...newTabs.get(routePath) 是为了保证首页的 closable 属性不被覆盖
						 * 2. 如果 tab 不存在，则添加到 Map 中
						 */
						newTabs.set(routePath, { ...newTabs.get(routePath), ...tabProps });
						return { openTabs: newTabs };
					}
					return state;
				});
			},

			/**
			 * @zh 移除标签页
			 * @en Remove a tab.
			 */
			removeTab: (routePath: string) => {
				set((state) => {
					const target = state.openTabs.get(routePath);

					// 防御:不存在或已固定的标签页不能关闭
					if (!target || target.pinned) {
						return state;
					}
					// 至少保留一个标签页
					if (state.openTabs.size <= 1) {
						return state;
					}

					const newTabs = new Map(state.openTabs);
					newTabs.delete(routePath);
					let newActiveKey = state.activeKey;

					// 移除当前激活的标签页，则选择最后一个标签页
					if (routePath === state.activeKey) {
						const tabsArray = Array.from(newTabs.keys());
						newActiveKey = tabsArray.at(-1) ?? "";
					}

					return { openTabs: newTabs, activeKey: newActiveKey };
				});
			},

			/**
			 * @zh 关闭右侧标签页
			 * @en Close tabs on the right.
			 */
			closeRightTabs: (routePath: string) => {
				set((state) => {
					const newTabs = new Map();
					let found = false;
					let newActiveKey = state.activeKey;

					// 遍历当前所有标签页
					for (const [key, value] of state.openTabs) {
						// 在 routePath 之前的标签页全部保留；之后的仅保留固定的标签页
						if (!found || value.pinned) {
							newTabs.set(key, value);
						}
						// 如果当前key等于指定路径，标记为已找到
						if (key === routePath) {
							found = true;
						}
					}

					// 当前激活的标签页若被关闭，则将激活标签页设置为指定路径
					if (!newTabs.has(state.activeKey)) {
						newActiveKey = routePath;
					}

					// 返回更新后的状态
					return { openTabs: newTabs, activeKey: newActiveKey };
				});
			},

			/**
			 * @zh 关闭左侧标签页
			 * @en Close tabs on the left.
			 */
			closeLeftTabs: (routePath: string) => {
				set((state) => {
					const newTabs = new Map();
					let found = false;
					let newActiveKey = state.activeKey;

					// 遍历当前所有标签页:保留 routePath 及其之后的所有标签页 + 任意位置的固定标签页
					for (const [key, value] of state.openTabs) {
						if (found || key === routePath || value.pinned) {
							newTabs.set(key, value);
						}
						if (key === routePath) {
							found = true;
						}
					}

					// 当前激活的标签页若被关闭，则将激活标签页设置为指定路径
					if (!newTabs.has(state.activeKey)) {
						newActiveKey = routePath;
					}

					// 返回更新后的状态
					return { openTabs: newTabs, activeKey: newActiveKey };
				});
			},

			/**
			 * @zh 关闭其他标签页
			 * @en Close other tabs.
			 */
			closeOtherTabs: (routePath: string) => {
				set((state) => {
					const newTabs = new Map();

					// 保留：指定标签页 + 所有固定的标签页（保持原顺序）
					for (const [key, value] of state.openTabs) {
						if (key === routePath || value.pinned) {
							newTabs.set(key, value);
						}
					}

					// 更新激活的标签页
					let newActiveKey = state.activeKey;
					if (!newTabs.has(state.activeKey)) {
						newActiveKey = routePath;
					}

					return { openTabs: newTabs, activeKey: newActiveKey };
				});
			},

			/**
			 * @zh 关闭所有标签页
			 * @en Close all tabs.
			 */
			closeAllTabs: () => {
				set((state) => {
					const newTabs = new Map();

					// 保留所有固定的标签页（保持原顺序）
					for (const [key, value] of state.openTabs) {
						if (value.pinned) {
							newTabs.set(key, value);
						}
					}

					// 当前激活的标签页若被关闭，则切到第一个保留的标签页
					let newActiveKey = state.activeKey;
					if (!newTabs.has(state.activeKey)) {
						newActiveKey = newTabs.keys().next().value ?? "";
					}

					return { openTabs: newTabs, activeKey: newActiveKey };
				});
			},

			/**
			 * @zh 固定标签页（自动移到所有固定标签的末尾）
			 * @en Pin a tab (auto-move to the end of pinned section).
			 */
			pinTab: (routePath: string) => {
				set((state) => {
					const target = state.openTabs.get(routePath);
					if (!target || target.pinned) {
						return state;
					}

					// 重排:[原有固定], [新固定], [其他非固定]
					const newTabs = new Map<string, TabStateType>();
					const others: [string, TabStateType][] = [];
					for (const [key, value] of state.openTabs) {
						if (key === routePath)
							continue;
						if (value.pinned) {
							newTabs.set(key, value);
						}
						else {
							others.push([key, value]);
						}
					}
					newTabs.set(routePath, { ...target, pinned: true });
					for (const [key, value] of others) {
						newTabs.set(key, value);
					}
					return { openTabs: newTabs };
				});
			},

			/**
			 * @zh 取消固定标签页（自动移到非固定区首位）
			 * @en Unpin a tab (auto-move to the start of unpinned section).
			 */
			unpinTab: (routePath: string) => {
				set((state) => {
					const target = state.openTabs.get(routePath);
					if (!target || !target.pinned) {
						return state;
					}

					// 重排:[其他固定], [新解固], [原有非固定]
					const newTabs = new Map<string, TabStateType>();
					const others: [string, TabStateType][] = [];
					for (const [key, value] of state.openTabs) {
						if (key === routePath)
							continue;
						if (value.pinned) {
							newTabs.set(key, value);
						}
						else {
							others.push([key, value]);
						}
					}
					newTabs.set(routePath, { ...target, pinned: false });
					for (const [key, value] of others) {
						newTabs.set(key, value);
					}
					return { openTabs: newTabs };
				});
			},

			/**
			 * @zh 更改标签页顺序
			 * @en Change tab order.
			 */
			changeTabOrder: (from: number, to: number) => {
				set((state) => {
					const tabs = Array.from(state.openTabs.entries());
					if (from < 0 || to < 0 || from >= tabs.length || to >= tabs.length) {
						return state;
					}
					// 限制:固定与非固定标签不可互换位置（只能在各自组内排序）
					const fromPinned = !!tabs[from][1].pinned;
					const toPinned = !!tabs[to][1].pinned;
					if (fromPinned !== toPinned) {
						return state;
					}
					const [movedTab] = tabs.splice(from, 1);
					tabs.splice(to, 0, movedTab);
					return { openTabs: new Map(tabs) };
				});
			},

			/**
			 * @zh 切换标签页最大化状态
			 * @en Toggle tab maximization status
			 * @param {boolean} state - 最大化状态
			 */
			toggleMaximize: (state: boolean) => {
				set({ isMaximize: state });
			},

			/**
			 * @zh 设置标签页标题
			 * @en Set the tab title
			 */
			setTableTitle: (routePath: string, title: React.ReactNode) => {
				set((state) => {
					const newTabs = new Map(state.openTabs);
					const targetTab = newTabs.get(routePath);
					if (targetTab) {
						targetTab.newTabTitle = title;
						newTabs.set(routePath, targetTab);
						return { openTabs: newTabs };
					}
					return state;
				});
			},

			/**
			 * @zh 重置标签页标题（删除自定义的标题）
			 * @en Reset the tab title (delete custom titles)
			 */
			resetTableTitle: (routePath: string) => {
				set((state) => {
					const newTabs = new Map(state.openTabs);
					const targetTab = newTabs.get(routePath);
					if (targetTab) {
						delete targetTab.newTabTitle;
						newTabs.set(routePath, targetTab);
						return { openTabs: newTabs };
					}
					return state;
				});
			},

			/**
			 * @zh 重置所有标签页的状态
			 * @en Reset all tab states
			 */
			resetTabs: () => {
				set(() => {
					return { ...initialState };
				});
			},

		}),
		{
			name: getAppNamespace("tabbar"),
			/**
			 * activeKey 不需要持久化存储
			 *
			 * 假如页面路由为 /home
			 * 手动在地址栏输入 /about
			 * activeKey 仍为 /home 导致 src/layout/layout-tabbar/index.tsx 的自动导航功能失效
			 * @see https://github.com/ZhaoFxxkSkyblog/react-vite-admin/issues/1
			 */
			partialize: (state) => {
				return Object.fromEntries(
					Object.entries(state).filter(([key]) => !["activeKey", "isRefresh"].includes(key)),
				);
			},
			/**
			 * openTabs 是一个 Map，持久化存储需要手动管理
			 * How do I use it with Map and Set
			 * @see https://github.com/pmndrs/zustand/blob/v5.0.1/docs/integrations/persisting-store-data.md#how-do-i-use-it-with-map-and-set
			 */
			storage: {
				getItem: (name) => {
					const str = sessionStorage.getItem(name);
					// 是否开启持久化存储，如果未开启则在页面初次进入时返回 null 即可
					const isPersist = usePreferencesStore.getState().tabbarPersist;
					if (!str || !isPersist)
						return null;
					try {
						const existingValue = JSON.parse(str);
						return {
							...existingValue,
							state: {
								...existingValue.state,
								openTabs: new Map(existingValue.state.openTabs),
							},
						};
					}
					catch {
						return null;
					}
				},
				setItem: (name, newValue) => {
					// functions cannot be JSON encoded
					const str = JSON.stringify({
						...newValue,
						state: {
							...newValue.state,
							openTabs: Array.from(newValue.state.openTabs.entries()),
						},
					});
					sessionStorage.setItem(name, str);
				},
				removeItem: name => sessionStorage.removeItem(name),
			},
		},
	),

);
