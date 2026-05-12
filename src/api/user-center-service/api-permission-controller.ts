import { request } from "@/utils/request/index";

const PREFIX = `/${import.meta.env.VITE_USER_CENTER_API_BASE_URL}`;

/** 预览扫描差异 /api-permissions/scan/preview GET */
export function previewApiPermissionScanUsingGET() {
	return request
		.get(`${PREFIX}/api-permissions/scan/preview`)
		.json<ApiResponse<{ toAdd: UserCenterService.ApiPermissionItem[], toRemove: number[] }>>();
}

/** 触发扫描同步 /api-permissions/scan POST */
export function scanApiPermissionsUsingPOST() {
	return request
		.post(`${PREFIX}/api-permissions/scan`)
		.json<ApiResponse<unknown>>();
}

/** 获取 API 权限树 /api-permissions/tree GET */
export function listApiPermissionTreeUsingGET() {
	return request
		.get(`${PREFIX}/api-permissions/tree`)
		.json<ApiResponse<UserCenterService.ApiPermissionModule[]>>();
}

/** 切换 API 权限状态 /api-permissions/toggle POST */
export function toggleApiPermissionUsingPOST(data: UserCenterService.ApiPermissionToggleRequest) {
	return request
		.post(`${PREFIX}/api-permissions/toggle`, { json: data })
		.json<ApiResponse<unknown>>();
}

/** 批量切换 API 权限状态 /api-permissions/batch-toggle POST */
export function batchToggleApiPermissionsUsingPOST(data: UserCenterService.ApiPermissionBatchToggleRequest) {
	return request
		.post(`${PREFIX}/api-permissions/batch-toggle`, { json: data })
		.json<ApiResponse<unknown>>();
}

/** 清理已禁用的 API 权限 /api-permissions/clean-disabled POST */
export function cleanDisabledApiPermissionsUsingPOST() {
	return request
		.post(`${PREFIX}/api-permissions/clean-disabled`)
		.json<ApiResponse<unknown>>();
}
