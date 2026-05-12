import { request } from "@/utils/request/index";

const PREFIX = `/${import.meta.env.VITE_USER_CENTER_API_BASE_URL}`;

/** 列出角色 /roles/list GET */
export function listRolesUsingGET(params?: UserCenterService.RoleListQuery) {
	return request
		.get(`${PREFIX}/roles/list`, { searchParams: params as Record<string, string> | undefined })
		.json<ApiResponse<UserCenterService.RoleItem[]>>();
}

/** 分页查询角色 /roles/listByPage POST */
export function listRolesByPageUsingPOST(data: UserCenterService.RolePageQuery) {
	return request
		.post(`${PREFIX}/roles/listByPage`, { json: data })
		.json<ApiListResponse<UserCenterService.RoleItem>>();
}

/** 根据 id 获取角色 /roles/detail GET */
export function getRoleByIdUsingGET(params: { id: number }) {
	return request
		.get(`${PREFIX}/roles/detail`, { searchParams: params })
		.json<ApiResponse<UserCenterService.RoleItem & { permissionIds?: number[] }>>();
}

/** 创建角色 /roles/create POST */
export function saveRoleUsingPOST(data: UserCenterService.RoleSaveRequest) {
	return request
		.post(`${PREFIX}/roles/create`, { json: data })
		.json<ApiResponse<UserCenterService.RoleItem>>();
}

/** 更新角色 /roles/update POST */
export function updateRoleUsingPOST(data: UserCenterService.RoleUpdateRequest) {
	return request
		.post(`${PREFIX}/roles/update`, { json: data })
		.json<ApiResponse<UserCenterService.RoleItem>>();
}

/** 删除角色 /roles/delete POST */
export function removeRoleUsingPOST(data: { id: number }) {
	return request
		.post(`${PREFIX}/roles/delete`, { json: data })
		.json<ApiResponse<unknown>>();
}

/** 列出某角色绑定的权限 /roles/permissions GET */
export function listPermissionsByRoleIdUsingGET(params: { roleId: number }) {
	return request
		.get(`${PREFIX}/roles/permissions`, { searchParams: params })
		.json<ApiResponse<UserCenterService.PermissionItem[]>>();
}

/** 全量覆盖角色权限 /roles/setPermissions POST */
export function setPermissionsByRoleIdUsingPOST(data: UserCenterService.SetPermissionsRequest) {
	return request
		.post(`${PREFIX}/roles/setPermissions`, { json: data })
		.json<ApiResponse<unknown>>();
}

/** 查询角色下用户 /roles/users GET */
export function listUsersByRoleIdUsingGET(params: { roleId: number }) {
	return request
		.get(`${PREFIX}/roles/users`, { searchParams: params })
		.json<ApiListResponse<UserCenterService.UserItem>>();
}

/** 批量给用户加角色 /roles/assignUsers POST */
export function assignToUsersUsingPOST(data: UserCenterService.RoleAssignUsersRequest) {
	return request
		.post(`${PREFIX}/roles/assignUsers`, { json: data })
		.json<ApiResponse<unknown>>();
}

/** 批量从用户撤销角色 /roles/revokeUsers POST */
export function revokeFromUsersUsingPOST(data: UserCenterService.RoleAssignUsersRequest) {
	return request
		.post(`${PREFIX}/roles/revokeUsers`, { json: data })
		.json<ApiResponse<unknown>>();
}

/** 获取角色的 API 权限 /roles/api-permissions GET */
export function listApiPermissionsByRoleIdUsingGET(params: { roleId: number }) {
	return request
		.get(`${PREFIX}/roles/api-permissions`, { searchParams: params })
		.json<ApiResponse<UserCenterService.ApiPermissionItem[]>>();
}

/** 设置角色的 API 权限 /roles/setApiPermissions POST */
export function setApiPermissionsByRoleIdUsingPOST(data: UserCenterService.SetApiPermissionsRequest) {
	return request
		.post(`${PREFIX}/roles/setApiPermissions`, { json: data })
		.json<ApiResponse<unknown>>();
}
