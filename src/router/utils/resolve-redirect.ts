import type { AppRouteRecordRaw } from "@/router/types";

/**
 * @zh 解析父路由的默认重定向目标（只看一层 children）
 * 优先级：
 * 1. route.redirect（用户显式声明，最高优先）
 * 2. 第一个 非 index / 非 hideInMenu / 有 path / 可渲染 的子路由
 * 3. 第一个 非 index / 有 path / 可渲染 的子路由（兜底，所有子都 hideInMenu 时）
 *
 * 同时做基础循环防护：跳过 path === route.path 的子节点。
 *
 * @en Resolve the default redirect target for a parent route (only one level of children).
 * Priority:
 * 1. route.redirect (explicit user declaration, highest priority)
 * 2. First non-index / non-hideInMenu / has path / renderable child route
 * 3. First non-index / has path / renderable child route (fallback when all children are hideInMenu)
 *
 * Includes basic cycle protection: skip children whose path === route.path.
 */
export function resolveDefaultChild(
	route: AppRouteRecordRaw,
	visited: Set<string> = new Set(),
): string | undefined {
	if (route.redirect)
		return route.redirect;
	if (!route.children?.length)
		return undefined;

	const parentPath = "path" in route ? route.path : undefined;
	if (parentPath)
		visited.add(parentPath);

	const isRenderable = (child: AppRouteRecordRaw) =>
		Boolean(child.Component) || Boolean(child.children?.length) || Boolean(child.handle?.link);

	const pickable = route.children.filter((child) => {
		if (child.index)
			return false;
		if (!("path" in child) || !child.path)
			return false;
		if (visited.has(child.path))
			return false;
		return isRenderable(child);
	});

	const visible = pickable.find(child => !child.handle?.hideInMenu);
	const fallback = visible ?? pickable[0];
	return fallback && "path" in fallback ? fallback.path : undefined;
}
