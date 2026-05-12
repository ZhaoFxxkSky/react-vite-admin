import { request } from "@/utils/request/index";

const PREFIX = `/${import.meta.env.VITE_USER_CENTER_API_BASE_URL}`;

/** 保存审计事件 /audit/save POST */
export function saveAuditEventUsingPOST(data: UserCenterService.SaveAuditEventRequest) {
	return request
		.post(`${PREFIX}/audit/save`, { json: data })
		.json<ApiResponse<unknown>>();
}
