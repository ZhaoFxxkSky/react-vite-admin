import { request } from "@/utils/request/index";

const PREFIX = `/${import.meta.env.VITE_USER_CENTER_API_BASE_URL}`;

/** 文件上传 /files/upload POST */
export function uploadFileUsingPOST(file: File) {
	const formData = new FormData();
	formData.append("file", file);
	return request
		.post(`${PREFIX}/files/upload`, { body: formData })
		.json<ApiResponse<UserCenterService.FileItem>>();
}

/** 分页查询文件 /files/listByPage POST */
export function listFilesByPageUsingPOST(data: UserCenterService.FilePageQuery) {
	return request
		.post(`${PREFIX}/files/listByPage`, { json: data })
		.json<ApiListResponse<UserCenterService.FileItem>>();
}

/** 根据 id 获取文件 /files/detail GET */
export function getFileByIdUsingGET(params: { id: number }) {
	return request
		.get(`${PREFIX}/files/detail`, { searchParams: params })
		.json<ApiResponse<UserCenterService.FileItem>>();
}

/** 删除文件 /files/delete POST */
export function removeFileUsingPOST(data: { id: number }) {
	return request
		.post(`${PREFIX}/files/delete`, { json: data })
		.json<ApiResponse<unknown>>();
}

/** 下载文件 /files/download GET */
export function downloadFileUsingGET(params: { id: number }) {
	return request
		.get(`${PREFIX}/files/download`, { searchParams: params })
		.blob();
}
