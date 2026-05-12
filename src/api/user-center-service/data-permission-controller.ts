import { request } from "@/utils/request/index";

const PREFIX = `/${import.meta.env.VITE_USER_CENTER_API_BASE_URL}`;

/** 获取数据权限元数据 /data-permissions/metadata GET */
export function getDataPermissionMetadataUsingGET() {
	return request
		.get(`${PREFIX}/data-permissions/metadata`)
		.json<ApiResponse<UserCenterService.DataPermissionMetadata>>();
}

/** 获取角色的数据权限配置 /data-permissions/roleScopes GET */
export function getRoleDataScopesUsingGET(params: { roleId: number }) {
	return request
		.get(`${PREFIX}/data-permissions/roleScopes`, { searchParams: params })
		.json<ApiResponse<UserCenterService.RoleDataPermissionConfig>>();
}

/** 保存角色数据权限 /data-permissions/saveRoleScopes POST */
export function saveRoleDataScopesUsingPOST(data: UserCenterService.RoleDataPermissionConfig) {
	return request
		.post(`${PREFIX}/data-permissions/saveRoleScopes`, { json: data })
		.json<ApiResponse<unknown>>();
}
