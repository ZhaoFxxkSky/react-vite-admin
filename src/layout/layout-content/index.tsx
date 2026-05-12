import { RocketOutlined } from "@ant-design/icons";
import { FloatButton, theme } from "antd";
import { KeepAlive, useKeepAliveRef } from "keepalive-for-react";
import { useEffect, useMemo, useRef } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { useLocation, useOutlet } from "react-router";
import { GlobalSpin } from "@/components/global-spin";
import { PageError } from "@/components/page-error";
import { Scrollbar } from "@/components/scrollbar";
import { useCurrentRoute } from "@/hooks/use-current-route";
import { useLayoutContentStyle } from "@/hooks/use-layout-style";
import { CSS_VARIABLE_LAYOUT_CONTENT_HEIGHT, ELEMENT_ID_MAIN_CONTENT } from "@/layout/constants";

import LayoutFooter from "@/layout/layout-footer";
import { useAccessStore } from "@/store/access";
import { usePreferencesStore } from "@/store/preferences";

import { useTabsStore } from "@/store/tabs";

export interface LayoutContentProps { }

export default function LayoutContent() {
	const {
		token: { colorBgLayout },
	} = theme.useToken();
	const { pathname, search } = useLocation();
	const outlet = useOutlet();
	const { contentElement } = useLayoutContentStyle();
	const scrollableRef = useRef<HTMLElement>(null);

	const aliveRef = useKeepAliveRef();
	const isRefresh = useTabsStore(state => state.isRefresh);
	const openTabs = useTabsStore(state => state.openTabs);
	const tabbarEnable = usePreferencesStore(state => state.tabbarEnable);
	const flatRouteList = useAccessStore(state => state.flatRouteList);
	const transitionName = usePreferencesStore(state => state.transitionName);
	const transitionEnable = usePreferencesStore(state => state.transitionEnable);
	const enableFooter = usePreferencesStore(state => state.enableFooter);
	const fixedFooter = usePreferencesStore(state => state.fixedFooter);
	const enableBackTopButton = usePreferencesStore(state => state.enableBackTopButton);
	const currentRoute = useCurrentRoute();

	/**
	 * to distinguish different pages to cache
	 * fullPathKey === false 时，只用 pathname 作为缓存 key，忽略 query 参数
	 */
	const cacheKey = useMemo(() => {
		if (currentRoute?.handle?.fullPathKey === false) {
			return pathname;
		}
		return pathname + search;
	}, [pathname, search, currentRoute]);

	/**
	 * 当使用关闭当前标签页、关闭右侧标签页、关闭左侧标签页、关闭其他标签页、关闭所有标签页功能时，需要清除这个标签页的缓存
	 */
	useEffect(() => {
		const cacheNodes = aliveRef.current?.getCacheNodes?.();
		cacheNodes?.forEach((node) => {
			if (!openTabs.has(node.cacheKey)) {
				aliveRef.current?.destroy(node.cacheKey);
			}
		});
	}, [openTabs]);

	/**
	 * 关闭多 tab 功能，清空所有的缓存页面
	 */
	useEffect(() => {
		if (!tabbarEnable) {
			const cacheNodes = aliveRef.current?.getCacheNodes?.();
			cacheNodes?.forEach((node) => {
				/* 不包含当前页面 */
				if (node.cacheKey !== cacheKey) {
					aliveRef.current?.destroy(node.cacheKey);
				}
			});
		}
	}, [tabbarEnable]);

	/* KeepAlive 的刷新 */
	useEffect(() => {
		/* 仅在启用标签栏时生效 */
		if (tabbarEnable && isRefresh) {
			aliveRef.current?.refresh();
		}
	}, [isRefresh]);

	/* 路由设置 keepAlive = false 则不缓存页面 */
	const keepAliveExclude = useMemo(() => {
		/**
		 * 如果不开启多 tab 功能，则不需要 KeepAlive 功能
		 * 为了保留页面的切换动画，只需要把所有的路由放到 exclude 数组中
		 */
		if (!tabbarEnable) {
			return Object.keys(flatRouteList);
		}
		return Object.entries(flatRouteList).reduce<string[]>((acc, [key, value]) => {
			if (value.handle.keepAlive === false || value.handle.domCached === false) {
				acc.push(key);
			}
			return acc;
		}, []);
	}, [flatRouteList, tabbarEnable]);

	return (
		<main
			id={ELEMENT_ID_MAIN_CONTENT}
			ref={contentElement}
			className="relative overflow-y-auto overflow-x-hidden grow"
			style={
				{
					backgroundColor: colorBgLayout,
				}
			}
		>
			<Scrollbar ref={scrollableRef}>
				<GlobalSpin>
					<div
						className="flex flex-col h-full"
					>
						<div
							style={{
								height: `var(${CSS_VARIABLE_LAYOUT_CONTENT_HEIGHT})`,
							}}
						>
							<KeepAlive
								max={20}
								transition
								duration={300}
								cacheNodeClassName={transitionEnable ? `keepalive-${transitionName}` : undefined}
								exclude={keepAliveExclude}
								activeCacheKey={cacheKey}
								aliveRef={aliveRef}
							>
								{/* 页面级 ErrorBoundary:页面崩溃只替换内容区,header/sider/tabbar 仍可点击 */}
								{/* key 绑定 cacheKey,切换路由后自动重置,避免错误状态滞留。 */}
								<ErrorBoundary key={cacheKey} FallbackComponent={PageError}>
									{outlet}
								</ErrorBoundary>
							</KeepAlive>
						</div>
						{enableFooter && !fixedFooter ? <LayoutFooter /> : null}
					</div>
				</GlobalSpin>
			</Scrollbar>
			{enableBackTopButton
				? (
					<FloatButton.BackTop
						icon={<RocketOutlined />}
						target={() => scrollableRef.current ?? document.documentElement}
					/>
				)
				: null}

		</main>
	);
}
