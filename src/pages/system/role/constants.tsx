import type { ProColumns } from "@ant-design/pro-components";
import type { TFunction } from "i18next";

import { Tag } from "antd";

const STATUS_COLOR: Record<NonNullable<UserCenterService.CommonStatus>, string> = {
	active: "success",
	inactive: "default",
};

const TYPE_COLOR: Record<NonNullable<UserCenterService.RoleType>, string> = {
	system: "blue",
	custom: "default",
};

export function getStatusOptions(t: TFunction) {
	return [
		{ label: t("system.role.status_active"), value: "active" },
		{ label: t("system.role.status_inactive"), value: "inactive" },
	];
}

export function getTypeOptions(t: TFunction) {
	return [
		{ label: t("system.role.type_system"), value: "system" },
		{ label: t("system.role.type_custom"), value: "custom" },
	];
}

export function getColumns(t: TFunction): ProColumns<UserCenterService.RoleItem>[] {
	return [
		{
			dataIndex: "index",
			title: t("common.index"),
			valueType: "indexBorder",
			width: 60,
			search: false,
		},
		{
			title: t("system.role.name"),
			dataIndex: "name",
			width: 160,
			ellipsis: true,
			fieldProps: { placeholder: t("common.keywordSearch") },
			search: { transform: value => ({ keyword: value }) },
		},
		{
			title: t("system.role.id"),
			dataIndex: "code",
			width: 160,
			ellipsis: true,
			search: false,
		},
		{
			title: t("system.role.type"),
			dataIndex: "type",
			width: 100,
			valueType: "select",
			valueEnum: {
				system: { text: t("system.role.type_system") },
				custom: { text: t("system.role.type_custom") },
			},
			render: (_, record) => {
				if (!record.type) {
					return "-";
				}
				return <Tag color={TYPE_COLOR[record.type]} bordered={false}>{t(`system.role.type_${record.type}`)}</Tag>;
			},
		},
		{
			title: t("common.status"),
			dataIndex: "status",
			width: 100,
			valueType: "select",
			valueEnum: {
				active: { text: t("system.role.status_active") },
				inactive: { text: t("system.role.status_inactive") },
			},
			render: (_, record) => {
				if (!record.status) {
					return "-";
				}
				return <Tag color={STATUS_COLOR[record.status]} bordered={false}>{t(`system.role.status_${record.status}`)}</Tag>;
			},
		},
		{
			title: t("system.role.description"),
			dataIndex: "description",
			ellipsis: true,
			search: false,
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
