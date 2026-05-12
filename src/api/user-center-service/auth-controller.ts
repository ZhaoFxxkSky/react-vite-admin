import { request } from "@/utils/request/index";

const PREFIX = `/${import.meta.env.VITE_USER_CENTER_API_BASE_URL}`;

/** 用户注册 /auth/register POST */
export function userRegisterUsingPOST(data: UserCenterService.UserRegisterRequest) {
	return request
		.post(`${PREFIX}/auth/register`, { json: data })
		.json<ApiResponse<UserCenterService.UserItem>>();
}

/** 用户登录(账号密码) /auth/login POST */
export function userLoginUsingPOST(data: UserCenterService.UserLoginRequest) {
	return request
		.post(`${PREFIX}/auth/login`, { json: data })
		.json<ApiResponse<UserCenterService.AuthTokenResult>>();
}

/** 邮箱登录 /auth/loginByEmail POST */
export function userLoginByEmailUsingPOST(data: UserCenterService.UserLoginByEmailRequest) {
	return request
		.post(`${PREFIX}/auth/loginByEmail`, { json: data })
		.json<ApiResponse<UserCenterService.AuthTokenResult>>();
}

/** 手机号登录 /auth/loginByPhone POST */
export function userLoginByPhoneUsingPOST(data: UserCenterService.UserLoginByPhoneRequest) {
	return request
		.post(`${PREFIX}/auth/loginByPhone`, { json: data })
		.json<ApiResponse<UserCenterService.AuthTokenResult>>();
}

/** 刷新 token /auth/refresh POST */
export function refreshTokenUsingPOST(data: UserCenterService.RefreshTokenRequest) {
	return request
		.post(`${PREFIX}/auth/refresh`, { json: data })
		.json<ApiResponse<UserCenterService.AuthTokenResult>>();
}

/** 根据 token 获取用户信息 /auth/getUserInfoByToken GET (token 通过 Authorization 头部携带) */
export function getUserInfoByTokenUsingGET() {
	return request
		.get(`${PREFIX}/auth/getUserInfoByToken`)
		.json<ApiResponse<UserCenterService.UserItem & {
			permissions?: string[]
			organization?: { id: number, name: string }
		}>>();
}

/** 用户注销 /auth/logout POST */
export function userLogoutUsingPOST(data: UserCenterService.LogoutRequest) {
	return request
		.post(`${PREFIX}/auth/logout`, { json: data })
		.json<ApiResponse<unknown>>();
}
