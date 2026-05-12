import { request } from "@/utils/request/index";

const PREFIX = `/${import.meta.env.VITE_USER_CENTER_API_BASE_URL}`;

/** 获取组织机构树 /organizations/listTree GET */
export function listOrganizationTreeUsingGET() {
	return request
		.get(`${PREFIX}/organizations/listTree`)
		.json<ApiResponse<UserCenterService.OrganizationItem[]>>();
}

/** 根据 id 获取组织机构 /organizations/detail GET */
export function getOrganizationByIdUsingGET(params: { id: number }) {
	return request
		.get(`${PREFIX}/organizations/detail`, { searchParams: params })
		.json<ApiResponse<UserCenterService.OrganizationItem>>();
}

/** 创建组织机构 /organizations/create POST */
export function saveOrganizationUsingPOST(data: UserCenterService.OrganizationSaveRequest) {
	return request
		.post(`${PREFIX}/organizations/create`, { json: data })
		.json<ApiResponse<UserCenterService.OrganizationItem>>();
}

/** 更新组织机构 /organizations/update POST */
export function updateOrganizationUsingPOST(data: UserCenterService.OrganizationUpdateRequest) {
	return request
		.post(`${PREFIX}/organizations/update`, { json: data })
		.json<ApiResponse<UserCenterService.OrganizationItem>>();
}

/** 删除组织机构 /organizations/delete POST */
export function removeOrganizationUsingPOST(data: { id: number }) {
	return request
		.post(`${PREFIX}/organizations/delete`, { json: data })
		.json<ApiResponse<unknown>>();
}

/** 查询组织成员 /organizations/members GET */
export function listOrganizationMembersUsingGET(params: { orgId: number }) {
	return request
		.get(`${PREFIX}/organizations/members`, { searchParams: params })
		.json<ApiResponse<UserCenterService.UserItem[]>>();
}
