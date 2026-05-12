import { Grid, Watermark } from "antd";
import { useEffect, useMemo, useRef } from "react";
import { useShallow } from "zustand/react/shallow";
import { useDeviceType } from "@/hooks/use-device-type";
import { useLayoutFooterStyle, useLayoutHeaderStyle } from "@/hooks/use-layout-style";

import { usePreferencesStore } from "@/store/preferences";
import { useTabsStore } from "@/store/tabs";
import { cn } from "@/utils/cn";

import { footerHeight, headerHeight, tabbarHeight } from "../constants";
import { useLayout } from "../hooks";
import LayoutContent from "../layout-content";
import LayoutFooter from "../layout-footer";
import LayoutHeader from "../layout-header";
import LayoutMenu from "../layout-menu";
import { useMenu } from "../layout-menu/use-menu";
import LayoutMixedSidebar from "../layout-mixed-sidebar";
import LayoutMobileMenu from "../layout-mobile-menu";
import LayoutSidebar from "../layout-sidebar";
import LayoutTabbar from "../layout-tabbar";
import { BreadcrumbViews } from "../widgets/breadcrumb-views";
import { Logo } from "../widgets/logo";

const { useBreakpoint } = Grid;

/**
 * Please do not use this component through lazy, otherwise the switching routing page will flash.
 * 请不要通过 lazy 使用这个组件，否则切换路由页面会发生闪动。
 *
 * NO:
 * const ContainerLayout = lazy(() => import("@/layout/container-layout"));
 *
 * YES:
 * import ContainerLayout from "@/layout/container-layout";
 */
export default function ContainerLayout() {
	const screens = useBreakpoint();
	const { isTopNav, isTwoColumnNav, isMixedNav, sidebarWidth, sideCollapsedWidth, firstColumnWidthInTwoColumnNavigation } = useLayout();
	const isMaximize = useTabsStore(state => state.isMaximize);
	const {
		watermark,
		watermarkContent,
		enableFooter,
		fixedFooter,
		tabbarEnable,
		sidebarEnable,
		sidebarCollapsed,
	} = usePreferencesStore(
		useShallow(state => ({
			watermark: state.watermark,
			watermarkContent: state.watermarkContent,
			enableFooter: state.enableFooter,
			fixedFooter: state.fixedFooter,
			tabbarEnable: state.tabbarEnable,
			sidebarEnable: state.sidebarEnable,
			sidebarCollapsed: state.sidebarCollapsed,
		})),
	);
	const setPreferences = usePreferencesStore(state => state.setPreferences);
	const { isMobile } = useDeviceType();
	const { sideNavItems, topNavItems, handleMenuSelect, sideNavMenuKeyInSplitMode } = useMenu();

	const { setLayoutHeaderHeight } = useLayoutHeaderStyle();
	const { setLayoutFooterHeight } = useLayoutFooterStyle();

	/**
	 * 仅在断点跨段(mobile/tablet/pc)时同步一次 sidebarCollapsed,
	 * 避免在同段内的尺寸抖动反复打回用户的手动展开/折叠。
	 */
	const lastBreakpointSegmentRef = useRef<"pc" | "tablet" | "mobile" | null>(null);
	useEffect(() => {
		let segment: "pc" | "tablet" | "mobile" | null = null;
		if (screens.xl) {
			segment = "pc";
		}
		else if (screens.md) {
			segment = "tablet";
		}
		else if (screens.xs || screens.sm) {
			segment = "mobile";
		}

		/* 还未匹配到任何断点(初始 SSR/首屏空对象),不动用户偏好 */
		if (segment === null || segment === lastBreakpointSegmentRef.current) {
			return;
		}

		lastBreakpointSegmentRef.current = segment;

		const target = segment === "tablet";
		if (target !== sidebarCollapsed) {
			setPreferences("sidebarCollapsed", target);
		}
	}, [screens, sidebarCollapsed, setPreferences]);

	const sidebarEnableState = useMemo(() => !isTopNav && sidebarEnable, [isTopNav, sidebarEnable]);
	const computedSidebarWidth = useMemo(() => {
		if (isMaximize || isMobile) {
			return 0;
		}
		const currentSidebarWidth = sidebarCollapsed ? sideCollapsedWidth : sidebarWidth;
		if (isTwoColumnNav) {
			/* 双列导航，第一列默认宽度 */
			const secondColumnWidth = sideNavItems.length > 0 ? currentSidebarWidth : 0;
			return secondColumnWidth + (firstColumnWidthInTwoColumnNavigation ?? 0);
		}
		if (sidebarEnableState) {
			return sideNavItems.length > 0 ? currentSidebarWidth : 0;
		}
		return 0;
	}, [
		// Mobile
		isMobile,
		isMaximize,
		isTwoColumnNav,
		sidebarEnableState,
		sidebarWidth,
		sidebarCollapsed,
		sideCollapsedWidth,
		firstColumnWidthInTwoColumnNavigation,
		sideNavItems.length,
	]);

	/**
	 * @zh 计算 header 和 tabbar 的高度
	 * @en Calculate the height of header and tabbar
	 */
	const headerWrapperHeight = useMemo(() => {
		let height = headerHeight;
		if (tabbarEnable) {
			height += tabbarHeight;
		}
		return height;
	}, [tabbarEnable, tabbarHeight]);

	useEffect(() => {
		setLayoutHeaderHeight(isMaximize ? tabbarHeight : headerWrapperHeight);
	}, [headerWrapperHeight, isMaximize]);

	useEffect(() => {
		setLayoutFooterHeight(footerHeight);
	}, []);

	const watermarkContainer = (
		<section
			style={{
				paddingLeft: computedSidebarWidth,
			}}
			className={cn(
				"transition-all flex flex-col h-screen",
			)}
		>
			<LayoutHeader>
				{isTopNav || isMixedNav
					? (
						<>
							{isTopNav ? <Logo sidebarCollapsed={false} className="mr-8" /> : null}
							<LayoutMenu mode="horizontal" menus={topNavItems} handleMenuSelect={handleMenuSelect} />
						</>
					)
					: <BreadcrumbViews />}
			</LayoutHeader>
			{tabbarEnable ? <LayoutTabbar /> : null}

			{/* Mobile Menu */}
			<LayoutMobileMenu />

			{/* PC */}
			{
				sidebarEnableState && !isTwoColumnNav && sideNavItems.length > 0
					? (
						<LayoutSidebar
							computedSidebarWidth={computedSidebarWidth}
						>
							<LayoutMenu
								autoExpandCurrentMenu
								menus={sideNavItems}
								handleMenuSelect={handleMenuSelect}
							/>
						</LayoutSidebar>
					)
					: null
			}
			{
				isTwoColumnNav
					? (
						<LayoutMixedSidebar
							sideNavMenuKeyInSplitMode={sideNavMenuKeyInSplitMode}
							computedSidebarWidth={computedSidebarWidth}
							sideNavItems={sideNavItems}
							topNavItems={topNavItems}
							handleMenuSelect={handleMenuSelect}
						/>
					)
					: null
			}

			<LayoutContent />

			{enableFooter && fixedFooter ? <LayoutFooter className="bg-colorBgContainer" /> : null}
		</section>
	);

	/**
	 * 始终挂载 Watermark,通过 content 控制开关。
	 * 不能改成条件渲染:开/关时 watermarkContainer 的父节点类型变化,
	 * 整棵子树会卸载重挂,等同于把当前页面+KeepAlive 缓存全部丢掉。
	 */
	return (
		<Watermark content={watermark ? watermarkContent : ""}>
			{watermarkContainer}
		</Watermark>
	);
}
