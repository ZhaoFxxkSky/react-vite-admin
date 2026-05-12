import { DrawerForm, ProFormText } from "@ant-design/pro-components";
import { useMutation } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { resetPasswordByIdUsingPOST } from "@/api/user-center-service";

interface ResetPasswordDrawerProps {
	open: boolean
	userId?: number
	onClose: () => void
}

export function ResetPasswordDrawer({ open, userId, onClose }: ResetPasswordDrawerProps) {
	const { t } = useTranslation();
	const [result, setResult] = useState<{ tempPassword?: string } | null>(null);

	const mutation = useMutation({ mutationFn: resetPasswordByIdUsingPOST });

	const onFinish = async (values: { newPassword: string }) => {
		if (!userId)
			return false;
		const res = await mutation.mutateAsync({
			id: userId,
			newPassword: values.newPassword,
		});
		window.$message?.success(t("common.updateSuccess"));
		const data = res.data as { tempPassword?: string } | undefined;
		if (data?.tempPassword) {
			setResult({ tempPassword: data.tempPassword });
		}
		return true;
	};

	useEffect(() => {
		if (open) {
			setResult(null);
		}
	}, [open]);

	return (
		<DrawerForm
			title={t("system.user.resetPasswordTitle")}
			open={open}
			onOpenChange={(visible) => {
				if (!visible)
					onClose();
			}}
			width={480}
			drawerProps={{ destroyOnHidden: true, maskClosable: false }}
			onFinish={onFinish}
		>
			<ProFormText.Password
				name="newPassword"
				label={t("system.user.password")}
				rules={[{ required: true, min: 8, max: 100 }]}
			/>
			{result?.tempPassword && (
				<div className="text-green-600 font-mono bg-green-50 px-3 py-2 rounded border border-green-200">
					{result.tempPassword}
				</div>
			)}
		</DrawerForm>
	);
}
