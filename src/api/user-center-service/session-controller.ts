import { request } from "@/utils/request/index";

const PREFIX = `/${import.meta.env.VITE_USER_CENTER_API_BASE_URL}`;

/** 分页查询在线会话 /sessions/online/listByPage GET */
export function listOnlineSessionsByPageUsingGET(data: UserCenterService.SessionPageQuery) {
	return request
		.post(`${PREFIX}/sessions/online/listByPage`, { json: data })
		.json<ApiListResponse<UserCenterService.SessionItem>>();
}

/** 查询指定在线用户详细会话 /sessions/online/detail GET */
export function getOnlineUserDetailUsingGET(params: { userId: number }) {
	return request
		.get(`${PREFIX}/sessions/online/detail`, { searchParams: params })
		.json<ApiResponse<UserCenterService.SessionItem[]>>();
}

/** 获取当前登录用户的会话 /sessions/me GET */
export function getMySessionUsingGET() {
	return request
		.get(`${PREFIX}/sessions/me`)
		.json<ApiResponse<UserCenterService.SessionItem>>();
}

/** 强制下线 /sessions/kick POST */
export function kickSessionUsingPOST(data: UserCenterService.KickSessionRequest) {
	return request
		.post(`${PREFIX}/sessions/kick`, { json: data })
		.json<ApiResponse<unknown>>();
}

/** 注销当前用户所有会话 /sessions/logout-all POST */
export function logoutAllSessionsUsingPOST() {
	return request
		.post(`${PREFIX}/sessions/logout-all`)
		.json<ApiResponse<unknown>>();
}
