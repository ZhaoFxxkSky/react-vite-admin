import { request } from "@/utils/request/index";

const PREFIX = `/${import.meta.env.VITE_USER_CENTER_API_BASE_URL}`;

/** 列出权限树 /permissions/listTree GET */
export function listPermissionsTreeUsingGET() {
	return request
		.get(`${PREFIX}/permissions/listTree`)
		.json<ApiResponse<UserCenterService.PermissionItem[]>>();
}

/** 根据 id 获取权限 /permissions/detail GET */
export function getPermissionByIdUsingGET(params: { id: number }) {
	return request
		.get(`${PREFIX}/permissions/detail`, { searchParams: params })
		.json<ApiResponse<UserCenterService.PermissionItem>>();
}

/** 创建权限 /permissions/create POST */
export function savePermissionUsingPOST(data: UserCenterService.PermissionSaveRequest) {
	return request
		.post(`${PREFIX}/permissions/create`, { json: data })
		.json<ApiResponse<UserCenterService.PermissionItem>>();
}

/** 更新权限 /permissions/update POST */
export function updatePermissionUsingPOST(data: UserCenterService.PermissionUpdateRequest) {
	return request
		.post(`${PREFIX}/permissions/update`, { json: data })
		.json<ApiResponse<UserCenterService.PermissionItem>>();
}

/** 删除权限 /permissions/delete POST */
export function removePermissionUsingPOST(data: { id: number }) {
	return request
		.post(`${PREFIX}/permissions/delete`, { json: data })
		.json<ApiResponse<unknown>>();
}

/** 获取当前用户可见菜单树 /permissions/me/menu GET */
export function listMyMenuUsingGET() {
	return request
		.get(`${PREFIX}/permissions/me/menu`)
		.json<ApiResponse<UserCenterService.PermissionItem[]>>();
}

/** 获取当前用户全部权限码 /permissions/me/codes GET */
export function listMyCodesUsingGET() {
	return request
		.get(`${PREFIX}/permissions/me/codes`)
		.json<ApiResponse<string[]>>();
}
