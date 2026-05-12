import type { MenuTypeName, SystemMenu } from "@/api/system/menu";
import {
	DrawerForm,
	ProFormDependency,
	ProFormDigit,
	ProFormRadio,
	ProFormSelect,
	ProFormSwitch,
	ProFormText,
	ProFormTextArea,
} from "@ant-design/pro-components";
import { Col, Form, Row, Tag, TreeSelect } from "antd";

import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { fetchAddMenuItem, fetchUpdateMenuItem } from "@/api/system/menu";

import { IconPicker } from "@/components/icon-picker";
import { MenuIcon } from "@/components/icon-picker/menu-icon";

import {
	getBadgeTypeOptions,
	getBadgeVariantOptions,
	getMenuTypeColor,
	getMenuTypeIcon,
	getMenuTypeLabel,
	getMenuTypeOptions,
	renderMenuBadge,
} from "../constants";

interface DetailProps {
	title: React.ReactNode
	flatParentMenus: SystemMenu[]
	open: boolean
	detailData: Partial<SystemMenu>
	onCloseChange: () => void
	refreshTable?: () => void
}

interface TreeOption {
	label: React.ReactNode
	value: string
	disabled?: boolean
	children?: TreeOption[]
}

function buildParentTreeData(
	flat: SystemMenu[],
	t: (k: string) => string,
	excludeId?: string,
): TreeOption[] {
	const all = flat.filter(m => m.id !== excludeId);
	const map = new Map<string, TreeOption>();

	all.forEach((item) => {
		map.set(item.id, {
			label: (
				<span className="inline-flex items-center gap-1">
					{item.meta?.icon
						? <MenuIcon name={item.meta.icon} size={14} />
						: getMenuTypeIcon(item.type)}
					<span>{t(item.meta?.title || item.name) || item.name}</span>
				</span>
			),
			value: item.id,
			disabled: item.type === "button",
		});
	});

	const roots: TreeOption[] = [];
	all.forEach((item) => {
		const node = map.get(item.id)!;
		const parent = map.get(String(item.pid ?? ""));
		if (parent) {
			(parent.children ||= []).push(node);
		}
		else {
			roots.push(node);
		}
	});

	return [
		{
			label: <span className="text-gray-500">{t("system.menu.topLevel")}</span>,
			value: "",
		},
		...roots,
	];
}

const NAV_TYPES: MenuTypeName[] = ["catalog", "menu", "embedded", "link"];
const TAB_ABLE_TYPES: MenuTypeName[] = ["menu", "embedded", "link"];
const KEEP_ALIVE_TYPES: MenuTypeName[] = ["menu", "embedded"];
const BADGE_TYPES: MenuTypeName[] = ["catalog", "menu", "embedded", "link"];

function isNav(type?: MenuTypeName) {
	return type ? NAV_TYPES.includes(type) : false;
}

function SectionLabel({ children }: { children: React.ReactNode }) {
	return (
		<div className="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500 mt-5 mb-3 first:mt-1">
			{children}
		</div>
	);
}

function FullCol({ children }: { children: React.ReactNode }) {
	return <Col span={24}>{children}</Col>;
}

function HalfCol({ children }: { children: React.ReactNode }) {
	return <Col xs={24} sm={12}>{children}</Col>;
}

function ThirdCol({ children }: { children: React.ReactNode }) {
	return <Col xs={24} sm={12} md={8}>{children}</Col>;
}

