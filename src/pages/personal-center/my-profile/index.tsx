import {
	ProForm,
	ProFormDatePicker,
	ProFormRadio,
	ProFormText,
	ProFormTextArea,
} from "@ant-design/pro-components";
import { useMutation } from "@tanstack/react-query";
import { Card, Form, Input, Space, Tag } from "antd";
import { useTranslation } from "react-i18next";
import { updateMeUsingPOST } from "@/api/user-center-service";

import { BasicContent } from "@/components/basic-content";
import { FormAvatarItem } from "@/components/basic-form";
import { useUserStore } from "@/store/user";

export default function Profile() {
	const { t } = useTranslation();
	const currentUser = useUserStore();
	const mutation = useMutation({ mutationFn: updateMeUsingPOST });

	const getAvatarURL = () => {
		if (currentUser?.avatar) {
			return currentUser.avatar;
		}
		return "https://avatar.vercel.sh/blur.svg?text=2";
	};

	const handleFinish = async (values: any) => {
		await mutation.mutateAsync({
			nickName: values.nickName,
			realName: values.realName,
			email: values.email,
			phone: values.phone,
			avatar: values.avatar,
			gender: values.gender,
			birthday: values.birthday,
		});
		window.$message?.success(t("common.updateSuccess"));
	};

	return (
		<BasicContent className="h-full">
			<div className="max-w-2xl mx-auto space-y-6">
				<Card title={t("common.menu.profile")}>
					<ProForm
						layout="vertical"
						onFinish={handleFinish}
						initialValues={{
							...currentUser,
							avatar: getAvatarURL(),
						}}
						requiredMark
						submitter={{
							searchConfig: { submitText: t("common.update") },
							resetButtonProps: false,
						}}
					>
						<Form.Item
							name="avatar"
							label={t("system.user.avatar")}
						>
							<FormAvatarItem />
						</Form.Item>
						<ProFormText
							name="username"
							label={t("system.user.username")}
							disabled
						/>
						<ProFormText
							name="realName"
							label={t("system.user.realName")}
						/>
						<ProFormText
							name="nickName"
							label={t("system.user.nickName")}
						/>
						<ProFormRadio.Group
							name="gender"
							label={t("system.user.gender")}
							options={[
								{ label: t("system.user.gender_male"), value: "male" },
								{ label: t("system.user.gender_female"), value: "female" },
								{ label: t("system.user.gender_unknown"), value: "unknown" },
							]}
							radioType="button"
						/>
						<ProFormDatePicker
							name="birthday"
							label={t("system.user.birthday")}
							fieldProps={{ format: "YYYY-MM-DD", style: { width: "100%" } }}
						/>
						<ProFormText
							name="email"
							label={t("system.user.email")}
							rules={[{ type: "email" }]}
						/>
						<ProFormText
							name="phone"
							label={t("system.user.phone")}
						>
							<Input type="tel" allowClear />
						</ProFormText>
						<ProFormTextArea
							allowClear
							name="description"
							label={t("common.remark")}
						/>
					</ProForm>
				</Card>
				{currentUser.organization && (
					<Card title={t("system.user.organization")}>
						<Space direction="vertical">
							<div className="text-base font-medium">{currentUser.organization.name}</div>
							<Space size={4} wrap>
								{currentUser.roles?.map(role => (
									<Tag key={role} color="blue">{role}</Tag>
								))}
							</Space>
						</Space>
					</Card>
				)}
			</div>
		</BasicContent>
	);
}
