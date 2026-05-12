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
import {
	savePermissionUsingPOST,
	updatePermissionUsingPOST,
} from "@/api/user-center-service";

import { IconPicker } from "@/components/icon-picker";
import { MenuIcon } from "@/components/icon-picker/menu-icon";

import {
	getBadgeTypeOptions,
	getBadgeVariantOptions,
	getStatusOptions,
	getTypeColor,
	getTypeIcon,
	getTypeLabel,
	getTypeOptions,
	renderBadge,
} from "../constants";

interface DetailProps {
	title: React.ReactNode
	open: boolean
	flatList: UserCenterService.PermissionItem[]
	detailData: Partial<UserCenterService.PermissionItem>
	onCloseChange: () => void
	refreshTable?: () => void
}

interface TreeOption {
	label: React.ReactNode
	value: number
	disabled?: boolean
	children?: TreeOption[]
}

function buildParentTree(
	flat: UserCenterService.PermissionItem[],
	t: (k: string) => string,
	excludeId?: number,
): TreeOption[] {
	const items = flat.filter(item => item.id !== excludeId);
	const map = new Map<number, TreeOption>();
	items.forEach((item) => {
		map.set(item.id, {
			label: (
				<span className="inline-flex items-center gap-1">
					{item.handle?.icon
						? <MenuIcon name={item.handle.icon} size={14} />
						: <span className="inline-flex items-center text-gray-500">{getTypeIcon(item.type)}</span>}
					<span>{item.name || item.code}</span>
				</span>
			),
			value: item.id,
			disabled: item.type === "button",
		});
	});
	const roots: TreeOption[] = [];
	items.forEach((item) => {
		const node = map.get(item.id)!;
		const parent = map.get(item.pid ?? 0);
		if (parent) {
			(parent.children ||= []).push(node);
		}
		else {
			roots.push(node);
		}
	});
	return [
		{
			label: <span className="text-gray-500">{t("system.permission.topLevel")}</span>,
			value: 0,
		},
		...roots,
	];
}

const NAV_TYPES: UserCenterService.PermissionType[] = ["catalog", "menu", "embedded", "link"];
const TAB_ABLE_TYPES: UserCenterService.PermissionType[] = ["menu", "embedded", "link"];
const KEEP_ALIVE_TYPES: UserCenterService.PermissionType[] = ["menu", "embedded"];
const BADGE_TYPES: UserCenterService.PermissionType[] = ["catalog", "menu", "embedded", "link"];

