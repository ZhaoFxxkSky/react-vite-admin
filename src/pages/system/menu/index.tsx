import type { ActionType, ProColumns, ProCoreActionType } from "@ant-design/pro-components";
import type { MenuTypeName, SystemMenu } from "@/api/system/menu";

import {
	DeleteOutlined,
	ExpandAltOutlined,
	PlusCircleOutlined,
	PlusOutlined,
	ReloadOutlined,
	ShrinkOutlined,
} from "@ant-design/icons";
import { Button, Popconfirm, Space, Tooltip } from "antd";
import { useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
	fetchBatchDeleteMenuItems,
	fetchDeleteMenuItem,
	fetchMenuList,
} from "@/api/system/menu";
import { BasicButton } from "@/components/basic-button";
import { BasicContent } from "@/components/basic-content";
import { BasicTable } from "@/components/basic-table";
import { handleTree, traverseTreeValues } from "@/utils/tree";

import { Detail } from "./components/detail";
import { getConstantColumns } from "./constants";

interface DetailState {
	open: boolean
	title: string
	data: Partial<SystemMenu>
}

export default function Menu() {
	const { t } = useTranslation();

	const [detail, setDetail] = useState<DetailState>({
		open: false,
		title: "",
		data: {},
	});
	const [flatList, setFlatList] = useState<SystemMenu[]>([]);
	const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
	const [expandedRowKeys, setExpandedRowKeys] = useState<readonly React.Key[]>([]);

	const actionRef = useRef<ActionType>(null);

	const allRowKeys = useMemo(
		() => traverseTreeValues<SystemMenu, string>(handleTree(flatList, "id", "pid"), n => n.id),
		[flatList],
	);

	const refreshTable = () => {
		actionRef.current?.reload();
	};

	const handleDeleteRow = async (id: string, action?: ProCoreActionType<object>) => {
		await fetchDeleteMenuItem(id);
		await action?.reload?.();
		window.$message?.success(t("common.deleteSuccess"));
	};

	const handleBatchDelete = async () => {
		if (selectedRowKeys.length === 0) {
			return;
		}
		await fetchBatchDeleteMenuItems(selectedRowKeys.map(String));
		window.$message?.success(t("common.deleteSuccess"));
		setSelectedRowKeys([]);
		refreshTable();
	};

	const openAdd = (parent?: SystemMenu) => {
		setDetail({
			open: true,
			title: parent ? t("system.menu.addChildMenu") : t("system.menu.addMenu"),
			data: parent ? { pid: parent.id, type: "menu" } : { pid: "", type: "menu" },
		});
	};

	const openEdit = (record: SystemMenu) => {
		setDetail({
			open: true,
			title: t("system.menu.editMenu"),
			data: { ...record },
		});
	};

	const onCloseChange = () => {
		setDetail(prev => ({ ...prev, open: false, data: {} }));
	};

	const expandAll = () => setExpandedRowKeys(allRowKeys);
	const collapseAll = () => setExpandedRowKeys([]);

	const columns: ProColumns<SystemMenu>[] = [
		...getConstantColumns(t),
		{
			title: t("common.action"),
			valueType: "option",
			key: "option",
			width: 180,
			fixed: "right",
			render: (_, record, __, action) => {
				const isLeafButton = record.type === "button";
				return [
					!isLeafButton && (
						<Tooltip key="add" title={t("system.menu.addChildMenu")}>
							<BasicButton
								type="link"
								size="small"
								icon={<PlusOutlined />}
								onClick={() => openAdd(record)}
							/>
						</Tooltip>
					),
					<BasicButton
						key="editable"
						type="link"
						size="small"
						onClick={() => openEdit(record)}
					>
						{t("common.edit")}
					</BasicButton>,
					<Popconfirm
						key="delete"
						title={
							record.children && record.children.length > 0
								? t("system.menu.willDeleteWithChildren")
								: t("common.confirmDelete")
						}
						onConfirm={() => handleDeleteRow(record.id, action)}
						okText={t("common.confirm")}
						cancelText={t("common.cancel")}
					>
						<BasicButton
							type="link"
							size="small"
							danger
						>
							{t("common.delete")}
						</BasicButton>
					</Popconfirm>,
				];
			},
		},
	];

	return (
		<BasicContent className="h-full">
			<BasicTable<SystemMenu>
				columns={columns}
				actionRef={actionRef}
				rowKey="id"
				search={{
					labelWidth: "auto",
					defaultCollapsed: false,
				}}
				request={async (params) => {
					const responseData = await fetchMenuList(params);
					const list = responseData.data?.list ?? [];
					setFlatList(list);
					// 默认展开第一层
					if (expandedRowKeys.length === 0) {
						setExpandedRowKeys(list.filter(i => !i.pid).map(i => i.id));
					}
					// 客户端按 type 过滤(若搜索条件包含)
					const typeFilter = (params as any)?.type as MenuTypeName | undefined;
					const nameFilter = (params as any)?.name as string | undefined;
					const statusFilter = (params as any)?.status;
					let filtered = list;
					if (typeFilter) {
						filtered = filtered.filter(i => i.type === typeFilter);
					}
					if (nameFilter) {
						filtered = filtered.filter(i =>
							(i.name || "").toLowerCase().includes(nameFilter.toLowerCase())
							|| (i.meta?.title || "").toLowerCase().includes(nameFilter.toLowerCase()),
						);
					}
					if (statusFilter !== undefined && statusFilter !== "" && statusFilter !== null) {
						filtered = filtered.filter(i => Number(i.status) === Number(statusFilter));
					}
					const tree = handleTree(filtered, "id", "pid");
					return {
						data: tree,
						total: filtered.length,
						success: responseData.success,
					};
				}}
				expandable={{
					expandedRowKeys,
					onExpandedRowsChange: keys => setExpandedRowKeys(keys),
				}}
				rowSelection={{
					selectedRowKeys,
					onChange: keys => setSelectedRowKeys(keys),
					checkStrictly: false,
				}}
				tableAlertRender={({ selectedRowKeys: keys, onCleanSelected }) => (
					<Space size={16}>
						<span>
							{t("common.selectedItems", { count: keys.length })}
						</span>
						<a onClick={onCleanSelected}>{t("common.cancelSelection")}</a>
					</Space>
				)}
				tableAlertOptionRender={() => (
					<Space size={8}>
						<Popconfirm
							title={t("system.menu.willBatchDelete", { count: selectedRowKeys.length })}
							onConfirm={handleBatchDelete}
							okText={t("common.confirm")}
							cancelText={t("common.cancel")}
						>
							<Button danger icon={<DeleteOutlined />} size="small">
								{t("system.menu.batchDelete")}
							</Button>
						</Popconfirm>
					</Space>
				)}
				headerTitle={(
					<span className="inline-flex items-center gap-2">
						<span className="font-semibold">{t("common.menu.menu")}</span>
						<span className="text-xs text-gray-400">
							（
							{t("common.demoOnly")}
							）
						</span>
					</span>
				)}
				toolBarRender={() => [
					<Tooltip key="expand" title={t("common.expandAll")}>
						<Button icon={<ExpandAltOutlined />} onClick={expandAll} />
					</Tooltip>,
					<Tooltip key="collapse" title={t("common.collapseAll")}>
						<Button icon={<ShrinkOutlined />} onClick={collapseAll} />
					</Tooltip>,
					<Tooltip key="refresh" title={t("common.refresh")}>
						<Button icon={<ReloadOutlined />} onClick={refreshTable} />
					</Tooltip>,
					<Button
						key="add-menu"
						icon={<PlusCircleOutlined />}
						type="primary"
						onClick={() => openAdd()}
					>
						{t("common.add")}
					</Button>,
				]}
			/>
			<Detail
				title={detail.title}
				open={detail.open}
				flatParentMenus={flatList}
				onCloseChange={onCloseChange}
				detailData={detail.data}
				refreshTable={refreshTable}
			/>
		</BasicContent>
	);
};
