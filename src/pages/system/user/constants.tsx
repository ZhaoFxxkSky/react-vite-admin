import type { ProColumns } from "@ant-design/pro-components";
import type { TFunction } from "i18next";

import { Avatar, Tag } from "antd";

const STATUS_COLOR: Record<NonNullable<UserCenterService.UserStatus>, string> = {
	active: "success",
	inactive: "default",
	banned: "error",
	locked: "warning",
};

const GENDER_COLOR: Record<NonNullable<UserCenterService.Gender>, string> = {
	male: "blue",
	female: "magenta",
	unknown: "default",
};

export function getStatusOptions(t: TFunction) {
	return [
		{ label: t("system.user.status_active"), value: "active" },
		{ label: t("system.user.status_inactive"), value: "inactive" },
		{ label: t("system.user.status_banned"), value: "banned" },
		{ label: t("system.user.status_locked"), value: "locked" },
	];
}

export function getGenderOptions(t: TFunction) {
	return [
		{ label: t("system.user.gender_male"), value: "male" },
		{ label: t("system.user.gender_female"), value: "female" },
		{ label: t("system.user.gender_unknown"), value: "unknown" },
	];
}

export function getColumns(t: TFunction): ProColumns<UserCenterService.UserItem>[] {
	return [
		{
			dataIndex: "index",
			title: t("common.index"),
			valueType: "indexBorder",
			width: 60,
			search: false,
		},
		{
			title: t("system.user.avatar"),
			dataIndex: "avatar",
			width: 80,
			search: false,
			render: (_, record) => (
				<Avatar src={record.avatar || undefined}>
					{(record.realName || record.nickName || record.username || "?").slice(0, 1).toUpperCase()}
				</Avatar>
			),
		},
		{
			title: t("system.user.username"),
			dataIndex: "username",
			width: 140,
			ellipsis: true,
			fieldProps: { placeholder: t("common.keywordSearch") },
		},
		{
			title: t("system.user.realName"),
			dataIndex: "realName",
			width: 120,
			ellipsis: true,
			search: false,
		},
		{
			title: t("system.user.nickName"),
			dataIndex: "nickName",
			width: 120,
			ellipsis: true,
			search: false,
		},
		{
			title: t("system.user.email"),
			dataIndex: "email",
			width: 200,
			ellipsis: true,
			search: false,
		},
		{
			title: t("system.user.phone"),
			dataIndex: "phone",
			width: 140,
			ellipsis: true,
			search: false,
		},
		{
			title: t("system.user.gender"),
			dataIndex: "gender",
			width: 90,
			search: false,
			render: (_, record) => {
				if (!record.gender) {
					return "-";
				}
				return (
					<Tag color={GENDER_COLOR[record.gender]} bordered={false}>
						{t(`system.user.gender_${record.gender}`)}
					</Tag>
				);
			},
		},
		{
			title: t("common.status"),
			dataIndex: "status",
			width: 100,
			search: false,
			render: (_, record) => {
				if (!record.status) {
					return "-";
				}
				return (
					<Tag color={STATUS_COLOR[record.status]} bordered={false}>
						{t(`system.user.status_${record.status}`)}
					</Tag>
				);
			},
		},
		{
			title: t("common.createTime"),
			dataIndex: "createdAt",
			valueType: "dateTime",
			width: 180,
			search: false,
		},
	];
}
