import type { ProColumns } from "@ant-design/pro-components";
import type { TFunction } from "i18next";

import {
	ApiOutlined,
	AppstoreOutlined,
	FileOutlined,
	FolderOpenOutlined,
	KeyOutlined,
	LinkOutlined,
} from "@ant-design/icons";
import { Badge, Tag } from "antd";

import { MenuIcon } from "@/components/icon-picker/menu-icon";

/* --------------------------- Type --------------------------- */

export function getTypeOptions(t: TFunction) {
	return [
		{ label: t("system.permission.type_catalog"), value: "catalog" as const, icon: <FolderOpenOutlined /> },
		{ label: t("system.permission.type_menu"), value: "menu" as const, icon: <FileOutlined /> },
		{ label: t("system.permission.type_embedded"), value: "embedded" as const, icon: <AppstoreOutlined /> },
		{ label: t("system.permission.type_link"), value: "link" as const, icon: <LinkOutlined /> },
		{ label: t("system.permission.type_button"), value: "button" as const, icon: <KeyOutlined /> },
	];
}

const TYPE_COLOR_MAP: Record<NonNullable<UserCenterService.PermissionType>, string> = {
	catalog: "blue",
	menu: "green",
	embedded: "purple",
	link: "orange",
	button: "magenta",
};

export function getTypeColor(type?: UserCenterService.PermissionType) {
	return type ? (TYPE_COLOR_MAP[type] ?? "default") : "default";
}

const TYPE_ICON_MAP: Record<NonNullable<UserCenterService.PermissionType>, React.ReactNode> = {
	catalog: <FolderOpenOutlined />,
	menu: <FileOutlined />,
	embedded: <AppstoreOutlined />,
	link: <LinkOutlined />,
	button: <KeyOutlined />,
};

export function getTypeIcon(type?: UserCenterService.PermissionType) {
	return type ? TYPE_ICON_MAP[type] : <ApiOutlined />;
}

export function getTypeLabel(t: TFunction, type?: UserCenterService.PermissionType) {
	return getTypeOptions(t).find(o => o.value === type)?.label ?? "—";
}

export function getStatusOptions(t: TFunction) {
	return [
		{ label: t("system.permission.status_active"), value: "active" },
		{ label: t("system.permission.status_inactive"), value: "inactive" },
	];
}

/* --------------------------- Badge --------------------------- */

type BadgeVariant = "default" | "destructive" | "primary" | "success" | "warning";

const BADGE_VARIANT_COLOR_MAP: Record<BadgeVariant, string> = {
	default: "default",
	destructive: "red",
	primary: "blue",
	success: "green",
	warning: "orange",
};

const BADGE_VARIANT_DOT_COLOR_MAP: Record<BadgeVariant, string> = {
	default: "#d9d9d9",
	destructive: "#ff4d4f",
	primary: "#1677ff",
	success: "#52c41a",
	warning: "#faad14",
};

export function getBadgeTagColor(variant?: BadgeVariant) {
	return variant ? (BADGE_VARIANT_COLOR_MAP[variant] ?? "default") : "default";
}

export function getBadgeDotColor(variant?: BadgeVariant) {
	return variant ? (BADGE_VARIANT_DOT_COLOR_MAP[variant] ?? "#d9d9d9") : "#d9d9d9";
}

export function getBadgeVariantOptions(t: TFunction) {
	return [
		{ label: t("system.permission.badgeVariantDefault"), value: "default" as const },
		{ label: t("system.permission.badgeVariantPrimary"), value: "primary" as const },
		{ label: t("system.permission.badgeVariantSuccess"), value: "success" as const },
		{ label: t("system.permission.badgeVariantWarning"), value: "warning" as const },
		{ label: t("system.permission.badgeVariantDestructive"), value: "destructive" as const },
	];
}

export function getBadgeTypeOptions(t: TFunction) {
	return [
		{ label: t("system.permission.badgeTypeNormal"), value: "normal" as const },
		{ label: t("system.permission.badgeTypeDot"), value: "dot" as const },
	];
}

/* --------------------------- Badge Renderer --------------------------- */

export function renderBadge(meta?: Record<string, any>) {
	if (!meta) {
		return null;
	}
	const { badge, badgeType, badgeVariants } = meta;
	if (badgeType === "dot") {
		return <Badge color={getBadgeDotColor(badgeVariants)} />;
	}
	if (badge) {
		return (
			<Tag bordered={false} color={getBadgeTagColor(badgeVariants)} className="ml-1!">
				{badge}
			</Tag>
		);
	}
	return null;
}

/* --------------------------- Columns --------------------------- */

export function getColumns(t: TFunction): ProColumns<UserCenterService.PermissionItem>[] {
	return [
		{
			title: t("system.permission.title"),
			dataIndex: "name",
			width: 320,
			search: false,
			render: (_, record) => {
				const icon = record.meta?.icon;
				const title = record.meta?.title || record.name;
				return (
					<span className="inline-flex items-center gap-2 min-w-0">
						<span
							className="inline-flex items-center justify-center w-6 h-6 rounded text-gray-500 dark:text-gray-300 shrink-0"
							style={{ background: "var(--ant-color-fill-quaternary)" }}
						>
							{icon
								? <MenuIcon name={icon} size={16} />
								: getTypeIcon(record.type)}
						</span>
						<span className="truncate">{t(title) || title || record.name}</span>
						{renderBadge(record.meta)}
					</span>
				);
			},
		},
		{
			title: t("system.permission.code"),
			dataIndex: "code",
			width: 220,
			ellipsis: true,
			fieldProps: { placeholder: t("common.keywordSearch") },
			search: { transform: value => ({ keyword: value }) },
		},
		{
			title: t("system.permission.type"),
			dataIndex: "type",
			width: 110,
			align: "center",
			valueType: "select",
			valueEnum: {
				catalog: { text: t("system.permission.type_catalog") },
				menu: { text: t("system.permission.type_menu") },
				embedded: { text: t("system.permission.type_embedded") },
				link: { text: t("system.permission.type_link") },
				button: { text: t("system.permission.type_button") },
			},
			render: (_, record) => {
				if (!record.type) {
					return "—";
				}
				return (
					<Tag
						icon={getTypeIcon(record.type)}
						color={getTypeColor(record.type)}
						className="inline-flex items-center gap-1"
					>
						{getTypeLabel(t, record.type)}
					</Tag>
				);
			},
		},
		{
			title: t("system.permission.path"),
			dataIndex: "path",
			width: 200,
			ellipsis: true,
			search: false,
		},
		{
			title: t("system.permission.component"),
			dataIndex: "component",
			width: 220,
			ellipsis: true,
			search: false,
			render: text => text
				? (
					<code className="text-xs text-gray-500">
						{text}
					</code>
				)
				: "—",
		},
		{
			title: t("system.permission.sortOrder"),
			dataIndex: "sortOrder",
			width: 80,
			align: "center",
			search: false,
			render: (_, record) => record.sortOrder ?? "—",
		},
		{
			title: t("common.status"),
			dataIndex: "status",
			width: 90,
			align: "center",
			valueType: "select",
			valueEnum: {
				active: { text: t("system.permission.status_active"), status: "Success" },
				inactive: { text: t("system.permission.status_inactive"), status: "Default" },
			},
		},
		{
			title: t("common.updateTime"),
			dataIndex: "updatedAt",
			valueType: "dateTime",
			width: 170,
			search: false,
		},
	];
}
