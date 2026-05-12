import type { NotificationItem } from "@/layout/widgets/notification/types";
import { request } from "@/utils/request";

export function fetchNotifications() {
	return request
		.get("notifications")
		.json<ApiResponse<NotificationItem[]>>();
}
