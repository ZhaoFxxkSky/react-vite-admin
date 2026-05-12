import {
	DrawerForm,
	ProFormDigit,
	ProFormRadio,
	ProFormText,
	ProFormTextArea,
} from "@ant-design/pro-components";
import { useMutation } from "@tanstack/react-query";
import { Form, TreeSelect } from "antd";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import {
	saveOrganizationUsingPOST,
	updateOrganizationUsingPOST,
} from "@/api/user-center-service";
import { handleTree } from "@/utils/tree";

import { getTypeOptions } from "../constants";

interface DetailProps {
	title: React.ReactNode
	open: boolean
	flatList: UserCenterService.OrganizationItem[]
	detailData: Partial<UserCenterService.OrganizationItem>
	onCloseChange: () => void
	refreshTable?: () => void
}

export function Detail({ title, open, flatList, onCloseChange, detailData, refreshTable }: DetailProps) {
	const { t } = useTranslation();
	const [form] = Form.useForm<UserCenterService.OrganizationItem>();

	const isEdit = Boolean(detailData.id);

	const saveMutation = useMutation({ mutationFn: saveOrganizationUsingPOST });
	const updateMutation = useMutation({ mutationFn: updateOrganizationUsingPOST });

	const treeData = handleTree(
		flatList
			.filter(item => item.id !== detailData.id)
			.map(item => ({ ...item, parentId: item.parentId ?? 0, value: item.id, title: item.name })),
		"id",
		"parentId",
	);

	const onFinish = async (values: UserCenterService.OrganizationItem) => {
		const payload = {
			...values,
			parentId: values.parentId ?? undefined,
		};
		if (isEdit) {
			await updateMutation.mutateAsync({
				...payload,
				id: detailData.id!,
			});
			window.$message?.success(t("common.updateSuccess"));
		}
		else {
			await saveMutation.mutateAsync(payload);
			window.$message?.success(t("common.addSuccess"));
		}
		refreshTable?.();
		return true;
	};

	useEffect(() => {
		if (open) {
			form.resetFields();
			form.setFieldsValue({
				status: "active",
				type: "department",
				...detailData,
			});
		}
	}, [open]);

	return (
		<DrawerForm
			title={title}
			open={open}
			onOpenChange={(visible) => {
				if (!visible) {
					onCloseChange();
				}
			}}
			width={560}
			labelCol={{ flex: "100px" }}
			wrapperCol={{ flex: "auto" }}
			layout="horizontal"
			form={form}
			autoFocusFirstInput
			drawerProps={{ destroyOnHidden: true, maskClosable: false }}
			onFinish={onFinish}
		>
			<Form.Item
				name="parentId"
				label={t("system.organization.parent")}
			>
				<TreeSelect
					treeData={treeData as any}
					allowClear
					placeholder={t("system.permission.topLevel")}
					treeDefaultExpandAll
				/>
			</Form.Item>
			<ProFormText
				name="code"
				label={t("system.organization.code")}
				rules={[{ required: true, min: 1, max: 50 }]}
				disabled={isEdit}
			/>
			<ProFormText
				name="name"
				label={t("system.organization.name")}
				rules={[{ required: true, min: 1, max: 50 }]}
			/>
			<ProFormRadio.Group
				name="type"
				label={t("system.organization.type")}
				options={getTypeOptions(t)}
				radioType="button"
			/>
			<ProFormDigit
				name="leaderId"
				label={t("system.organization.leader")}
				fieldProps={{

				}}
			/>
			<ProFormText
				name="sortOrder"
				label={t("system.organization.sortOrder")}
			/>
			<ProFormRadio.Group
				name="status"
				label={t("common.status")}
				options={[
					{ label: t("system.role.status_active"), value: "active" },
					{ label: t("system.role.status_inactive"), value: "inactive" },
				]}
				radioType="button"
			/>
			<ProFormTextArea
				name="description"
				label={t("system.role.description")}
				fieldProps={{ rows: 2, maxLength: 500, showCount: true }}
			/>
		</DrawerForm>
	);
}
