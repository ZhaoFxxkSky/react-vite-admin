import { Card, Typography } from "antd";
import { useTranslation } from "react-i18next";

import { BasicContent } from "@/components/basic-content";

export default function WorkspaceDashboard() {
	const { t } = useTranslation();

	return (
		<BasicContent className="h-full">
			<div className="p-6">
				<Typography.Title level={4}>{t("common.menu.workspaceDashboard")}</Typography.Title>
				<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
					<Card>
						<Typography.Text type="secondary">工作台</Typography.Text>
						<Typography.Title level={3} className="mt-2">Dashboard</Typography.Title>
					</Card>
				</div>
			</div>
		</BasicContent>
	);
}
