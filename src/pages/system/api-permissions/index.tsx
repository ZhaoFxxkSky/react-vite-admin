import type { ActionType, ProColumns } from "@ant-design/pro-components";

import { DeleteOutlined, ReloadOutlined, ScanOutlined } from "@ant-design/icons";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button, Popconfirm, Space, Switch, Tag, Tooltip } from "antd";
import { useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
	batchToggleApiPermissionsUsingPOST,
	cleanDisabledApiPermissionsUsingPOST,
	listApiPermissionTreeUsingGET,
	previewApiPermissionScanUsingGET,
	scanApiPermissionsUsingPOST,
	toggleApiPermissionUsingPOST,
} from "@/api/user-center-service";

import { BasicButton } from "@/components/basic-button";
import { BasicContent } from "@/components/basic-content";
import { BasicTable } from "@/components/basic-table";

interface ApiPermissionTreeNode {
	id: number
	name?: string
	code?: string
	method?: string
	path?: string
	description?: string
	enabled?: boolean
	nodeType: "module" | "category" | "permission"
	children?: ApiPermissionTreeNode[]
}

function transformModulesToTree(modules: UserCenterService.ApiPermissionModule[]): ApiPermissionTreeNode[] {
	let virtualId = -1;
	return modules.map(mod => ({
		id: virtualId--,
		name: mod.module,
		nodeType: "module" as const,
		children: mod.categories.map(cat => ({
			id: virtualId--,
			name: cat.category,
			nodeType: "category" as const,
			children: cat.permissions.map(perm => ({
				...perm,
				nodeType: "permission" as const,
			})) as ApiPermissionTreeNode[],
		})) as ApiPermissionTreeNode[],
	})) as ApiPermissionTreeNode[];
}

