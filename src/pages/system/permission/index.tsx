import type { ActionType, ProColumns } from "@ant-design/pro-components";

import {
	DeleteOutlined,
	ExpandAltOutlined,
	PlusCircleOutlined,
	ReloadOutlined,
	ShrinkOutlined,
} from "@ant-design/icons";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button, Popconfirm, Space, Tooltip } from "antd";
import { useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
	getPermissionByIdUsingGET,
	listPermissionsTreeUsingGET,
	removePermissionUsingPOST,
} from "@/api/user-center-service";

import { BasicButton } from "@/components/basic-button";
import { BasicContent } from "@/components/basic-content";
import { BasicTable } from "@/components/basic-table";
import { handleTree, traverseTreeValues } from "@/utils/tree";

import { Detail } from "./components/detail";
import { getColumns } from "./constants";

interface DetailState {
	open: boolean
	title: string
	data: Partial<UserCenterService.PermissionItem>
}

export default function Permission() {
	const { t } = useTranslation();
	const queryClient = useQueryClient();
	const actionRef = useRef<ActionType>(null);

	const [detail, setDetail] = useState<DetailState>({ open: false, title: "", data: {} });
	const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
	const [userExpandedRowKeys, setUserExpandedRowKeys] = useState<readonly React.Key[] | null>(null);
	const [searchParams, setSearchParams] = useState<Record<string, any>>({});

	const removeMutation = useMutation({ mutationFn: removePermissionUsingPOST });

	const { data: flatList = [], isLoading } = useQuery({
		queryKey: ["permissions-tree", searchParams.scope],
		queryFn: async () => {
			const response = await listPermissionsTreeUsingGET();
			return response.data ?? [];
		},
	});

	const treeData = useMemo(() => {
		const typeFilter = searchParams.type as string | undefined;
		const statusFilter = searchParams.status as string | undefined;
		const keyword = searchParams.keyword as string | undefined;
		let filtered = flatList;
		if (typeFilter) {
			filtered = filtered.filter(i => i.type === typeFilter);
		}
		if (statusFilter) {
			filtered = filtered.filter(i => i.status === statusFilter);
		}
		if (keyword) {
			const lc = keyword.toLowerCase();
			filtered = filtered.filter(i =>
				(i.code || "").toLowerCase().includes(lc)
				|| (i.name || "").toLowerCase().includes(lc)
				|| (i.meta?.title || "").toLowerCase().includes(lc),
			);
		}
		return filtered;
	}, [flatList, searchParams]);

	const expandedRowKeys = useMemo(
		() => userExpandedRowKeys ?? (flatList.length > 0 ? flatList.filter(i => !i.pid).map(i => i.id) : []),
		[userExpandedRowKeys, flatList],
	);

	const refreshTable = () => {
		queryClient.invalidateQueries({ queryKey: ["permissions-tree"] });
	};

	const allKeys = useMemo(
		() => traverseTreeValues<UserCenterService.PermissionItem, number>(
			handleTree(
				flatList.map(item => ({ ...item, parentId: item.pid ?? 0 })),
				"id",
				"parentId",
			),
			n => n.id,
		),
		[flatList],
	);

	const handleDelete = async (id: number) => {
		await removeMutation.mutateAsync({ id });
		refreshTable();
		window.$message?.success(t("common.deleteSuccess"));
	};

	const handleBatchDelete = async () => {
		if (selectedRowKeys.length === 0) {
			return;
		}
		const ids = selectedRowKeys.map(k => Number(k)).filter(n => !Number.isNaN(n));
		const builtInIds = new Set(flatList.filter(p => p.isBuiltIn).map(p => p.id));
		const removable = ids.filter(id => !builtInIds.has(id));
		if (removable.length === 0) {
			window.$message?.warning(t("system.permission.cannotDeleteBuiltIn"));
			return;
		}
		await Promise.all(removable.map(id => removeMutation.mutateAsync({ id })));
		window.$message?.success(t("common.deleteSuccess"));
		setSelectedRowKeys([]);
		refreshTable();
	};

	const openAdd = (parent?: UserCenterService.PermissionItem) =>
		setDetail({
			open: true,
			title: parent ? t("system.permission.addChildPermission") : t("system.permission.addPermission"),
			data: parent ? { pid: parent.id, type: parent.type, scope: parent.scope } : { type: "menu", scope: "menu" },
		});

	const openEdit = async (record: UserCenterService.PermissionItem) => {
		const hideLoading = window.$message?.loading(t("common.loading"), 0);
		try {
			const res = await getPermissionByIdUsingGET({ id: record.id });
			hideLoading?.();
			setDetail({ open: true, title: t("system.permission.editPermission"), data: res.data ?? {} });
		}
		catch {
			hideLoading?.();
		}
	};

	const onCloseChange = () => setDetail(prev => ({ ...prev, open: false, data: {} }));

	const expandAll = () => setUserExpandedRowKeys(allKeys);
	const collapseAll = () => setUserExpandedRowKeys([]);

	const columns: ProColumns<UserCenterService.PermissionItem>[] = [
		...getColumns(t),
		{
			title: t("common.action"),
			valueType: "option",
			key: "option",
			width: 180,
			fixed: "right",
			render: (_, record) => {
				const isLeafButton = record.type === "button";
				return [
					!isLeafButton && (
						<BasicButton key="add" type="link" size="small" onClick={() => openAdd(record)}>
							{t("system.permission.addChildPermission")}
						</BasicButton>
					),
					<BasicButton key="edit" type="link" size="small" onClick={() => openEdit(record)}>
						{t("common.edit")}
					</BasicButton>,
					<Popconfirm
						key="delete"
						disabled={record.isBuiltIn}
						title={
							record.children && record.children.length > 0
								? t("system.permission.willDeleteWithChildren")
								: t("common.confirmDelete")
						}
						onConfirm={() => handleDelete(record.id)}
						okText={t("common.confirm")}
						cancelText={t("common.cancel")}
					>
						<BasicButton type="link" size="small" danger disabled={record.isBuiltIn}>
							{t("common.delete")}
						</BasicButton>
					</Popconfirm>,
				];
			},
		},
	];

	return (
		<BasicContent className="h-full">
			<BasicTable<UserCenterService.PermissionItem>
				columns={columns}
				actionRef={actionRef}
				rowKey="id"
				search={{ labelWidth: "auto", defaultCollapsed: false }}
				onSubmit={values => setSearchParams(values)}
				onReset={() => setSearchParams({})}
				pagination={false}
				dataSource={treeData}
				loading={isLoading}
				expandable={{
					expandedRowKeys,
					onExpandedRowsChange: keys => setUserExpandedRowKeys(keys),
					indentSize: 24,
				}}
				rowSelection={{
					selectedRowKeys,
					onChange: keys => setSelectedRowKeys(keys),
					checkStrictly: false,
					getCheckboxProps: record => ({ disabled: record.isBuiltIn }),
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
							title={t("system.permission.willBatchDelete", { count: selectedRowKeys.length })}
							onConfirm={handleBatchDelete}
							okText={t("common.confirm")}
							cancelText={t("common.cancel")}
						>
							<Button danger icon={<DeleteOutlined />} size="small">
								{t("common.batchDelete")}
							</Button>
						</Popconfirm>
					</Space>
				)}
				headerTitle={(
					<span className="font-semibold">{t("common.menu.permission")}</span>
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
						key="add"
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
				flatList={flatList}
				detailData={detail.data}
				onCloseChange={onCloseChange}
				refreshTable={refreshTable}
			/>
		</BasicContent>
	);
}
