import {
	DrawerForm,
	ProFormRadio,
	ProFormSelect,
	ProFormText,
	ProFormTextArea,
} from "@ant-design/pro-components";
import { useMutation } from "@tanstack/react-query";
import { Form } from "antd";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { saveRoleUsingPOST, updateRoleUsingPOST } from "@/api/user-center-service";

import { getStatusOptions, getTypeOptions } from "../constants";

interface DetailProps {
	title: React.ReactNode
	open: boolean
	detailData: Partial<UserCenterService.RoleItem>
	onCloseChange: () => void
	refreshTable?: () => void
}

export function Detail({ title, open, onCloseChange, detailData, refreshTable }: DetailProps) {
	const { t } = useTranslation();
	const [form] = Form.useForm<UserCenterService.RoleItem>();

	const isEdit = Boolean(detailData.id);

	const saveMutation = useMutation({ mutationFn: saveRoleUsingPOST });
	const updateMutation = useMutation({ mutationFn: updateRoleUsingPOST });

	const onFinish = async (values: UserCenterService.RoleItem) => {
		if (isEdit) {
			await updateMutation.mutateAsync({
				id: detailData.id!,
				name: values.name,
				description: values.description,
				status: values.status,
				level: values.level,
			});
			window.$message?.success(t("common.updateSuccess"));
		}
		else {
			await saveMutation.mutateAsync({
				name: values.name,
				code: values.code,
				description: values.description,
				type: values.type,
				level: values.level,
			});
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
				type: "custom",
				level: 1,
				...detailData,
			});
		}
	}, [open, detailData]);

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
			<ProFormText
				name="name"
				label={t("system.role.name")}
				rules={[{ required: true, min: 1, max: 50 }]}
			/>
			<ProFormText
				name="code"
				label={t("system.role.id")}
				rules={[{ required: true, min: 1, max: 50 }]}
				disabled={isEdit}
			/>
			{!isEdit && (
				<ProFormSelect
					name="type"
					label={t("system.role.type")}
					options={getTypeOptions(t)}
				/>
			)}
			{isEdit && (
				<ProFormRadio.Group
					name="status"
					label={t("common.status")}
					options={getStatusOptions(t)}
					radioType="button"
				/>
			)}
			<ProFormText
				name="level"
				label={t("system.role.level")}
				rules={[{ required: true }]}
				fieldProps={{ type: "number" }}
			/>
			<ProFormTextArea
				name="description"
				label={t("system.role.description")}
				fieldProps={{ rows: 2, maxLength: 500, showCount: true }}
			/>
		</DrawerForm>
	);
}
