import type { ProColumns } from "@ant-design/pro-components";
import type { TFunction } from "i18next";

import { Tag } from "antd";

const TYPE_COLOR: Record<NonNullable<UserCenterService.OrganizationType>, string> = {
	company: "blue",
	department: "cyan",
	team: "default",
	group: "purple",
};

const STATUS_COLOR: Record<NonNullable<UserCenterService.CommonStatus>, string> = {
	active: "success",
	inactive: "default",
};

export function getTypeOptions(t: TFunction) {
	return [
		{ label: t("system.organization.type_company"), value: "company" },
		{ label: t("system.organization.type_department"), value: "department" },
		{ label: t("system.organization.type_team"), value: "team" },
		{ label: t("system.organization.type_group"), value: "group" },
	];
}

export function getColumns(t: TFunction): ProColumns<UserCenterService.OrganizationItem>[] {
	return [
		// {
		// 	dataIndex: "index",
		// 	title: t("common.index"),
		// 	valueType: "indexBorder",
		// 	width: 60,
		// 	search: false,
		// },
		{
			title: t("system.organization.name"),
			dataIndex: "name",
			width: 200,
			ellipsis: true,
			fieldProps: { placeholder: t("common.keywordSearch") },
		},
		{
			title: t("system.organization.code"),
			dataIndex: "code",
			width: 160,
			ellipsis: true,
			search: false,
		},
		{
			title: t("system.organization.type"),
			dataIndex: "type",
			width: 120,
			valueType: "select",
			valueEnum: {
				company: { text: t("system.organization.type_company") },
				department: { text: t("system.organization.type_department") },
				team: { text: t("system.organization.type_team") },
				group: { text: t("system.organization.type_group") },
			},
			render: (_, record) => {
				if (!record.type)
					return "-";
				return <Tag color={TYPE_COLOR[record.type]} bordered={false}>{t(`system.organization.type_${record.type}`)}</Tag>;
			},
		},
		{
			title: t("system.organization.leader"),
			dataIndex: "leaderName",
			width: 120,
			ellipsis: true,
			search: false,
		},
		{
			title: t("system.organization.sortOrder"),
			dataIndex: "sortOrder",
			width: 100,
			search: false,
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
				if (!record.status)
					return "-";
				return <Tag color={STATUS_COLOR[record.status]} bordered={false}>{record.status === "active" ? t("system.role.status_active") : t("system.role.status_inactive")}</Tag>;
			},
		},
		{
			title: t("system.dept.members"),
			dataIndex: "memberCount",
			width: 100,
			search: false,
			render: val => val ?? 0,
		},
		{
			title: t("common.createTime"),
			dataIndex: "createTime",
			valueType: "dateTime",
			width: 180,
			search: false,
		},
	];
}
