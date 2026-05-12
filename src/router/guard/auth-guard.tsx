import { userCenterService } from "#src/api/index.js";
import { useEffect } from "react";
import { Navigate, useLocation, useNavigate, useSearchParams } from "react-router";
import { useCurrentRoute } from "@/hooks/use-current-route";
import { hideLoading } from "@/plugins/hide-loading";
import { setupLoading } from "@/plugins/loading";
import { exception403Path, exception500Path, loginPath } from "@/router/extra-info";
import { accessRoutes, whiteRouteNames } from "@/router/routes";
import { isSendRoutingRequest } from "@/router/routes/config";
import { generateRoutesFromBackend } from "@/router/utils/generate-routes-from-backend";
import { generateRoutesByFrontend } from "@/router/utils/generate-routes-from-frontend";

import { useAccessStore } from "@/store/access";
import { useAuthStore } from "@/store/auth";

import { usePreferencesStore } from "@/store/preferences";
import { useUserStore } from "@/store/user";
import { removeDuplicateRoutes } from "./utils";

/**
 * @zh 路由白名单 1. 不进行权限校验， 2. 不会触发请求，例如用户信息接口
 * @en Routes whitelist 1. No permission verification, 2. Will not trigger requests, such as user information interface
 * @example "privacy-policy", "terms-of-service" and so on.
 */
const noLoginWhiteList = Array.from(whiteRouteNames).filter(item => item !== loginPath);

interface AuthGuardProps {
	children?: React.ReactNode
}

/**
 * @zh AuthGuard 组件，用于权限验证，代码的顺序很重要，不要随意调整
 * @en AuthGuard component, used for permission verification. The order of the code is important and should not be arbitrarily adjusted
 */
