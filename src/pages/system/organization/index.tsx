import type { ActionType, ProCoreActionType } from "@ant-design/pro-components";

import {
	ExpandAltOutlined,
	PlusCircleOutlined,
	PlusOutlined,
	ReloadOutlined,
	ShrinkOutlined,
} from "@ant-design/icons";
import { useMutation } from "@tanstack/react-query";
import { Button, Popconfirm, Tooltip } from "antd";
import { useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
	getOrganizationByIdUsingGET,
	listOrganizationTreeUsingGET,
	removeOrganizationUsingPOST,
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
	data: Partial<UserCenterService.OrganizationItem>
}

export default function Organization() {
	const { t } = useTranslation();
	const actionRef = useRef<ActionType>(null);

	const [detail, setDetail] = useState<DetailState>({ open: false, title: "", data: {} });
	const [flatList, setFlatList] = useState<UserCenterService.OrganizationItem[]>([]);
	const [expandedRowKeys, setExpandedRowKeys] = useState<readonly React.Key[]>([]);

	const removeMutation = useMutation({ mutationFn: removeOrganizationUsingPOST });

	const refreshTable = () => actionRef.current?.reload();

	const allKeys = useMemo(
		() => traverseTreeValues<UserCenterService.OrganizationItem, number>(
			handleTree(
				flatList.map(item => ({ ...item, parentId: item.parentId ?? 0 })),
				"id",
				"parentId",
			),
			n => n.id,
		),
		[flatList],
	);

	const handleDelete = async (id: number, action?: ProCoreActionType<object>) => {
		await removeMutation.mutateAsync({ id });
		await action?.reload?.();
		window.$message?.success(t("common.deleteSuccess"));
	};

	const openAdd = (parent?: UserCenterService.OrganizationItem) =>
		setDetail({
			open: true,
			title: parent ? t("system.organization.addChildOrganization") : t("system.organization.addOrganization"),
			data: parent ? { parentId: parent.id } : {},
		});

	const openEdit = async (record: UserCenterService.OrganizationItem) => {
		const hideLoading = window.$message?.loading(t("common.loading"), 0);
		try {
			const res = await getOrganizationByIdUsingGET({ id: record.id });
			hideLoading?.();
			setDetail({ open: true, title: t("system.organization.editOrganization"), data: res.data ?? {} });
		}
		catch {
			hideLoading?.();
		}
	};

	const onCloseChange = () => setDetail(prev => ({ ...prev, open: false, data: {} }));

	const expandAll = () => setExpandedRowKeys(allKeys);
	const collapseAll = () => setExpandedRowKeys([]);

	const columns = [
		...getColumns(t),
		{
			title: t("common.action"),
			valueType: "option" as const,
			key: "option",
			width: 180,
			fixed: "right" as const,
			render: (_: any, record: UserCenterService.OrganizationItem, __: any, action: ProCoreActionType<any>) => [
				<Tooltip key="add" title={t("system.organization.addChildOrganization")}>
					<BasicButton
						type="link"
						size="small"
						icon={<PlusOutlined />}
						onClick={() => openAdd(record)}
					/>
				</Tooltip>,
				<BasicButton key="edit" type="link" size="small" onClick={() => openEdit(record)}>
					{t("common.edit")}
				</BasicButton>,
				<Popconfirm
					key="delete"
					title={
						record.children && record.children.length > 0
							? t("system.organization.willDeleteWithChildren")
							: t("common.confirmDelete")
					}
					onConfirm={() => handleDelete(record.id, action)}
					okText={t("common.confirm")}
					cancelText={t("common.cancel")}
				>
					<BasicButton type="link" size="small" danger>
						{t("common.delete")}
					</BasicButton>
				</Popconfirm>,
			],
		},
	];

	return (
		<BasicContent className="h-full">
			<BasicTable<UserCenterService.OrganizationItem>
				columns={columns}
				actionRef={actionRef}
				rowKey="id"
				search={{ labelWidth: "auto", defaultCollapsed: true }}
				request={async () => {
					const response = await listOrganizationTreeUsingGET();
					const list = response.data ?? [];
					setFlatList(list);
					if (expandedRowKeys.length === 0) {
						setExpandedRowKeys(list.filter(i => !i.parentId).map(i => i.id));
					}
					const tree = list;
					return {
						data: tree,
						total: list.length,
						success: response.success,
					};
				}}
				expandable={{
					expandedRowKeys,
					onExpandedRowsChange: keys => setExpandedRowKeys(keys),
				}}
				headerTitle={(
					<span className="font-semibold">{t("common.menu.organization")}</span>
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
