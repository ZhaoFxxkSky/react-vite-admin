import type { ActionType, ProColumns } from "@ant-design/pro-components";

import { useMutation } from "@tanstack/react-query";
import { Button, Popconfirm } from "antd";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
	kickSessionUsingPOST,
	listOnlineSessionsByPageUsingGET,
	logoutAllSessionsUsingPOST,
} from "@/api/user-center-service";

import { BasicButton } from "@/components/basic-button";
import { BasicContent } from "@/components/basic-content";
import { BasicTable } from "@/components/basic-table";
import { getColumns } from "./constants";

export default function Sessions() {
	const { t } = useTranslation();
	const actionRef = useRef<ActionType>(null);
	const [currentSessionDetail, setCurrentSessionDetail] = useState<UserCenterService.SessionItem | null>(null);

	const kickMutation = useMutation({ mutationFn: kickSessionUsingPOST });
	const logoutAllMutation = useMutation({ mutationFn: logoutAllSessionsUsingPOST });

	const refreshTable = () => actionRef.current?.reload();

	const handleKick = async (record: UserCenterService.SessionItem) => {
		await kickMutation.mutateAsync({
			userId: record.userId,
			refreshToken: record.refreshToken,
		});
		window.$message?.success(t("common.operationSuccess"));
		refreshTable();
	};

	const handleLogoutAll = async () => {
		await logoutAllMutation.mutateAsync();
		window.$message?.success(t("common.operationSuccess"));
		refreshTable();
	};

	const columns: ProColumns<UserCenterService.SessionItem>[] = [
		...getColumns(t),
		{
			title: t("common.action"),
			valueType: "option",
			key: "option",
			width: 120,
			fixed: "right",
			render: (_, record) => [
				!record.current && (
					<Popconfirm
						key="kick"
						title={t("system.sessions.kickConfirm")}
						onConfirm={() => handleKick(record)}
					>
						<BasicButton type="link" size="small" danger>
							{t("system.sessions.kick")}
						</BasicButton>
					</Popconfirm>
				),
			],
		},
	];

	return (
		<BasicContent className="h-full">
			<BasicTable<UserCenterService.SessionItem>
				columns={columns}
				actionRef={actionRef}
				rowKey="refreshToken"
				request={async (params) => {
					const response = await listOnlineSessionsByPageUsingGET({
						current: params.current,
						pageSize: params.pageSize,
						keyword: (params as any).keyword,
					});
					return {
						data: response.data?.list ?? [],
						total: response.data?.total ?? 0,
						success: response.success,
					};
				}}
				headerTitle={t("common.menu.sessions")}
				toolBarRender={() => [
					<Popconfirm
						key="logoutAll"
						title={t("system.sessions.logoutAllConfirm")}
						onConfirm={handleLogoutAll}
					>
						<Button danger>{t("system.sessions.logoutAll")}</Button>
					</Popconfirm>,
				]}
			/>
		</BasicContent>
	);
}