export function AuthGuard({ children }: AuthGuardProps) {
	const navigate = useNavigate();
	const [searchParams] = useSearchParams();
	const currentRoute = useCurrentRoute();
	const { pathname, search } = useLocation();
	const isLogin = useAuthStore(state => Boolean(state.accessToken));
	const isAuthorized = useUserStore(state => Boolean(state.id));
	const getUserInfo = useUserStore(state => state.getUserInfo);
	const userRoles = useUserStore(state => state.roles);
	const { setAccessStore, isAccessChecked } = useAccessStore();
	const { accessMode } = usePreferencesStore(state => state);

	const isPathInNoLoginWhiteList = noLoginWhiteList.includes(pathname);
	const homePath = useAccessStore(state => state.homePath);

	/**
	 * @zh 异步获取用户信息和路由配置
	 * @en Fetch user information and route configuration asynchronously
	 */
	useEffect(() => {
		async function fetchUserInfoAndRoutes() {
			/**
			 * @zh 登录跳转，防止闪烁
			 * @en Login redirect, prevent flicker
			 */
			setupLoading();

			/**
			 * @zh 初始化一个空数组来存放 Promise 对象
			 * @en Initialize an empty array to hold Promise objects
			 */
			const promises = [];

			/**
			 * @zh 获取用户信息
			 * @en Fetch user information
			 */
			promises.push(getUserInfo());

			/**
			 * @zh 非前端模式下，需要请求后端路由数据
			 * @en Request backend routes when not in frontend-only mode
			 */
			if (accessMode !== "frontend" && isSendRoutingRequest) {
				promises.push(userCenterService.listMyMenuUsingGET());
			}

			const results = await Promise.allSettled(promises);
			const [userInfoResult, routeResult] = results;
			const routes = [];
			const latestRoles = [];
			/**
			 * @zh 从用户接口中获取角色信息
			 * @en Fetch role information from the user interface
			 */
			if (userInfoResult.status === "fulfilled" && "roles" in userInfoResult.value) {
				latestRoles.push(...userInfoResult.value?.roles ?? []);
			}

			/**
			 * @zh 根据权限模式处理路由
			 * @en Handle routes based on access mode
			 */
			switch (accessMode) {
				case "backend": {
					// 从用户接口中获取路由
					if (!isSendRoutingRequest && userInfoResult.status === "fulfilled" && "menus" in userInfoResult.value) {
						routes.push(...await generateRoutesFromBackend(userInfoResult.value?.menus ?? []));
					}
					// 从单独接口中获取路由
					if (isSendRoutingRequest && routeResult.status === "fulfilled" && "data" in routeResult.value) {
						routes.push(...await generateRoutesFromBackend(routeResult.value?.data ?? []));
					}
					break;
				}
				case "mixed": {
					// 先加载后端路由
					if (!isSendRoutingRequest && userInfoResult.status === "fulfilled" && "menus" in userInfoResult.value) {
						routes.push(...await generateRoutesFromBackend(userInfoResult.value?.menus ?? []));
					}
					if (isSendRoutingRequest && routeResult.status === "fulfilled" && "data" in routeResult.value) {
						routes.push(...await generateRoutesFromBackend(routeResult.value?.data ?? []));
					}
					// 再叠加前端路由
					routes.push(...generateRoutesByFrontend(accessRoutes, latestRoles));
					break;
				}
				case "frontend":
				default: {
					routes.push(...generateRoutesByFrontend(accessRoutes, latestRoles));
					break;
				}
			}

			const uniqueRoutes = removeDuplicateRoutes(routes);
			setAccessStore(uniqueRoutes);

			const hasError = results.some(result => result.status === "rejected");

			/**
			 * @zh 网络请求失败，跳转到 500 页面
			 * @en Network request failed, redirect to 500 page
			 */
			if (hasError) {
				const unAuthorized = results.some((result: any) => result.reason.response.status === 401);
				if (!unAuthorized) {
					return navigate(exception500Path);
				}
			}

			/**
			 *
			 * @zh 开启动态路由条件下需要替换当前路由？
			 * 1. 浏览器导航进入动态路由地址，例如 /system/user
			 * 2. 动态路由未添加到路由，所以地址栏中依然是 /system/user 但匹配到的路由是 fallback (path = "*") 路由
			 * 3. 添加完动态路由后，使用 replace 替换当前路由，触发程序重新匹配到 /system/user 路由
			 *
			 * Refer：https://router.vuejs.org/guide/advanced/dynamic-routing#Adding-routes
			 *
			 * @en Under the condition of dynamic routing, do you need to replace the current route?
			 * 1. Browser navigation into a dynamic routing address, such as /system/user
			 * 2. The dynamic route is not added to the route, so the address bar is still /system/user but the matched route is the fallback (path = "*") route
			 * 3. After adding the dynamic route, use replace to replace the current route and trigger the program to match /system/user again
			 */
			navigate(`${pathname}${search}`, {
				replace: true,
				/**
				 * @zh 保证替换路由前不会显示 404 页面（登录页面，网速切换为 3G 会闪烁显示 404 页面）
				 * @en Ensure that the 404 page will not be displayed before replacing the route
				 */
				flushSync: true,
			});
		}
		/**
		 * @zh 只有在以下条件下才执行获取用户信息和路由的逻辑
		 * 1. 非路由白名单
		 * 2. 已登录
		 * 3. 未获取到用户信息和路由信息
		 *
		 * @en The logic of obtaining user information and routes is only executed under the following conditions
		 * 1. Not in the route whitelist
		 * 2. Logged in
		 * 3. Unable to obtain user information and route information
		 *
		 */
		if (!whiteRouteNames.includes(pathname) && isLogin && !isAuthorized) {
			fetchUserInfoAndRoutes();
		}
	}, [pathname, isLogin, isAuthorized]);

	/**
	 * @zh 路由白名单
	 * @en Route whitelist
	 * @see {noLoginWhiteList}
	 */
	if (isPathInNoLoginWhiteList) {
		hideLoading();
		return children;
	}

	/**
	 * @zh 未登录条件下的处理逻辑
	 * @en Processing logic under unlogged conditions
	 */
	/* --------------- Start ------------------ */
	if (!isLogin) {
		hideLoading();
		// 未登录且目标页不是登录页，则跳转到登录页
		if (pathname !== loginPath) {
			// pathname 长度大于 1，则携带当前路径跳转登录页，否则直接跳转登录页
			const redirectPath = pathname.length > 1 ? `${loginPath}?redirect=${pathname}${search}` : loginPath;
			return (
				<Navigate
					to={redirectPath}
					replace
				/>
			);
		}
		// 未登录且目标页是登录页，保留登录页
		else {
			return children;
		}
	}
	/* --------------- End ------------------ */

	/**
	 * @zh 登录条件下的处理逻辑
	 * @en Processing logic under logged conditions
	 */
	/* --------------- Start ------------------ */

	/**
	 * @zh 已登录条件下，匹配 login 路由，跳转到首页
	 * 放到用户信息前，因为 login 路由不会请求用户信息，所以放在前面判断
	 *
	 * @en Under logged conditions, match the login route and jump to the home page
	 * Put it before user information, because the login route will not request user information, so put it in front to judge
	 */
	if (pathname === loginPath) {
		/**
		 * @example login?redirect=/system/user
		 */
		const redirectPath = searchParams.get("redirect");
		if (redirectPath?.length && redirectPath !== pathname) {
			return (
				<Navigate
					to={redirectPath}
					replace
				/>
			);
		}
		return (
			<Navigate
				to={homePath}
				replace
			/>
		);
	}

	/**
	 * @zh 等待获取用户信息
	 * @en  Waiting for user information to be obtained
	 */
	if (!isAuthorized) {
		return null;
	}
	/**
	 * @zh 等待获取路由信息
	 * @en Waiting for route information to be obtained
	 */
	if (!isAccessChecked) {
		return null;
	}

	/**
	 * @zh 隐藏加载动画
	 * @en Hide loading animation
	 */
	hideLoading();

	/**
	 * @zh 如果是根路由则跳转到首页（获取完用户信息之后跳转到默认首页，防止请求两次用户信息接口）
	 * @en If it is the root route, jump to the home page (jump to the default home page after obtaining user information to prevent requesting twice for user information interface)
	 * @zh pathname 返回的是相对 import.meta.env.BASE_URL 的路径，所以这里是相对于 BASE_URL 的根路由 "/"
	 * @en pathname returns the path relative to import.meta.env.BASE_URL, so here is the root route "/" relative to BASE_URL
	 */
	if (pathname === "/") {
		return (
			<Navigate
				to={homePath}
				replace
			/>
		);
	}

	/* --------------- End ------------------ */

	/**
	 * @zh 路由权限校验逻辑
	 * @en Route permission verification logic
	 */
	const routeAuthority = currentRoute?.handle?.authority;
	const ignoreAccess = currentRoute?.handle?.ignoreAccess;

	/**
	 * @zh 忽略权限校验
	 * @en Ignore permission verification
	 */
	if (ignoreAccess === true) {
		return children;
	}

	/**
	 * @zh 菜单可见但访问被重定向到403
	 * @en Menu is visible but access is redirected to 403
	 */
	if (currentRoute?.handle?.menuVisibleWithForbidden === true) {
		return (
			<Navigate
				to={exception403Path}
				replace
			/>
		);
	}

	/**
	 * @zh 角色权限校验
	 * @en Role permission verification
	 */
	const hasRoutePermission = userRoles.some(role => routeAuthority?.includes(role));
	/**
	 * @zh 权限校验逻辑：
	 * 1. 如果路由上没有携带 authority，视为无权限路由，等同于 ignoreAccess 为 true
	 * 2. 未通过权限校验的路由，取消当前路由导航，并转到 403 页面
	 *
	 * @en Role permission verification logic:
	 * 1. If there is no authority on the route, it is considered as a permissionless route, equivalent to ignoreAccess being true
	 * 2. For routes that do not pass permission verification, cancel the current route navigation and jump to the 403 page
	 */
	if (routeAuthority && routeAuthority.length && !hasRoutePermission) {
		return (
			<Navigate
				to={exception403Path}
				replace
			/>
		);
	}

	return children;
}
/**
 * 验证路由跳转是否正确的步骤：
 * 1. 未登录情况下，输入 login 路由
 * 2. 未登录情况下，输入非 login 路由
 * 3. 已登录情况下，使用系统的退出登录，然后再次登录
 * 4. 任选一个非 home 页面，使用开发者工具清除 localStorage，刷新页面之后进行登录
 * 5. 已登录情况下，输入 login 路由
 * 6. 已登录情况下，输入非 login 路由
 * 7. 已登录情况下，输入 http://localhost:3333 跳转到 /home 路由，用户接口发送一次
 * 8. 已登录情况下，输入 http://localhost:3333/ 跳转到 /home 路由，用户接口发送一次
 * 9. 已登录情况下，输入 http://localhost:3333/home 跳转到 /home 路由，用户接口发送一次
 */