function isNav(type?: UserCenterService.PermissionType) {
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

export function Detail({ title, open, onCloseChange, detailData, flatList, refreshTable }: DetailProps) {
	const { t } = useTranslation();
	const [form] = Form.useForm<UserCenterService.PermissionItem>();

	const isEdit = Boolean(detailData.id);

	const onFinish = async (values: UserCenterService.PermissionItem) => {
		const payload = {
			...values,
			pid: values.pid ?? 0,
		};
		if (isEdit) {
			await updatePermissionUsingPOST({ ...payload, id: detailData.id! });
			window.$message?.success(t("common.updateSuccess"));
		}
		else {
			await savePermissionUsingPOST(payload);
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
				scope: "menu",
				status: "active",
				sortOrder: 0,
				pid: 0,
				isSensitive: false,
				isBuiltIn: false,
				code: "",
				name: "",
				path: "",
				...detailData,
				handle: {
					order: 1,
					hideInMenu: false,
					hideInBreadcrumb: false,
					hideInTab: false,
					affixTab: false,
					keepAlive: false,
					hideChildrenInMenu: false,
					noBasicLayout: false,
					openInNewWindow: false,
					...(detailData.handle ?? {}),
				},
			});
		}
	}, [open]);

	const treeData = buildParentTree(flatList, t, detailData.id);

	return (
		<DrawerForm<UserCenterService.PermissionItem>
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
			layout="horizontal"
			form={form}
			autoFocusFirstInput
			drawerProps={{ destroyOnHidden: true, maskClosable: false }}
			onFinish={onFinish}
		>
			<div className="[&_.ant-form-item]:mb-4">
				{/* 顶部预览 + 类型选择 */}
				<ProFormDependency name={["type", "name", "handle"]}>
					{({ type, name, handle }) => (
						<div className="px-4 py-3 mb-5 rounded-lg bg-gray-50/80 dark:bg-gray-800/40 border border-gray-200/70 dark:border-gray-700/60">
							<div className="flex items-center gap-3">
								<div className="flex items-center justify-center w-10 h-10 rounded-md bg-white dark:bg-gray-700 text-blue-500 text-xl shadow-xs shrink-0">
									{handle?.icon
										? <MenuIcon name={handle.icon} />
										: getTypeIcon(type)}
								</div>
								<div className="flex-1 min-w-0">
									<div className="text-sm font-medium truncate flex items-center gap-1">
										<span>
											{((handle?.title && t(handle.title)) || handle?.title || (name && t(name)) || t("system.permission.previewEmpty"))}
										</span>
										{renderBadge(handle)}
									</div>
									<div className="text-xs text-gray-400 truncate">
										{name || "—"}
									</div>
								</div>
								<Tag bordered={false} icon={getTypeIcon(type)} color={getTypeColor(type)} className="inline-flex items-center gap-1 shrink-0">
									{getTypeLabel(t, type)}
								</Tag>
							</div>
							<div className="mt-3 pt-3 border-t border-dashed border-gray-200/80 dark:border-gray-700/60">
								<ProFormRadio.Group
									name="type"
									noStyle
									radioType="button"
									fieldProps={{ buttonStyle: "solid", size: "small" }}
									rules={[{ required: true }]}
									options={getTypeOptions(t).map(o => ({ label: o.label, value: o.value }))}
								/>
							</div>
						</div>
					)}
				</ProFormDependency>

				{/* 基础信息 */}
				<SectionLabel>{t("system.permission.basicGroup")}</SectionLabel>
				<Row gutter={16}>
					<HalfCol>
						<Form.Item
							name="pid"
							label={t("system.permission.parentMenu")}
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
							name={["handle", "title"]}
							label={t("system.permission.title")}
							rules={[{ required: true }]}
							tooltip={t("system.permission.titleTip")}
						/>
					</HalfCol>
					<ProFormDependency name={["type"]}>
						{({ type }) => type !== "button" && (
							<>
								<HalfCol>
									<Form.Item
										name={["handle", "icon"]}
										label={t("system.permission.menuIcon")}
									>
										<IconPicker placeholder={t("system.permission.selectIcon")} />
									</Form.Item>
								</HalfCol>
								<HalfCol>
									<Form.Item
										name={["handle", "activeIcon"]}
										label={t("system.permission.activeIcon")}
										tooltip={t("system.permission.activeIconTip")}
									>
										<IconPicker placeholder={t("system.permission.selectIcon")} />
									</Form.Item>
								</HalfCol>
							</>
						)}
					</ProFormDependency>
					<ProFormDependency name={["type"]}>
						{({ type }) => type !== "button" && (
							<HalfCol>
								<ProFormDigit
									name="sortOrder"
									label={t("system.permission.menuOrder")}
									min={0}
									max={9999}
									fieldProps={{ style: { width: "100%" } }}
								/>
							</HalfCol>
						)}
					</ProFormDependency>
					<FullCol>
						<ProFormText
							name="code"
							label={t("system.permission.code")}
							rules={[{ required: true, min: 1, max: 100 }]}
							disabled={isEdit && detailData.isBuiltIn}
							placeholder="system:menu:add"
						/>
					</FullCol>
				</Row>

				{/* 路由配置 */}
				<ProFormDependency name={["type"]}>
					{({ type }) => isNav(type) && (
						<>
							<SectionLabel>{t("system.permission.routeGroup")}</SectionLabel>
							<Row gutter={16}>
								<HalfCol>
									<ProFormText
										name="path"
										label={t("system.permission.path")}
										rules={[
											{ required: true },
											{ pattern: /^\//, message: t("system.permission.pathPatternError") },
										]}
										placeholder="/system/menu"
									/>
								</HalfCol>
								{(type === "menu" || type === "embedded" || type === "link") && (
									<HalfCol>
										<ProFormText
											name={["handle", "activePath"]}
											label={t("system.permission.activePath")}
											tooltip={t("system.permission.activePathTip")}
										/>
									</HalfCol>
								)}
								{type === "menu" && (
									<HalfCol>
										<ProFormText
											name="component"
											label={t("system.permission.component")}
											rules={[{ required: true }]}
											placeholder="system/menu/index"
											tooltip={t("system.permission.componentTip")}
										/>
									</HalfCol>
								)}
								{(type === "catalog" || type === "menu") && (
									<HalfCol>
										<ProFormText
											name="redirect"
											label={t("system.permission.redirect")}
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
							<SectionLabel>{t("system.permission.iframeGroup")}</SectionLabel>
							<Row gutter={16}>
								<FullCol>
									<ProFormText
										name={["handle", "iframeSrc"]}
										label={t("system.permission.iframeLink")}
										rules={[
											{ required: true },
											{ type: "url", message: t("system.permission.urlError") },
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
							<SectionLabel>{t("system.permission.externalGroup")}</SectionLabel>
							<Row gutter={16}>
								<HalfCol>
									<ProFormText
										name={["handle", "link"]}
										label={t("system.permission.externalLinkUrl")}
										rules={[
											{ required: true },
											{ type: "url", message: t("system.permission.urlError") },
										]}
										placeholder="https://example.com"
									/>
								</HalfCol>
								<HalfCol>
									<ProFormSwitch
										name={["handle", "openInNewWindow"]}
										label={t("system.permission.openInNewWindow")}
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
							<SectionLabel>{t("system.permission.displayGroup")}</SectionLabel>
							<Row gutter={16}>
								<ThirdCol>
									<ProFormSwitch
										name={["handle", "hideInMenu"]}
										label={t("system.permission.hideInMenu")}
									/>
								</ThirdCol>
								<ThirdCol>
									<ProFormSwitch
										name={["handle", "hideInBreadcrumb"]}
										label={t("system.permission.hideInBreadcrumb")}
									/>
								</ThirdCol>
								{TAB_ABLE_TYPES.includes(type) && (
									<ThirdCol>
										<ProFormSwitch
											name={["handle", "hideInTab"]}
											label={t("system.permission.hideInTab")}
										/>
									</ThirdCol>
								)}
								{TAB_ABLE_TYPES.includes(type) && (
									<>
										<ThirdCol>
											<ProFormSwitch
												name={["handle", "affixTab"]}
												label={t("system.permission.affixTab")}
											/>
										</ThirdCol>
										<ProFormDependency name={[["handle", "affixTab"]]}>
											{values => values?.handle?.affixTab && (
												<ThirdCol>
													<ProFormDigit
														name={["handle", "affixTabOrder"]}
														label={t("system.permission.affixTabOrder")}
														min={0}
														max={9999}
														fieldProps={{ style: { width: "100%" } }}
													/>
												</ThirdCol>
											)}
										</ProFormDependency>
										<ThirdCol>
											<ProFormDigit
												name={["handle", "maxNumOfOpenTab"]}
												label={t("system.permission.maxNumOfOpenTab")}
												min={1}
												max={99}
											/>
										</ThirdCol>
									</>
								)}
								{type === "catalog" && (
									<ThirdCol>
										<ProFormSwitch
											name={["handle", "hideChildrenInMenu"]}
											label={t("system.permission.hideChildrenInMenu")}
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
							<SectionLabel>{t("system.permission.badgeGroup")}</SectionLabel>
							<Row gutter={16}>
								<HalfCol>
									<ProFormSelect
										name={["handle", "badgeType"]}
										label={t("system.permission.badgeType")}
										options={getBadgeTypeOptions(t)}
										allowClear
									/>
								</HalfCol>
								<HalfCol>
									<ProFormSelect
										name={["handle", "badgeVariants"]}
										label={t("system.permission.badgeVariant")}
										options={getBadgeVariantOptions(t)}
										allowClear
									/>
								</HalfCol>
								<ProFormDependency name={[["handle", "badgeType"]]}>
									{values => values?.handle?.badgeType !== "dot" && (
										<FullCol>
											<ProFormText
												name={["handle", "badge"]}
												label={t("system.permission.badge")}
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
				<SectionLabel>{t("system.permission.advancedGroup")}</SectionLabel>
				<Row gutter={16}>
					<HalfCol>
						<ProFormRadio.Group
							name="status"
							label={t("common.status")}
							options={getStatusOptions(t)}
							radioType="button"
						/>
					</HalfCol>
					<HalfCol>
						<ProFormSwitch
							name="isSensitive"
							label={t("system.permission.isSensitive")}
						/>
					</HalfCol>
					<HalfCol>
						<ProFormSwitch
							name="isBuiltIn"
							label={t("system.permission.isBuiltIn")}
							disabled={isEdit && detailData.isBuiltIn}
						/>
					</HalfCol>
					<ProFormDependency name={["type"]}>
						{({ type }) => KEEP_ALIVE_TYPES.includes(type) && (
							<ThirdCol>
								<ProFormSwitch
									name={["handle", "keepAlive"]}
									label={t("system.permission.keepAlive")}
								/>
							</ThirdCol>
						)}
					</ProFormDependency>
					<ProFormDependency name={["type"]}>
						{({ type }) => (type === "menu" || type === "embedded") && (
							<ThirdCol>
								<ProFormSwitch
									name={["handle", "noBasicLayout"]}
									label={t("system.permission.noBasicLayout")}
								/>
							</ThirdCol>
						)}
					</ProFormDependency>
					<FullCol>
						<ProFormTextArea
							name="description"
							label={t("system.permission.description")}
							fieldProps={{ rows: 2, maxLength: 500, showCount: true }}
						/>
					</FullCol>
				</Row>
			</div>
		</DrawerForm>
	);
}
