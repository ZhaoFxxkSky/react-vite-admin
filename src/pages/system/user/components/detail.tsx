import {
	DrawerForm,
	ProFormDatePicker,
	ProFormRadio,
	ProFormSelect,
	ProFormSwitch,
	ProFormText,
} from "@ant-design/pro-components";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Form, TreeSelect } from "antd";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import {
	listOrganizationTreeUsingGET,
	listRolesUsingGET,
	saveUserUsingPOST,
	updateUserUsingPOST,
} from "@/api/user-center-service";

import { getGenderOptions, getStatusOptions } from "../constants";

interface DetailProps {
	title: React.ReactNode
	open: boolean
	detailData: Partial<UserCenterService.UserItem>
	onCloseChange: () => void
	refreshTable?: () => void
}

export function Detail({ title, open, onCloseChange, detailData, refreshTable }: DetailProps) {
	const { t } = useTranslation();
	const [form] = Form.useForm<UserCenterService.UserItem & { password?: string, roleIds?: number[] }>();

	const isEdit = Boolean(detailData.id);

	const { data: orgTree = [] } = useQuery({
		queryKey: ["organization-tree"],
		queryFn: async () => {
			const res = await listOrganizationTreeUsingGET();
			return res.data ?? [];
		},
		enabled: open,
	});

	const { data: roleList = [] } = useQuery({
		queryKey: ["roles-list"],
		queryFn: async () => {
			const res = await listRolesUsingGET({ status: "active" });
			return res.data ?? [];
		},
		enabled: open,
	});

	const saveMutation = useMutation({ mutationFn: saveUserUsingPOST });
	const updateMutation = useMutation({ mutationFn: updateUserUsingPOST });

	const onFinish = async (values: UserCenterService.UserItem & { password?: string, roleIds?: number[] }) => {
		if (isEdit) {
			const { password, roleIds, ...payload } = values;
			await updateMutation.mutateAsync({
				...payload,
				id: detailData.id!,
			});
			window.$message?.success(t("common.updateSuccess"));
		}
		else {
			const { roleIds, ...rest } = values;
			await saveMutation.mutateAsync({
				...rest,
				roleIds,
			} as UserCenterService.UserSaveRequest);
			window.$message?.success(t("common.addSuccess"));
		}
		refreshTable?.();
		return true;
	};

	useEffect(() => {
		if (open) {
			form.resetFields();
			form.setFieldsValue({
				gender: "unknown",
				status: "active",
				isSuperAdmin: false,
				...detailData,
				roleIds: detailData.roles?.map(r => r.id),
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
			drawerProps={{
				destroyOnHidden: true,
				maskClosable: false,
			}}
			onFinish={onFinish}
		>
			<ProFormText
				name="username"
				label={t("system.user.username")}
				rules={[{ required: true, min: 3, max: 50 }]}
				disabled={isEdit}
				placeholder="admin"
			/>
			{!isEdit && (
				<ProFormText.Password
					name="password"
					label={t("system.user.password")}
					rules={[{ required: true, min: 8, max: 100 }]}
					tooltip={t("system.user.passwordTip")}
				/>
			)}
			<ProFormText
				name="realName"
				label={t("system.user.realName")}
				rules={[{ max: 50 }]}
			/>
			<ProFormText
				name="nickName"
				label={t("system.user.nickName")}
				rules={[{ max: 50 }]}
			/>
			<ProFormText
				name="employeeNo"
				label={t("system.user.employeeNo")}
				rules={[{ max: 50 }]}
			/>
			<ProFormText
				name="jobTitle"
				label={t("system.user.jobTitle")}
				rules={[{ max: 50 }]}
			/>
			<Form.Item
				name="organizationId"
				label={t("system.user.organization")}
			>
				<TreeSelect
					treeData={orgTree as any}
					fieldNames={{ value: "id", label: "name", children: "children" }}
					treeDefaultExpandAll
					allowClear
					placeholder={t("form.pleaseSelect")}
					style={{ width: "100%" }}
				/>
			</Form.Item>
			<Form.Item
				name="extraOrgIds"
				label={t("system.user.extraOrganizations")}
			>
				<TreeSelect
					treeData={orgTree as any}
					fieldNames={{ value: "id", label: "name", children: "children" }}
					treeCheckable
					showCheckedStrategy={TreeSelect.SHOW_PARENT}
					treeDefaultExpandAll
					allowClear
					placeholder={t("form.pleaseSelect")}
					style={{ width: "100%" }}
				/>
			</Form.Item>
			{!isEdit && (
				<ProFormSelect
					name="roleIds"
					label={t("system.user.role")}
					mode="multiple"
					allowClear
					options={roleList.map(r => ({ label: r.name, value: r.id }))}
					fieldProps={{ placeholder: t("form.pleaseSelect") }}
				/>
			)}
			<ProFormText
				name="email"
				label={t("system.user.email")}
				rules={[{ type: "email" }]}
			/>
			<ProFormText
				name="phone"
				label={t("system.user.phone")}
			/>
			<ProFormText
				name="avatar"
				label={t("system.user.avatar")}
				rules={[{ max: 500 }]}
			/>
			<ProFormDatePicker
				name="birthday"
				label={t("system.user.birthday")}
				fieldProps={{ format: "YYYY-MM-DD", style: { width: "100%" } }}
			/>
			<ProFormRadio.Group
				name="gender"
				label={t("system.user.gender")}
				options={getGenderOptions(t)}
				radioType="button"
			/>
			<ProFormSwitch
				name="isSuperAdmin"
				label={t("system.user.isSuperAdmin")}
			/>
			<ProFormRadio.Group
				name="status"
				label={t("common.status")}
				options={getStatusOptions(t)}
				radioType="button"
			/>
		</DrawerForm>
	);
}