export default function ApiPermissions() {
	const { t } = useTranslation();
	const queryClient = useQueryClient();
	const actionRef = useRef<ActionType>(null);
	const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
	const [userExpandedRowKeys, setUserExpandedRowKeys] = useState<readonly React.Key[] | null>(null);

	const { data: modules = [], isLoading } = useQuery({
		queryKey: ["api-permissions", "tree"],
		queryFn: async () => {
			const response = await listApiPermissionTreeUsingGET();
			return response.data ?? [];
		},
	});

	const treeData = useMemo(() => transformModulesToTree(modules), [modules]);

	const expandedRowKeys = useMemo(
		() => userExpandedRowKeys ?? treeData.map(n => n.id),
		[userExpandedRowKeys, treeData],
	);

	const refreshTable = () => {
		queryClient.invalidateQueries({ queryKey: ["api-permissions", "tree"] });
	};

	const toggleMutation = useMutation({ mutationFn: toggleApiPermissionUsingPOST });
	const batchToggleMutation = useMutation({ mutationFn: batchToggleApiPermissionsUsingPOST });
	const scanMutation = useMutation({ mutationFn: scanApiPermissionsUsingPOST });
	const cleanMutation = useMutation({ mutationFn: cleanDisabledApiPermissionsUsingPOST });

	const handleToggle = async (record: ApiPermissionTreeNode) => {
		if (record.nodeType !== "permission")
			return;
		await toggleMutation.mutateAsync({ id: record.id, enabled: !record.enabled });
		window.$message?.success(t("common.updateSuccess"));
		refreshTable();
	};

	const handleBatchToggle = async (enabled: boolean) => {
		if (selectedRowKeys.length === 0)
			return;
		const ids = selectedRowKeys.map(k => Number(k)).filter(id => id > 0);
		if (ids.length === 0)
			return;
		await batchToggleMutation.mutateAsync({ ids, enabled });
		window.$message?.success(t("common.updateSuccess"));
		setSelectedRowKeys([]);
		refreshTable();
	};

	const handleScan = async () => {
		const preview = await previewApiPermissionScanUsingGET();
		const toAdd = preview.data?.toAdd?.length ?? 0;
		const toRemove = preview.data?.toRemove?.length ?? 0;
		if (toAdd === 0 && toRemove === 0) {
			window.$message?.info("No changes detected");
			return;
		}
		await scanMutation.mutateAsync();
		window.$message?.success(`Scan complete: ${toAdd} added, ${toRemove} removed`);
		refreshTable();
	};

	const handleClean = async () => {
		await cleanMutation.mutateAsync();
		window.$message?.success(t("common.deleteSuccess"));
		refreshTable();
	};

	const columns: ProColumns<ApiPermissionTreeNode>[] = [
		{
			dataIndex: "index",
			title: t("common.index"),
			valueType: "indexBorder",
			width: 60,
			search: false,
		},
		{
			title: t("system.permission.code"),
			dataIndex: "code",
			width: 200,
			ellipsis: true,
			search: false,
			render: (_, record) => (record.nodeType === "permission" ? record.code : "-"),
		},
		{
			title: t("system.permission.name"),
			dataIndex: "name",
			width: 160,
			ellipsis: true,
			search: false,
			render: (_, record) => record.name || "-",
		},
		{
			title: "Method",
			dataIndex: "method",
			width: 100,
			search: false,
			render: (_, record) => {
				if (record.nodeType !== "permission")
					return "-";
				return record.method ? <Tag color="blue">{record.method}</Tag> : "-";
			},
		},
		{
			title: "Path",
			dataIndex: "path",
			ellipsis: true,
			search: false,
			render: (_, record) => (record.nodeType === "permission" ? record.path : "-"),
		},
		{
			title: t("system.permission.description"),
			dataIndex: "description",
			ellipsis: true,
			search: false,
			render: (_, record) => (record.nodeType === "permission" ? record.description : "-"),
		},
		{
			title: t("common.status"),
			dataIndex: "enabled",
			width: 100,
			search: false,
			render: (_, record) => {
				if (record.nodeType !== "permission")
					return "-";
				return (
					<Switch
						checked={record.enabled}
						onChange={() => handleToggle(record)}
						size="small"
					/>
				);
			},
		},
		{
			title: t("common.action"),
			valueType: "option",
			key: "option",
			width: 100,
			fixed: "right",
			render: (_, record) => {
				if (record.nodeType !== "permission")
					return null;
				return [
					<BasicButton key="toggle" type="link" size="small" onClick={() => handleToggle(record)}>
						{record.enabled ? t("common.disabled") : t("common.enabled")}
					</BasicButton>,
				];
			},
		},
	];

	return (
		<BasicContent className="h-full">
			<BasicTable<ApiPermissionTreeNode>
				columns={columns}
				actionRef={actionRef}
				rowKey="id"
				search={false}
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
				}}
				tableAlertRender={({ selectedRowKeys: keys, onCleanSelected }) => (
					<Space size={16}>
						<span>{t("common.selectedItems", { count: keys.length })}</span>
						<a onClick={onCleanSelected}>{t("common.cancelSelection")}</a>
					</Space>
				)}
				tableAlertOptionRender={() => (
					<Space size={8}>
						<Button size="small" onClick={() => handleBatchToggle(true)}>
							{t("common.enabled")}
						</Button>
						<Button size="small" danger onClick={() => handleBatchToggle(false)}>
							{t("common.disabled")}
						</Button>
					</Space>
				)}
				headerTitle={t("common.menu.apiPermissions")}
				toolBarRender={() => [
					<Tooltip key="refresh" title={t("common.refresh")}>
						<Button icon={<ReloadOutlined />} onClick={refreshTable} />
					</Tooltip>,
					<Popconfirm
						key="clean"
						title="Clean disabled API permissions?"
						onConfirm={handleClean}
					>
						<Button icon={<DeleteOutlined />} danger>
							{t("common.delete")}
						</Button>
					</Popconfirm>,
					<Button
						key="scan"
						icon={<ScanOutlined />}
						type="primary"
						onClick={handleScan}
						loading={scanMutation.isPending}
					>
						Scan
					</Button>,
				]}
			/>
		</BasicContent>
	);
}
