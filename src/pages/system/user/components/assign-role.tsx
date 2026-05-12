import { DrawerForm, ProFormCheckbox } from "@ant-design/pro-components";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Form } from "antd";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { listRolesUsingGET, setRolesByUserIdUsingPOST } from "@/api/user-center-service";

interface AssignRoleDrawerProps {
	open: boolean
	userId?: number
	currentRoleIds: number[]
	onClose: () => void
	refreshTable?: () => void
}

export function AssignRoleDrawer({ open, userId, currentRoleIds, onClose, refreshTable }: AssignRoleDrawerProps) {
	const { t } = useTranslation();
	const [form] = Form.useForm<{ roleIds: number[] }>();

	const { data: roleList = [] } = useQuery({
		queryKey: ["roles", "list"],
		queryFn: async () => (await listRolesUsingGET()).data ?? [],
		enabled: open,
		initialData: [],
	});

	const mutation = useMutation({ mutationFn: setRolesByUserIdUsingPOST });

	const onFinish = async (values: { roleIds: number[] }) => {
		if (!userId)
			return false;
		await mutation.mutateAsync({ userId, roleIds: values.roleIds ?? [] });
		window.$message?.success(t("common.updateSuccess"));
		refreshTable?.();
		return true;
	};

	useEffect(() => {
		if (open) {
			form.resetFields();
			form.setFieldsValue({ roleIds: currentRoleIds });
		}
	}, [open, currentRoleIds]);

	return (
		<DrawerForm
			title={t("system.user.assignRoles")}
			open={open}
			onOpenChange={(visible) => {
				if (!visible)
					onClose();
			}}
			width={480}
			form={form}
			drawerProps={{ destroyOnHidden: true, maskClosable: false }}
			onFinish={onFinish}
		>
			<Form.Item
				name="roleIds"
				label={t("system.role.name")}
			>
				<ProFormCheckbox.Group
					options={roleList.map(r => ({ label: r.name, value: r.id }))}
				/>
			</Form.Item>
		</DrawerForm>
	);
}