export function Detail({
	title,
	open,
	flatParentMenus,
	onCloseChange,
	detailData,
	refreshTable,
}: DetailProps) {
	const { t } = useTranslation();
	const [form] = Form.useForm<SystemMenu>();

	const onFinish = async (values: SystemMenu) => {
		const payload = {
			...detailData,
			...values,
			pid: values.pid ?? "",
			meta: {
				...(detailData.meta ?? {}),
				...(values.meta ?? {}),
			},
		} as SystemMenu;
		if (detailData.id) {
			await fetchUpdateMenuItem(payload);
			window.$message?.success(t("common.updateSuccess"));
		}
		else {
			await fetchAddMenuItem(payload);
			window.$message?.success(t("common.addSuccess"));
		}
		refreshTable?.();
		return true;
	};

	useEffect(() => {
		if (open) {
			form.resetFields();
			form.setFieldsValue({
				type: "menu",
				name: "",
				path: "",
				authCode: "",
				...detailData,
				pid: detailData.pid ?? "",
				meta: {
					order: 1,
					hideInMenu: false,
					hideInBreadcrumb: false,
					hideInTab: false,
					affixTab: false,
					keepAlive: false,
					hideChildrenInMenu: false,
					noBasicLayout: false,
					openInNewWindow: false,
					// badgeType: "normal",
					// badgeVariants: "default",
					...(detailData.meta ?? {}),
				},
			} as Partial<SystemMenu>);
		}
	}, [open]);

	const treeData = buildParentTreeData(flatParentMenus, t, detailData.id);

	return (
		<DrawerForm<SystemMenu>
			title={title}
			open={open}
			onOpenChange={(visible) => {
				if (!visible) {
					onCloseChange();
				}
			}}
			resize={{
				maxWidth: window.innerWidth * 0.95,
				minWidth: 760,
			}}
			width={920}
			labelCol={{ flex: "100px" }}
			wrapperCol={{ flex: "auto" }}
			layout="horizontal"
			form={form}
			autoFocusFirstInput
			drawerProps={{
				destroyOnHidden: true,
				maskClosable: false,
			}}
			onFinish={onFinish}
		>
			<div className="[&_.ant-form-item]:mb-4">
				{/* 顶部预览 + 类型选择 */}
				<ProFormDependency name={["type", "name", "meta"]}>
					{({ type, name, meta }) => (
						<div className="px-4 py-3 mb-5 rounded-lg bg-gray-50/80 dark:bg-gray-800/40 border border-gray-200/70 dark:border-gray-700/60">
							<div className="flex items-center gap-3">
								<div className="flex items-center justify-center w-10 h-10 rounded-md bg-white dark:bg-gray-700 text-blue-500 text-xl shadow-xs shrink-0">
									{meta?.icon
										? <MenuIcon name={meta.icon} />
										: getMenuTypeIcon(type)}
								</div>
								<div className="flex-1 min-w-0">
									<div className="text-sm font-medium truncate flex items-center gap-1">
										<span>
											{((meta?.title && t(meta.title)) || meta?.title || (name && t(name)) || t("system.menu.previewEmpty"))}
										</span>
										{renderMenuBadge(meta as SystemMenu["meta"])}
									</div>
									<div className="text-xs text-gray-400 truncate">
										{name || "—"}
									</div>
								</div>
								<Tag bordered={false} icon={getMenuTypeIcon(type)} color={getMenuTypeColor(type)} className="inline-flex items-center gap-1 shrink-0">
									{getMenuTypeLabel(t, type)}
								</Tag>
							</div>
							<div className="mt-3 pt-3 border-t border-dashed border-gray-200/80 dark:border-gray-700/60">
								<ProFormRadio.Group
									name="type"
									noStyle
									radioType="button"
									fieldProps={{ buttonStyle: "solid", size: "small" }}
									rules={[{ required: true }]}
									options={getMenuTypeOptions(t).map(o => ({ label: o.label, value: o.value }))}
								/>
							</div>
						</div>
					)}
				</ProFormDependency>

				{/* 基础信息 */}
				<SectionLabel>{t("system.menu.basicGroup")}</SectionLabel>
				<Row gutter={16}>
					<HalfCol>
						<Form.Item
							name="pid"
							label={t("system.menu.parentMenu")}
						>
							<TreeSelect
								treeData={treeData as any}
								treeDefaultExpandAll
								showSearch
								treeNodeFilterProp="label"
								placeholder={t("form.pleaseSelect")}
							/>
						</Form.Item>
					</HalfCol>
					<HalfCol>
						<ProFormText
							name="name"
							label={t("system.menu.name")}
							rules={[{ required: true }]}
							tooltip={t("system.menu.nameTip")}
							placeholder="common.menu.menu"
						/>
					</HalfCol>
					<HalfCol>
						<ProFormText
							name={["meta", "title"]}
							label={t("system.menu.title")}
							tooltip={t("system.menu.titleTip")}
						/>
					</HalfCol>
					<ProFormDependency name={["type"]}>
						{({ type }) => type !== "button" && (
							<HalfCol>
								<ProFormDigit
									name={["meta", "order"]}
									label={t("system.menu.menuOrder")}
									min={0}
									max={9999}
									fieldProps={{ style: { width: "100%" } }}
								/>
							</HalfCol>
						)}
					</ProFormDependency>
					<ProFormDependency name={["type"]}>
						{({ type }) => type !== "button" && (
							<>
								<HalfCol>
									<Form.Item
										name={["meta", "icon"]}
										label={t("system.menu.menuIcon")}
									>
										<IconPicker placeholder={t("system.menu.selectIcon")} />
									</Form.Item>
								</HalfCol>
								<HalfCol>
									<Form.Item
										name={["meta", "activeIcon"]}
										label={t("system.menu.activeIcon")}
										tooltip={t("system.menu.activeIconTip")}
									>
										<IconPicker placeholder={t("system.menu.selectIcon")} />
									</Form.Item>
								</HalfCol>
							</>
						)}
					</ProFormDependency>
					<FullCol>
						<ProFormText
							name="authCode"
							label={t("system.menu.authCode")}
							tooltip={t("system.menu.authCodeTip")}
							placeholder="system:menu:add"
						/>
					</FullCol>
				</Row>

				{/* 路由配置 */}
				<ProFormDependency name={["type"]}>
					{({ type }) => isNav(type) && (
						<>
							<SectionLabel>{t("system.menu.routeGroup")}</SectionLabel>
							<Row gutter={16}>
								<HalfCol>
									<ProFormText
										name="path"
										label={t("system.menu.routePath")}
										rules={[
											{ required: true },
											{ pattern: /^\//, message: t("system.menu.pathPatternError") },
										]}
										placeholder="/system/menu"
									/>
								</HalfCol>
								{(type === "menu" || type === "embedded" || type === "link") && (
									<HalfCol>
										<ProFormText
											name={["meta", "activePath"]}
											label={t("system.menu.activePath")}
											tooltip={t("system.menu.activePathTip")}
										/>
									</HalfCol>
								)}
								{type === "menu" && (
									<HalfCol>
										<ProFormText
											name="component"
											label={t("system.menu.componentUrl")}
											rules={[{ required: true }]}
											placeholder="system/menu/index"
											tooltip={t("system.menu.componentTip")}
										/>
									</HalfCol>
								)}
								{(type === "catalog" || type === "menu") && (
									<HalfCol>
										<ProFormText
											name="redirect"
											label={t("system.menu.redirect")}
											placeholder="/system/menu"
										/>
									</HalfCol>
								)}
							</Row>
						</>
					)}
				</ProFormDependency>

				{/* 内嵌(iframe) */}
				<ProFormDependency name={["type"]}>
					{({ type }) => type === "embedded" && (
						<>
							<SectionLabel>{t("system.menu.iframeGroup")}</SectionLabel>
							<Row gutter={16}>
								<FullCol>
									<ProFormText
										name={["meta", "iframeSrc"]}
										label={t("system.menu.iframeLink")}
										rules={[
											{ required: true },
											{ type: "url", message: t("system.menu.urlError") },
										]}
										placeholder="https://example.com"
									/>
								</FullCol>
							</Row>
						</>
					)}
				</ProFormDependency>

				{/* 外链 */}
				<ProFormDependency name={["type"]}>
					{({ type }) => type === "link" && (
						<>
							<SectionLabel>{t("system.menu.externalGroup")}</SectionLabel>
							<Row gutter={16}>
								<HalfCol>
									<ProFormText
										name={["meta", "link"]}
										label={t("system.menu.externalLinkUrl")}
										rules={[
											{ required: true },
											{ type: "url", message: t("system.menu.urlError") },
										]}
										placeholder="https://example.com"
									/>
								</HalfCol>
								<HalfCol>
									<ProFormSwitch
										name={["meta", "openInNewWindow"]}
										label={t("system.menu.openInNewWindow")}
									/>
								</HalfCol>
							</Row>
						</>
					)}
				</ProFormDependency>

				{/* 显示控制 */}
				<ProFormDependency name={["type"]}>
					{({ type }) => isNav(type) && (
						<>
							<SectionLabel>{t("system.menu.displayGroup")}</SectionLabel>
							<Row gutter={16}>
								<ThirdCol>
									<ProFormSwitch
										name={["meta", "hideInMenu"]}
										label={t("system.menu.hideInMenu")}
									/>
								</ThirdCol>
								<ThirdCol>
									<ProFormSwitch
										name={["meta", "hideInBreadcrumb"]}
										label={t("system.menu.hideInBreadcrumb")}
									/>
								</ThirdCol>
								{TAB_ABLE_TYPES.includes(type) && (
									<ThirdCol>
										<ProFormSwitch
											name={["meta", "hideInTab"]}
											label={t("system.menu.hideInTab")}
										/>
									</ThirdCol>
								)}
								{TAB_ABLE_TYPES.includes(type) && (
									<>
										<ThirdCol>
											<ProFormSwitch
												name={["meta", "affixTab"]}
												label={t("system.menu.affixTab")}
											/>
										</ThirdCol>
										<ProFormDependency name={[["meta", "affixTab"]]}>
											{values => values?.meta?.affixTab && (
												<ThirdCol>
													<ProFormDigit
														name={["meta", "affixTabOrder"]}
														label={t("system.menu.affixTabOrder")}
														min={0}
														max={9999}
														fieldProps={{ style: { width: "100%" } }}
													/>
												</ThirdCol>
											)}
										</ProFormDependency>
										<ThirdCol>
											<ProFormDigit
												name={["meta", "maxNumOfOpenTab"]}
												label={t("system.menu.maxNumOfOpenTab")}
												min={1}
												max={99}
											/>
										</ThirdCol>
									</>
								)}
								{type === "catalog" && (
									<ThirdCol>
										<ProFormSwitch
											name={["meta", "hideChildrenInMenu"]}
											label={t("system.menu.hideChildrenInMenu")}
										/>
									</ThirdCol>
								)}
							</Row>
						</>
					)}
				</ProFormDependency>

				{/* 徽标 */}
				<ProFormDependency name={["type"]}>
					{({ type }) => BADGE_TYPES.includes(type) && (
						<>
							<SectionLabel>{t("system.menu.badgeGroup")}</SectionLabel>
							<Row gutter={16}>
								<HalfCol>
									<ProFormSelect
										name={["meta", "badgeType"]}
										label={t("system.menu.badgeType")}
										options={getBadgeTypeOptions(t)}
										allowClear
									/>
								</HalfCol>
								<HalfCol>
									<ProFormSelect
										name={["meta", "badgeVariants"]}
										label={t("system.menu.badgeVariant")}
										options={getBadgeVariantOptions(t)}
										allowClear
									/>
								</HalfCol>
								<ProFormDependency name={[["meta", "badgeType"]]}>
									{values => values?.meta?.badgeType !== "dot" && (
										<FullCol>
											<ProFormText
												name={["meta", "badge"]}
												label={t("system.menu.badge")}
												placeholder="NEW / 99"
											/>
										</FullCol>
									)}
								</ProFormDependency>
							</Row>
						</>
					)}
				</ProFormDependency>

				{/* 高级 */}
				<ProFormDependency name={["type"]}>
					{({ type }) => type !== "button" && (
						<>
							<SectionLabel>{t("system.menu.advancedGroup")}</SectionLabel>
							<Row gutter={16}>
								{KEEP_ALIVE_TYPES.includes(type) && (
									<ThirdCol>
										<ProFormSwitch
											name={["meta", "keepAlive"]}
											label={t("system.menu.keepAlive")}
										/>
									</ThirdCol>
								)}
								{(type === "menu" || type === "embedded") && (
									<ThirdCol>
										<ProFormSwitch
											name={["meta", "noBasicLayout"]}
											label={t("system.menu.noBasicLayout")}
										/>
									</ThirdCol>
								)}
								<FullCol>
									<ProFormTextArea
										name="remark"
										label={t("common.remark")}
										fieldProps={{ rows: 2, maxLength: 200, showCount: true }}
									/>
								</FullCol>
							</Row>
						</>
					)}
				</ProFormDependency>

				{/* 按钮 */}
				<ProFormDependency name={["type"]}>
					{({ type }) => type === "button" && (
						<>
							<SectionLabel>{t("system.menu.buttonGroup")}</SectionLabel>
							<Row gutter={16}>
								<FullCol>
									<ProFormTextArea
										name="remark"
										label={t("common.remark")}
										fieldProps={{ rows: 2, maxLength: 200, showCount: true }}
									/>
								</FullCol>
							</Row>
						</>
					)}
				</ProFormDependency>
			</div>
		</DrawerForm>
	);
};
