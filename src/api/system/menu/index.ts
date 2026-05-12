import type { MenuTypeName, StatusType, SystemMenu } from "./types";
import { request } from "@/utils/request";

export * from "./types";

/* ----------------------------- 适配器 (Mock 兼容) ----------------------------- */
/**
 * Mock 后端仍然使用旧的扁平结构 (parentId/menuType/perms/icon/order/...)，
 * 这里把它转换成新的 SystemMenu 结构，UI 层不感知差异。
 */

interface LegacyMenuItem {
	id: number | string
	parentId?: number | string
	menuType?: 0 | 1 | 2 | 3
	name?: string
	title?: string
	path?: string
	component?: string
	redirect?: string
	icon?: string
	order?: number
	status?: StatusType
	perms?: string
	keepAlive?: boolean | 0 | 1
	hideInMenu?: boolean | 0 | 1
	hideInBreadcrumb?: boolean | 0 | 1
	affix?: boolean | 0 | 1
	ignoreAccess?: boolean | 0 | 1
	currentActiveMenu?: string
	iframeLink?: string
	externalLink?: string
	openInNewWindow?: boolean | 0 | 1
	badge?: string
	remark?: string
	createTime?: number
	updateTime?: number
}

function toBool(v: unknown): boolean | undefined {
	if (v === undefined || v === null || v === "") {
		return undefined;
	}
	if (typeof v === "boolean") {
		return v;
	}
	if (typeof v === "number") {
		return v === 1;
	}
	return Boolean(v);
}

function inferMenuType(item: LegacyMenuItem, allItems: LegacyMenuItem[]): MenuTypeName {
	const mt = item.menuType;
	if (mt === 1) {
		return "embedded";
	}
	if (mt === 2) {
		return "link";
	}
	if (mt === 3) {
		return "button";
	}
	// menuType === 0 或缺省: 判断是否为目录 (catalog) — 有非按钮子项时视为目录
	const hasNavChildren = allItems.some(child =>
		String(child.parentId ?? "") === String(item.id)
		&& child.menuType !== 3,
	);
	return hasNavChildren ? "catalog" : "menu";
}

export function legacyToSystemMenu(item: LegacyMenuItem, allItems: LegacyMenuItem[] = []): SystemMenu {
	const type = inferMenuType(item, allItems);
	return {
		id: String(item.id),
		pid: item.parentId === undefined || item.parentId === null || item.parentId === "" ? "" : String(item.parentId),
		name: item.name ?? "",
		path: item.path ?? "",
		component: item.component || undefined,
		redirect: item.redirect || undefined,
		authCode: item.perms ?? "",
		type,
		meta: {
			title: item.title || undefined,
			icon: item.icon || undefined,
			order: item.order,
			activePath: item.currentActiveMenu || undefined,
			iframeSrc: item.iframeLink || undefined,
			link: item.externalLink || undefined,
			openInNewWindow: toBool(item.openInNewWindow),
			keepAlive: toBool(item.keepAlive),
			hideInMenu: toBool(item.hideInMenu),
			hideInBreadcrumb: toBool(item.hideInBreadcrumb),
			affixTab: toBool(item.affix),
			badge: item.badge || undefined,
		},
		// 扩展字段，沿用旧 mock
		status: item.status ?? 1,
		ignoreAccess: toBool(item.ignoreAccess) ?? false,
		remark: item.remark,
		createTime: item.createTime,
		updateTime: item.updateTime,
	};
}

/** 把新结构反向转回旧字段，便于走 mock 的写接口 */
export function systemMenuToLegacy(menu: SystemMenu): LegacyMenuItem {
	const meta = menu.meta ?? {};
	const menuTypeMap: Record<MenuTypeName, 0 | 1 | 2 | 3> = {
		catalog: 0,
		menu: 0,
		embedded: 1,
		link: 2,
		button: 3,
	};
	return {
		id: menu.id,
		parentId: menu.pid || "",
		menuType: menuTypeMap[menu.type],
		name: menu.name,
		title: meta.title,
		path: menu.path,
		component: menu.component,
		redirect: menu.redirect,
		icon: meta.icon,
		order: meta.order,
		status: (menu as any).status ?? 1,
		perms: menu.authCode,
		keepAlive: meta.keepAlive ? 1 : 0,
		hideInMenu: meta.hideInMenu ? 1 : 0,
		hideInBreadcrumb: meta.hideInBreadcrumb ? 1 : 0,
		affix: meta.affixTab ? 1 : 0,
		ignoreAccess: (menu as any).ignoreAccess ? 1 : 0,
		currentActiveMenu: meta.activePath,
		iframeLink: meta.iframeSrc,
		externalLink: meta.link,
		openInNewWindow: meta.openInNewWindow ? 1 : 0,
		badge: meta.badge,
		remark: (menu as any).remark,
		createTime: (menu as any).createTime,
		updateTime: (menu as any).updateTime,
	};
}

/* ----------------------------- 接口 ----------------------------- */

/* 获取菜单列表 */
export async function fetchMenuList(data: any) {
	const res = await request
		.get<ApiListResponse<LegacyMenuItem>>("menu-list", { searchParams: data, ignoreLoading: true })
		.json();
	const list = res.data?.list ?? [];
	const transformed = list.map(item => legacyToSystemMenu(item, list));
	return {
		...res,
		data: {
			...res.data,
			list: transformed,
		},
	} as ApiListResponse<SystemMenu>;
}

/* 新增菜单 */
export function fetchAddMenuItem(data: SystemMenu) {
	return request
		.post<ApiResponse<string>>("menu-item", { json: systemMenuToLegacy(data), ignoreLoading: true })
		.json();
}

/* 修改菜单 */
export function fetchUpdateMenuItem(data: SystemMenu) {
	return request
		.put<ApiResponse<string>>("menu-item", { json: systemMenuToLegacy(data), ignoreLoading: true })
		.json();
}

/* 删除菜单 */
export function fetchDeleteMenuItem(id: string | number) {
	return request.delete<ApiResponse<string>>("menu-item", { json: id, ignoreLoading: true }).json();
}

/* 批量删除菜单 */
export function fetchBatchDeleteMenuItems(ids: Array<string | number>) {
	return request.delete<ApiResponse<string>>("menu-batch", { json: { ids }, ignoreLoading: true }).json();
}

/* 批量修改菜单状态 */
export function fetchBatchUpdateMenuStatus(ids: Array<string | number>, status: StatusType) {
	return request.put<ApiResponse<string>>("menu-batch-status", { json: { ids, status }, ignoreLoading: true }).json();
}
