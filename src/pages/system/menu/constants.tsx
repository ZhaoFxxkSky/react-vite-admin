import type { ProColumns } from "@ant-design/pro-components";
import type { TFunction } from "i18next";
import type { BadgeVariant, MenuTypeName, SystemMenu } from "@/api/system/menu";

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

/* --------------------------- Menu Type --------------------------- */

export function getMenuTypeOptions(t: TFunction<"translation", undefined>) {
	return [
		{ label: t("system.menu.typeCatalog"), value: "catalog" as const, icon: <FolderOpenOutlined /> },
		{ label: t("system.menu.typeMenu"), value: "menu" as const, icon: <FileOutlined /> },
		{ label: t("system.menu.typeEmbedded"), value: "embedded" as const, icon: <AppstoreOutlined /> },
		{ label: t("system.menu.typeLink"), value: "link" as const, icon: <LinkOutlined /> },
		{ label: t("system.menu.typeButton"), value: "button" as const, icon: <KeyOutlined /> },
	];
}

const TYPE_COLOR_MAP: Record<MenuTypeName, string> = {
	catalog: "blue",
	menu: "green",
	embedded: "purple",
	link: "orange",
	button: "magenta",
};

export function getMenuTypeColor(type?: MenuTypeName): string {
	return type ? (TYPE_COLOR_MAP[type] ?? "default") : "default";
}

const TYPE_ICON_MAP: Record<MenuTypeName, React.ReactNode> = {
	catalog: <FolderOpenOutlined />,
	menu: <FileOutlined />,
	embedded: <AppstoreOutlined />,
	link: <LinkOutlined />,
	button: <KeyOutlined />,
};

export function getMenuTypeIcon(type?: MenuTypeName) {
	return type ? TYPE_ICON_MAP[type] : <ApiOutlined />;
}

export function getMenuTypeLabel(t: TFunction<"translation", undefined>, type?: MenuTypeName) {
	return getMenuTypeOptions(t).find(o => o.value === type)?.label ?? "—";
}

/* --------------------------- Badge --------------------------- */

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

export function getBadgeTagColor(variant?: BadgeVariant): string {
	return variant ? (BADGE_VARIANT_COLOR_MAP[variant] ?? "default") : "default";
}

export function getBadgeDotColor(variant?: BadgeVariant): string {
	return variant ? (BADGE_VARIANT_DOT_COLOR_MAP[variant] ?? "#d9d9d9") : "#d9d9d9";
}

export function getBadgeVariantOptions(t: TFunction<"translation", undefined>) {
	return [
		{ label: t("system.menu.badgeVariantDefault"), value: "default" as const },
		{ label: t("system.menu.badgeVariantPrimary"), value: "primary" as const },
		{ label: t("system.menu.badgeVariantSuccess"), value: "success" as const },
		{ label: t("system.menu.badgeVariantWarning"), value: "warning" as const },
		{ label: t("system.menu.badgeVariantDestructive"), value: "destructive" as const },
	];
}

export function getBadgeTypeOptions(t: TFunction<"translation", undefined>) {
	return [
		{ label: t("system.menu.badgeTypeNormal"), value: "normal" as const },
		{ label: t("system.menu.badgeTypeDot"), value: "dot" as const },
	];
}

/* --------------------------- Badge Renderer --------------------------- */

export function renderMenuBadge(meta?: SystemMenu["meta"]) {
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

export function getConstantColumns(t: TFunction<"translation", undefined>): ProColumns<SystemMenu>[] {
	return [
		{
			title: t("system.menu.name"),
			dataIndex: "name",
			width: 320,
			render: (_, record) => {
				const icon = record.meta?.icon;
				const title = record.meta?.title || record.name;
				return (
					<span className="inline-flex items-center gap-2">
						<span className="inline-flex items-center justify-center w-6 h-6 rounded bg-gray-50 dark:bg-gray-800 text-gray-500">
							{icon
								? <MenuIcon name={icon} size={16} />
								: getMenuTypeIcon(record.type)}
						</span>
						<span className="truncate">{t(title) || title || record.name}</span>
						{renderMenuBadge(record.meta)}
					</span>
				);
			},
		},
		{
			title: t("system.menu.menuType"),
			dataIndex: "type",
			width: 110,
			align: "center",
			valueType: "select",
			valueEnum: {
				catalog: { text: t("system.menu.typeCatalog") },
				menu: { text: t("system.menu.typeMenu") },
				embedded: { text: t("system.menu.typeEmbedded") },
				link: { text: t("system.menu.typeLink") },
				button: { text: t("system.menu.typeButton") },
			},
			render: (_, record) => (
				<Tag
					bordered={false}
					icon={getMenuTypeIcon(record.type)}
					color={getMenuTypeColor(record.type)}
					className="inline-flex items-center gap-1"
				>
					{getMenuTypeLabel(t, record.type)}
				</Tag>
			),
		},
		{
			title: t("system.menu.routePath"),
			dataIndex: "path",
			width: 200,
			ellipsis: true,
			search: false,
			render: text => text ? <code className="px-1.5 py-0.5 rounded bg-gray-50 dark:bg-gray-800 text-xs">{text}</code> : "—",
		},
		{
			title: t("system.menu.componentUrl"),
			dataIndex: "component",
			width: 220,
			ellipsis: true,
			search: false,
			render: text => text ? <code className="text-xs text-gray-500">{text}</code> : "—",
		},
		{
			title: t("system.menu.authCode"),
			dataIndex: "authCode",
			width: 180,
			ellipsis: true,
			render: text => text ? <Tag color="cyan" bordered={false}>{text}</Tag> : "—",
		},
		{
			title: t("system.menu.menuOrder"),
			dataIndex: ["meta", "order"],
			width: 80,
			search: false,
			align: "center",
			render: (_, record) => record.meta?.order ?? "—",
		},
		{
			title: t("common.status"),
			dataIndex: "status",
			width: 90,
			align: "center",
			valueEnum: {
				1: { text: t("common.enabled"), status: "Success" },
				0: { text: t("common.deactivated"), status: "Default" },
			},
		},
		{
			title: t("system.menu.visibility"),
			key: "visibility",
			width: 120,
			align: "center",
			search: false,
			render: (_, record) => {
				const meta = record.meta ?? {};
				const flags: { label: string, color: string }[] = [];
				if (meta.hideInMenu) {
					flags.push({ label: t("system.menu.hideInMenuShort"), color: "default" });
				}
				if (meta.hideInBreadcrumb) {
					flags.push({ label: t("system.menu.hideInBreadcrumbShort"), color: "default" });
				}
				if (meta.hideInTab) {
					flags.push({ label: t("system.menu.hideInTabShort"), color: "default" });
				}
				if (meta.affixTab) {
					flags.push({ label: t("system.menu.affixShort"), color: "blue" });
				}
				if (meta.keepAlive) {
					flags.push({ label: t("system.menu.keepAliveShort"), color: "purple" });
				}
				if (flags.length === 0) {
					return <span className="text-gray-400">—</span>;
				}
				return (
					<span className="inline-flex flex-wrap gap-1 justify-center">
						{flags.map(f => (
							<Tag key={f.label} color={f.color} bordered={false} className="m-0!">
								{f.label}
							</Tag>
						))}
					</span>
				);
			},
		},
		{
			title: t("common.updateTime"),
			dataIndex: "updateTime",
			valueType: "dateTime",
			width: 170,
			search: false,
		},
	];
}
