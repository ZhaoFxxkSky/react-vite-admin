import type { ActionType, ProColumns, ProCoreActionType } from "@ant-design/pro-components";

import { PlusCircleOutlined } from "@ant-design/icons";
import { useMutation } from "@tanstack/react-query";
import { Button, Popconfirm, Space, Tag } from "antd";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
	changeStatusByIdUsingPOST,
	getUserByIdUsingGET,
	listUsersByPage,
	removeUserUsingPOST,
	unlockByIdUsingPOST,
} from "@/api/user-center-service";

import { BasicButton } from "@/components/basic-button";
import { BasicContent } from "@/components/basic-content";
import { BasicTable } from "@/components/basic-table";

import { AssignRoleDrawer } from "./components/assign-role";
import { Detail } from "./components/detail";
import { ResetPasswordDrawer } from "./components/reset-password";
import { getColumns } from "./constants";

interface DetailState {
	open: boolean
	title: string
	data: Partial<UserCenterService.UserItem>
}

export default function User() {
	const { t } = useTranslation();
	const actionRef = useRef<ActionType>(null);

	const [detail, setDetail] = useState<DetailState>({
		open: false,
		title: "",
		data: {},
	});
	const [assignRole, setAssignRole] = useState<{ open: boolean, userId?: number, currentRoleIds: number[] }>({
		open: false,
		currentRoleIds: [],
	});
	const [resetPassword, setResetPassword] = useState<{ open: boolean, userId?: number }>({
		open: false,
	});

	const removeMutation = useMutation({ mutationFn: removeUserUsingPOST });
	const changeStatusMutation = useMutation({ mutationFn: changeStatusByIdUsingPOST });
	const unlockMutation = useMutation({ mutationFn: unlockByIdUsingPOST });

	const refreshTable = () => actionRef.current?.reload();

	const handleDelete = async (id: number, action?: ProCoreActionType<object>) => {
		await removeMutation.mutateAsync({ id });
		await action?.reload?.();
		window.$message?.success(t("common.deleteSuccess"));
	};

	const handleChangeStatus = async (id: number, status: UserCenterService.UserStatus) => {
		await changeStatusMutation.mutateAsync({ id, status });
		window.$message?.success(t("common.updateSuccess"));
		refreshTable();
	};

	const handleUnlock = async (id: number) => {
		await unlockMutation.mutateAsync({ id });
		window.$message?.success(t("common.updateSuccess"));
		refreshTable();
	};

	const openAdd = () => setDetail({ open: true, title: t("system.user.addUser"), data: {} });
	const openEdit = async (record: UserCenterService.UserItem) => {
		const hideLoading = window.$message?.loading(t("common.loading"), 0);
		try {
			const res = await getUserByIdUsingGET({ id: record.id });
			hideLoading?.();
			setDetail({
				open: true,
				title: t("system.user.editUser"),
				data: res.data ?? {},
			});
		}
		catch {
			hideLoading?.();
		}
	};

	const openAssignRole = (record: UserCenterService.UserItem) => {
		setAssignRole({
			open: true,
			userId: record.id,
			currentRoleIds: record.roles?.map(r => r.id) ?? [],
		});
	};

	const openResetPassword = (record: UserCenterService.UserItem) => {
		setResetPassword({ open: true, userId: record.id });
	};

	const onCloseChange = () => setDetail(prev => ({ ...prev, open: false, data: {} }));

	const columns: ProColumns<UserCenterService.UserItem>[] = [
		...getColumns(t),
		{
			title: t("system.user.organization"),
			dataIndex: "organizationName",
			width: 140,
			ellipsis: true,
			search: false,
		},
		{
			title: t("system.user.role"),
			dataIndex: "roles",
			width: 200,
			ellipsis: true,
			search: false,
			render: (_, record) => (
				<Space size={4} wrap>
					{record.roles?.map(role => (
						<Tag key={role.id}>{role.name}</Tag>
					))}
				</Space>
			),
		},
		{
			title: t("system.user.lastLoginAt"),
			dataIndex: "lastLoginAt",
			valueType: "dateTime",
			width: 180,
			search: false,
		},
		{
			title: t("common.action"),
			valueType: "option",
			key: "option",
			width: 200,
			fixed: "right",
			render: (_, record, __, action) => [
				<BasicButton key="edit" type="link" size="small" onClick={() => openEdit(record)}>
					{t("common.edit")}
				</BasicButton>,
				<BasicButton key="roles" type="link" size="small" onClick={() => openAssignRole(record)}>
					{t("system.user.assignRoles")}
				</BasicButton>,
				<BasicButton key="resetPwd" type="link" size="small" onClick={() => openResetPassword(record)}>
					{t("system.user.resetPassword")}
				</BasicButton>,
				record.status === "locked" && (
					<Popconfirm
						key="unlock"
						title={t("system.user.unlock")}
						description={t("system.user.unlockConfirm")}
						onConfirm={() => handleUnlock(record.id)}
					>
						<BasicButton type="link" size="small">{t("system.user.unlock")}</BasicButton>
					</Popconfirm>
				),
				record.status === "active"
					? (
						<Popconfirm
							key="disable"
							title={t("common.tip")}
							description={t("common.tipMessage")}
							onConfirm={() => handleChangeStatus(record.id, "inactive")}
						>
							<BasicButton type="link" size="small" danger>{t("common.disabled")}</BasicButton>
						</Popconfirm>
					)
					: record.status === "inactive"
						? (
							<BasicButton key="enable" type="link" size="small" onClick={() => handleChangeStatus(record.id, "active")}>
								{t("common.enabled")}
							</BasicButton>
						)
						: null,
				<Popconfirm
					key="delete"
					title={t("common.confirmDelete")}
					onConfirm={() => handleDelete(record.id, action)}
					okText={t("common.confirm")}
					cancelText={t("common.cancel")}
				>
					<BasicButton type="link" size="small" danger>{t("common.delete")}</BasicButton>
				</Popconfirm>,
			],
		},
	];

	return (
		<BasicContent className="h-full">
			<BasicTable<UserCenterService.UserItem>
				columns={columns}
				actionRef={actionRef}
				rowKey="id"
				request={async (params) => {
					const response = await listUsersByPage({
						current: params.current,
						pageSize: params.pageSize,
						keyword: (params as any).username || (params as any).keyword,
						status: (params as any).status,
						organizationId: (params as any).organizationId,
					});
					return {
						data: response.data?.list ?? [],
						total: response.data?.total ?? 0,
						success: response.success,
					};
				}}
				headerTitle={t("common.menu.user")}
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
			<AssignRoleDrawer
				open={assignRole.open}
				userId={assignRole.userId}
				currentRoleIds={assignRole.currentRoleIds}
				onClose={() => setAssignRole({ open: false, currentRoleIds: [] })}
				refreshTable={refreshTable}
			/>
			<ResetPasswordDrawer
				open={resetPassword.open}
				userId={resetPassword.userId}
				onClose={() => setResetPassword({ open: false })}
			/>
		</BasicContent>
	);
}
