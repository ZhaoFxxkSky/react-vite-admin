import { ProFormText } from "@ant-design/pro-components";
import { useMutation } from "@tanstack/react-query";
import { Button, Card, Form } from "antd";
import { useTranslation } from "react-i18next";
import { changePasswordUsingPOST } from "@/api/user-center-service";

import { BasicContent } from "@/components/basic-content";

export default function Security() {
	const { t } = useTranslation();
	const [form] = Form.useForm();
	const mutation = useMutation({ mutationFn: changePasswordUsingPOST });

	const onFinish = async (values: { oldPassword: string, newPassword: string, confirmPassword: string }) => {
		if (values.newPassword !== values.confirmPassword) {
			window.$message?.error(t("form.passwordMismatch"));
			return;
		}
		await mutation.mutateAsync({
			oldPassword: values.oldPassword,
			newPassword: values.newPassword,
		});
		window.$message?.success(t("common.updateSuccess"));
		form.resetFields();
	};

	return (
		<BasicContent className="h-full">
			<div className="max-w-2xl mx-auto space-y-6">
				<Card title={t("common.menu.security")}>
					<Form
						form={form}
						layout="vertical"
						onFinish={onFinish}
					>
						<ProFormText.Password
							name="oldPassword"
							label={t("authority.oldPassword")}
							rules={[{ required: true }]}
						/>
						<ProFormText.Password
							name="newPassword"
							label={t("authority.newPassword")}
							rules={[{ required: true, min: 8 }]}
						/>
						<ProFormText.Password
							name="confirmPassword"
							label={t("authority.confirmPassword")}
							rules={[{ required: true }]}
						/>
						<Form.Item>
							<Button type="primary" htmlType="submit">
								{t("common.update")}
							</Button>
						</Form.Item>
					</Form>
				</Card>
			</div>
		</BasicContent>
	);
}
