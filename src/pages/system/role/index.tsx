import type { ActionType, ProColumns, ProCoreActionType } from "@ant-design/pro-components";

import { PlusCircleOutlined } from "@ant-design/icons";
import { useMutation } from "@tanstack/react-query";
import { Button, Popconfirm } from "antd";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
	getRoleByIdUsingGET,
	listRolesByPageUsingPOST,
	removeRoleUsingPOST,
} from "@/api/user-center-service";

import { BasicButton } from "@/components/basic-button";
import { BasicContent } from "@/components/basic-content";
import { BasicTable } from "@/components/basic-table";

import { DataPermissionDrawer } from "./components/data-permission-drawer";
import { Detail } from "./components/detail";
import { MembersDrawer } from "./components/members-drawer";
import { RolePermissionDrawer } from "./components/role-permission-drawer";
import { getColumns } from "./constants";

interface DetailState {
	open: boolean
	title: string
	data: Partial<UserCenterService.RoleItem>
}

export default function Role() {
	const { t } = useTranslation();
	const actionRef = useRef<ActionType>(null);

	const [detail, setDetail] = useState<DetailState>({ open: false, title: "", data: {} });
	const [members, setMembers] = useState<{ open: boolean, roleId?: number, roleName?: string }>({ open: false });
	const [rolePermissions, setRolePermissions] = useState<{ open: boolean, roleId?: number, roleName?: string }>({ open: false });
	const [dataPermission, setDataPermission] = useState<{ open: boolean, roleId?: number, roleName?: string }>({ open: false });

	const removeMutation = useMutation({ mutationFn: removeRoleUsingPOST });

	const refreshTable = () => actionRef.current?.reload();

	const handleDelete = async (id: number, action?: ProCoreActionType<object>) => {
		await removeMutation.mutateAsync({ id });
		await action?.reload?.();
		window.$message?.success(t("common.deleteSuccess"));
	};

	const openAdd = () => setDetail({ open: true, title: t("system.role.addRole"), data: {} });

	const openEdit = async (record: UserCenterService.RoleItem) => {
		const hideLoading = window.$message?.loading(t("common.loading"), 0);
		try {
			const [detailRes] = await Promise.all([
				getRoleByIdUsingGET({ id: record.id }),
			]);
			hideLoading?.();
			setDetail({
				open: true,
				title: t("system.role.editRole"),
				data: { ...(detailRes.data ?? {}) },
			});
		}
		catch {
			hideLoading?.();
		}
	};

	const openMembers = (record: UserCenterService.RoleItem) => {
		setMembers({ open: true, roleId: record.id, roleName: record.name });
	};

	const openRolePermissions = (record: UserCenterService.RoleItem) => {
		setRolePermissions({ open: true, roleId: record.id, roleName: record.name });
	};

	const openDataPermission = (record: UserCenterService.RoleItem) => {
		setDataPermission({ open: true, roleId: record.id, roleName: record.name });
	};

	const onCloseChange = () => setDetail(prev => ({ ...prev, open: false, data: {} }));

	const columns: ProColumns<UserCenterService.RoleItem>[] = [
		...getColumns(t),
		{
			title: t("common.action"),
			valueType: "option",
			key: "option",
			width: 300,
			fixed: "right",
			render: (_, record, __, action) => [
				<BasicButton key="edit" type="link" size="small" onClick={() => openEdit(record)}>
					{t("common.edit")}
				</BasicButton>,
				<BasicButton key="members" type="link" size="small" onClick={() => openMembers(record)}>
					{t("system.role.members")}
				</BasicButton>,
				<BasicButton key="permissions" type="link" size="small" onClick={() => openRolePermissions(record)}>
					{t("system.role.assignPermission")}
				</BasicButton>,
				<BasicButton key="dataPermission" type="link" size="small" onClick={() => openDataPermission(record)}>
					{t("system.role.dataPermission")}
				</BasicButton>,
				<Popconfirm
					key="delete"
					title={t("common.confirmDelete")}
					onConfirm={() => handleDelete(record.id, action)}
					okText={t("common.confirm")}
					cancelText={t("common.cancel")}
					disabled={record.type === "system"}
				>
					<BasicButton type="link" size="small" danger disabled={record.type === "system"}>
						{t("common.delete")}
					</BasicButton>
				</Popconfirm>,
			],
		},
	];

	return (
		<BasicContent className="h-full">
			<BasicTable<UserCenterService.RoleItem>
				columns={columns}
				actionRef={actionRef}
				rowKey="id"
				request={async (params) => {
					const response = await listRolesByPageUsingPOST({
						current: params.current,
						pageSize: params.pageSize,
						type: (params as any).type,
						status: (params as any).status,
						keyword: (params as any).keyword || (params as any).name,
					});
					return {
						data: response.data?.list ?? [],
						total: response.data?.total ?? 0,
						success: response.success,
					};
				}}
				headerTitle={t("common.menu.role")}
				toolBarRender={() => [
					<Button
						key="add"
						icon={<PlusCircleOutlined />}
						type="primary"
						onClick={openAdd}
					>
						{t("common.add")}
					</Button>,
				]}
			/>
			<Detail
				title={detail.title}
				open={detail.open}
				detailData={detail.data}
				onCloseChange={onCloseChange}
				refreshTable={refreshTable}
			/>
			<MembersDrawer
				open={members.open}
				roleId={members.roleId}
				roleName={members.roleName}
				onClose={() => setMembers({ open: false })}
			/>
			<RolePermissionDrawer
				open={rolePermissions.open}
				roleId={rolePermissions.roleId}
				roleName={rolePermissions.roleName}
				onClose={() => setRolePermissions({ open: false })}
			/>
			<DataPermissionDrawer
				open={dataPermission.open}
				roleId={dataPermission.roleId}
				roleName={dataPermission.roleName}
				onClose={() => setDataPermission({ open: false })}
			/>
		</BasicContent>
	);
}
