import type { Component } from "react";
import type { IndexRouteObject, NonIndexRouteObject, createBrowserRouter as RemixRouter } from "react-router";

export interface IndexRouteMeta extends Omit<IndexRouteObject, "id"> {
	redirect?: string
	handle: RouteMeta
}
export interface NonIndexRouteMeta extends Omit<NonIndexRouteObject, "id"> {
	redirect?: string
	handle: RouteMeta
	children?: AppRouteRecordRaw[]
}

export type AppRouteRecordRaw = IndexRouteMeta | NonIndexRouteMeta;

export interface RouteMeta {
	/**
	 * 激活图标（菜单/tab）
	 */
	activeIcon?: string

	/**
	 * 当前激活的菜单，有时候不想激活现有菜单，需要激活父级菜单时使用
	 */
	activePath?: string

	/**
	 * 是否固定标签页
	 * @default false
	 */
	affixTab?: boolean

	/**
	 * 固定标签页的顺序
	 * @default 0
	 */
	affixTabOrder?: number

	/**
	 * 需要特定的角色标识才可以访问
	 * @default []
	 */
	authority?: string[]

	/**
	 * 徽标
	 */
	badge?: string

	/**
	 * 徽标类型
	 */
	badgeType?: "dot" | "normal"

	/**
	 * 徽标颜色
	 */
	badgeVariants?:
	  | "default"
	  | "destructive"
	  | "primary"
	  | "success"
	  | "warning"
	  | string

	/**
	 * 路由对应dom是否缓存起来
	 */
	domCached?: boolean

	/**
	 * 路由的完整路径作为key（默认true）
	 */
	fullPathKey?: boolean

	/**
	 * 当前路由的子级在菜单中不展现
	 * @default false
	 */
	hideChildrenInMenu?: boolean

	/**
	 * 当前路由在面包屑中不展现
	 * @default false
	 */
	hideInBreadcrumb?: boolean

	/**
	 * 当前路由在菜单中不展现
	 * @default false
	 */
	hideInMenu?: boolean

	/**
	 * 当前路由在标签页不展现
	 * @default false
	 */
	hideInTab?: boolean

	/**
	 * 图标（菜单/tab）
	 */
	icon?: Component | string

	/**
	 * iframe 地址
	 */
	iframeSrc?: string

	/**
	 * 忽略权限，直接可以访问
	 * @default false
	 */
	ignoreAccess?: boolean

	/**
	 * 开启KeepAlive缓存
	 */
	keepAlive?: boolean

	/**
	 * 外链-跳转路径
	 */
	link?: string

	/**
	 * 标签页最大打开数量
	 * @default -1
	 */
	maxNumOfOpenTab?: number

	/**
	 * 菜单可以看到，但是访问会被重定向到403
	 */
	menuVisibleWithForbidden?: boolean

	/**
	 * 不使用基础布局（仅在顶级生效）
	 */
	noBasicLayout?: boolean

	/**
	 * 在新窗口打开
	 */
	openInNewWindow?: boolean

	/**
	 * 用于路由->菜单排序
	 */
	order?: number

	/**
	 * 页面内按钮级别的权限，用于控制页面内按钮的显示和隐藏
	 */
	permissions?: string[]

	/**
	 * 菜单所携带的参数
	 */
	query?: Record<string, any>

	/**
	 * 当前路由为请求后端接口得到的
	 */
	backstage?: boolean

	/**
	 * 标题名称
	 */
	title: string
}

export type ReactRouterType = ReturnType<typeof RemixRouter>;
export type RouterSubscriber = Parameters<ReactRouterType["subscribe"]>[0];
export type RouterState = ReactRouterType["state"];
export type RouterNavigate = ReactRouterType["navigate"];

// 使用类型别名提取公共类型
export type RouteFileModule = Record<string, { default: AppRouteRecordRaw[] }>;
