import { request } from "@/utils/request/index";

const PREFIX = `/${import.meta.env.VITE_USER_CENTER_API_BASE_URL}`;

/** 分页查询用户 /users/listByPage POST */
export function listUsersByPage(data: UserCenterService.UserPageQuery) {
	return request
		.post(`${PREFIX}/users/listByPage`, { json: data })
		.json<ApiListResponse<UserCenterService.UserItem>>();
}

/** 根据 id 获取用户 /users/detail GET */
export function getUserByIdUsingGET(params: { id: number }) {
	return request
		.get(`${PREFIX}/users/detail`, { searchParams: params })
		.json<ApiResponse<UserCenterService.UserItem>>();
}

/** 新增用户 /users/create POST */
export function saveUserUsingPOST(data: UserCenterService.UserSaveRequest) {
	return request
		.post(`${PREFIX}/users/create`, { json: data })
		.json<ApiResponse<UserCenterService.UserItem>>();
}

/** 更新用户 /users/update POST */
export function updateUserUsingPOST(data: UserCenterService.UserUpdateRequest) {
	return request
		.post(`${PREFIX}/users/update`, { json: data })
		.json<ApiResponse<UserCenterService.UserItem>>();
}

/** 删除用户 /users/delete POST */
export function removeUserUsingPOST(data: { id: number }) {
	return request
		.post(`${PREFIX}/users/delete`, { json: data })
		.json<ApiResponse<unknown>>();
}

/** 重置密码 /users/resetPassword POST */
export function resetPasswordByIdUsingPOST(data: UserCenterService.ResetPasswordRequest) {
	return request
		.post(`${PREFIX}/users/resetPassword`, { json: data })
		.json<ApiResponse<unknown>>();
}

/** 修改用户状态 /users/changeStatus POST */
export function changeStatusByIdUsingPOST(data: UserCenterService.ChangeStatusRequest) {
	return request
		.post(`${PREFIX}/users/changeStatus`, { json: data })
		.json<ApiResponse<unknown>>();
}

/** 解锁用户 /users/unlock POST */
export function unlockByIdUsingPOST(data: { id: number }) {
	return request
		.post(`${PREFIX}/users/unlock`, { json: data })
		.json<ApiResponse<unknown>>();
}

/** 设置用户角色(全量覆盖) /users/setRoles POST */
export function setRolesByUserIdUsingPOST(data: UserCenterService.SetRolesRequest) {
	return request
		.post(`${PREFIX}/users/setRoles`, { json: data })
		.json<ApiResponse<unknown>>();
}

/** 查询用户角色 /users/roles GET */
export function listRolesByUserIdUsingGET(params: { userId: number }) {
	return request
		.get(`${PREFIX}/users/roles`, { searchParams: params as Record<string, string | number> })
		.json<ApiResponse<UserCenterService.RoleItem[]>>();
}

/** 获取当前登录用户信息 /users/me GET */
export function getMeUsingGET() {
	return request
		.get(`${PREFIX}/users/me`)
		.json<ApiResponse<UserCenterService.UserItem>>();
}

/** 更新当前登录用户信息 /users/updateMe POST */
export function updateMeUsingPOST(data: UserCenterService.UpdateMeRequest) {
	return request
		.post(`${PREFIX}/users/updateMe`, { json: data })
		.json<ApiResponse<UserCenterService.UserItem>>();
}

/** 修改密码 /users/changePassword POST */
export function changePasswordUsingPOST(data: UserCenterService.ChangePasswordRequest) {
	return request
		.post(`${PREFIX}/users/changePassword`, { json: data })
		.json<ApiResponse<unknown>>();
}
