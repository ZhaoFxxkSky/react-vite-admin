import type { ProColumns } from "@ant-design/pro-components/es";
import type { TFunction } from "i18next";
import { Tag } from "antd/es";
import dayjs from "dayjs";

export function getColumns(t: TFunction): ProColumns<UserCenterService.SessionItem>[] {
	return [
		{
			title: t("system.sessions.userId"),
			dataIndex: "userId",
			width: 80,
			search: false,
			render: (_, record) => {
				return (
					<div>
						<div>{record.nickName}</div>
						<div className="text-gray-500">{_}</div>
					</div>
				);
			},
		},
		{
			title: t("system.sessions.username"),
			dataIndex: "username",
			width: 120,
			search: false,
		},
		{
			title: t("system.sessions.ip"),
			dataIndex: "ip",
			width: 140,
			search: false,
		},
		{
			title: t("system.sessions.device"),
			dataIndex: "deviceType",
			width: 120,
			search: false,
		},
		{
			title: t("system.sessions.os"),
			dataIndex: "os",
			width: 120,
			search: false,
		},
		{
			title: t("system.sessions.browser"),
			dataIndex: "browser",
			width: 120,
			search: false,
		},
		{
			title: t("system.sessions.status"),
			dataIndex: "sessionStatus",
			width: 100,
			search: false,
			render: val => val === "idle" ? <Tag color="orange">{t("system.sessions.statusIdle")}</Tag> : <Tag color="green">{t("system.sessions.statusActive")}</Tag>,
		},
		{
			title: t("system.sessions.lastActiveAt"),
			dataIndex: "lastActiveAt",
			valueType: "dateTime",
			width: 180,
			search: false,
		},
		{
			title: t("system.sessions.onlineTime"),
			width: 180,
			search: false,
			render: (_, record) => {
				const onlineTime = dayjs(record.lastActiveAt).diff(dayjs(record.loginAt), "second");
				const hours = Math.floor(onlineTime / 3600);
				const minutes = Math.floor((onlineTime % 3600) / 60);
				if (hours > 0 && minutes > 0) {
					return `${hours}小时${minutes}分钟`;
				}
				else if (hours > 0) {
					return `${hours}小时`;
				}
				else {
					return `${minutes}分钟`;
				}
			},
		},

	];
}
