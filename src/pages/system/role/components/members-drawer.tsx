import type { ActionType, ProColumns } from "@ant-design/pro-components";

import { PlusCircleOutlined } from "@ant-design/icons";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Button, Drawer, Popconfirm, Transfer } from "antd";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
	assignToUsersUsingPOST,
	listUsersByPage,
	listUsersByRoleIdUsingGET,
	revokeFromUsersUsingPOST,
} from "@/api/user-center-service";

import { BasicButton } from "@/components/basic-button";
import { BasicTable } from "@/components/basic-table";

interface MembersDrawerProps {
	open: boolean
	roleId?: number
	roleName?: string
	onClose: () => void
}

export function MembersDrawer({ open, roleId, roleName, onClose }: MembersDrawerProps) {
	const { t } = useTranslation();
	const actionRef = useRef<ActionType>(null);
	const [addOpen, setAddOpen] = useState(false);
	const [targetKeys, setTargetKeys] = useState<string[]>([]);

	const revokeMutation = useMutation({ mutationFn: revokeFromUsersUsingPOST });
	const assignMutation = useMutation({ mutationFn: assignToUsersUsingPOST });

	const { data: userList = [], isLoading } = useQuery({
		queryKey: ["role-users", roleId],
		queryFn: async () => {
			if (!roleId)
				return [];
			const res = await listUsersByRoleIdUsingGET({ roleId });
			return res.data?.list ?? [];
		},
		enabled: open && !!roleId,
		initialData: [],
	});

	const { data: allUsers = [] } = useQuery({
		queryKey: ["users", "all", addOpen],
		queryFn: async () => {
			const res = await listUsersByPage({ current: 1, pageSize: 9999 });
			return res.data?.list ?? [];
		},
		enabled: addOpen,
		initialData: [],
	});

	const handleRevoke = async (userId: number) => {
		if (!roleId)
			return;
		await revokeMutation.mutateAsync({ roleId, userIds: [userId] });
		window.$message?.success(t("common.updateSuccess"));
		actionRef.current?.reload();
	};

	const handleAdd = async () => {
		if (!roleId || targetKeys.length === 0)
			return;
		await assignMutation.mutateAsync({
			roleId,
			userIds: targetKeys.map(Number),
		});
		window.$message?.success(t("common.updateSuccess"));
		setAddOpen(false);
		setTargetKeys([]);
		actionRef.current?.reload();
	};

	const columns: ProColumns<UserCenterService.UserItem>[] = [
		{
			title: t("system.user.username"),
			dataIndex: "username",
			width: 140,
		},
		{
			title: t("system.user.realName"),
			dataIndex: "realName",
			width: 120,
		},
		{
			title: t("system.user.organization"),
			dataIndex: "organizationName",
			width: 140,
		},
		{
			title: t("common.status"),
			dataIndex: "status",
			width: 100,
			render: (_: any, record: UserCenterService.UserItem) => record.status || "-",
		},
		{
			title: t("common.action"),
			valueType: "option",
			key: "option",
			width: 100,
			render: (_: any, record: UserCenterService.UserItem) => [
				<Popconfirm
					key="remove"
					title={t("system.role.confirmRemoveMember")}
					onConfirm={() => handleRevoke(record.id)}
				>
					<BasicButton type="link" size="small" danger>
						{t("system.role.removeMember")}
					</BasicButton>
				</Popconfirm>,
			],
		},
	];

	const existingUserIds = new Set(userList.map(u => String(u.id)));
	const transferData = allUsers
		.filter(u => !existingUserIds.has(String(u.id)))
		.map(u => ({
			key: String(u.id),
			title: `${u.username}${u.realName ? ` (${u.realName})` : ""}`,
			description: u.organizationName || "",
		}));

	return (
		<>
			<Drawer
				title={`${roleName} - ${t("system.role.members")}`}
				open={open}
				width={720}
				onClose={onClose}
				destroyOnClose
			>
				<BasicTable<UserCenterService.UserItem>
					columns={columns}
					actionRef={actionRef}
					rowKey="id"
					dataSource={userList}
					loading={isLoading}
					search={false}
					toolBarRender={() => [
						<Button
							key="add"
							icon={<PlusCircleOutlined />}
							type="primary"
							onClick={() => setAddOpen(true)}
						>
							{t("system.role.addMember")}
						</Button>,
					]}
				/>
			</Drawer>

			<Drawer
				title={t("system.role.addMember")}
				open={addOpen}
				width={600}
				onClose={() => {
					setAddOpen(false);
					setTargetKeys([]);
				}}
				destroyOnClose
				footer={(
					<div className="flex justify-end gap-2">
						<Button onClick={() => setAddOpen(false)}>
							{t("common.cancel")}
						</Button>
						<Button
							type="primary"
							onClick={handleAdd}
							loading={assignMutation.isPending}
							disabled={targetKeys.length === 0}
						>
							{t("common.confirm")}
						</Button>
					</div>
				)}
			>
				<Transfer
					dataSource={transferData}
					titles={[t("system.role.availableUsers"), t("system.role.selectedUsers")]}
					targetKeys={targetKeys}
					onChange={(_targetKeys, _selectedKeys) => setTargetKeys(_targetKeys as string[])}
					render={item => item.title}
					listStyle={{ width: 250, height: 400 }}
					showSearch
					filterOption={(inputValue, item) =>
						item.title?.toLowerCase().includes(inputValue.toLowerCase())
						|| item.description?.toLowerCase().includes(inputValue.toLowerCase())}
				/>
			</Drawer>
		</>
	);
}
