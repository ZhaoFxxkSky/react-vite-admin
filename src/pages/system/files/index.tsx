import type { ActionType, ProColumns } from "@ant-design/pro-components";

import { useMutation } from "@tanstack/react-query";
import { Button, Popconfirm, Upload } from "antd";
import { useRef } from "react";
import { useTranslation } from "react-i18next";
import {
	downloadFileUsingGET,
	listFilesByPageUsingPOST,
	removeFileUsingPOST,
	uploadFileUsingPOST,
} from "@/api/user-center-service";

import { BasicButton } from "@/components/basic-button";
import { BasicContent } from "@/components/basic-content";
import { BasicTable } from "@/components/basic-table";

export default function Files() {
	const { t } = useTranslation();
	const actionRef = useRef<ActionType>(null);

	const removeMutation = useMutation({ mutationFn: removeFileUsingPOST });

	const refreshTable = () => actionRef.current?.reload();

	const handleDelete = async (id: number) => {
		await removeMutation.mutateAsync({ id });
		window.$message?.success(t("common.deleteSuccess"));
		refreshTable();
	};

	const handleDownload = async (record: UserCenterService.FileItem) => {
		try {
			const blob = await downloadFileUsingGET({ id: record.id });
			const url = window.URL.createObjectURL(blob);
			const a = document.createElement("a");
			a.href = url;
			a.download = record.originalName || record.name;
			document.body.appendChild(a);
			a.click();
			a.remove();
			window.URL.revokeObjectURL(url);
		}
		catch {
			window.$message?.error(t("common.downloadFailed"));
		}
	};

	const columns: ProColumns<UserCenterService.FileItem>[] = [
		{
			title: t("system.files.name"),
			dataIndex: "originalName",
			width: 200,
			ellipsis: true,
			search: false,
		},
		{
			title: t("system.files.mimeType"),
			dataIndex: "mimeType",
			width: 160,
			ellipsis: true,
			search: false,
		},
		{
			title: t("system.files.size"),
			dataIndex: "size",
			width: 100,
			search: false,
			render: (_, record) => {
				const val = record.size ?? 0;
				if (!val)
					return "-";
				if (val < 1024)
					return `${val} B`;
				if (val < 1024 * 1024)
					return `${(val / 1024).toFixed(2)} KB`;
				return `${(val / (1024 * 1024)).toFixed(2)} MB`;
			},
		},
		{
			title: t("system.files.extension"),
			dataIndex: "extension",
			width: 80,
			search: false,
		},
		{
			title: t("system.files.bucket"),
			dataIndex: "bucket",
			width: 120,
			search: false,
		},
		{
			title: t("system.files.uploader"),
			dataIndex: "uploaderName",
			width: 120,
			search: false,
		},
		{
			title: t("common.createTime"),
			dataIndex: "createTime",
			valueType: "dateTime",
			width: 180,
			search: false,
		},
		{
			title: t("common.action"),
			valueType: "option",
			key: "option",
			width: 160,
			fixed: "right",
			render: (_, record) => [
				<BasicButton key="download" type="link" size="small" onClick={() => handleDownload(record)}>
					{t("common.download")}
				</BasicButton>,
				<Popconfirm
					key="delete"
					title={t("common.confirmDelete")}
					onConfirm={() => handleDelete(record.id)}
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
			<BasicTable<UserCenterService.FileItem>
				columns={columns}
				actionRef={actionRef}
				rowKey="id"
				request={async (params) => {
					const response = await listFilesByPageUsingPOST({
						current: params.current,
						pageSize: params.pageSize,
					});
					return {
						data: response.data?.list ?? [],
						total: response.data?.total ?? 0,
						success: response.success,
					};
				}}
				headerTitle={t("common.menu.files")}
				toolBarRender={() => [
					<Upload
						key="upload"
						showUploadList={false}
						customRequest={async ({ file }) => {
							try {
								await uploadFileUsingPOST(file as File);
								window.$message?.success(t("common.uploadSuccess"));
								refreshTable();
							}
							catch {
								window.$message?.error(t("common.uploadFailed"));
							}
						}}
					>
						<Button type="primary">{t("common.upload")}</Button>
					</Upload>,
				]}
			/>
		</BasicContent>
	);
}
