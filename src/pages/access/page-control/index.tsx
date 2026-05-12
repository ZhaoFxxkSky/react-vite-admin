import type { LoginInfo } from "@/api/user";

import type { AccessMode } from "@/store/preferences/types";
import { Alert, Button, Card, Radio } from "antd";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { BasicContent } from "@/components/basic-content";
import { AccessControlRoles } from "@/hooks/use-access";
import { usePreferences } from "@/hooks/use-preferences";
import { useAuthStore } from "@/store/auth";
import { useUserStore } from "@/store/user";

const accounts: Record<string, LoginInfo> = {
	[AccessControlRoles.admin]: {
		password: "123456789admin",
		username: AccessControlRoles.admin,
	},
	[AccessControlRoles.common]: {
		password: "123456789admin",
		username: AccessControlRoles.common,
	},
};

export default function PageControl() {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const { accessMode, setPreferences } = usePreferences();
	const { roles: userRoles } = useUserStore();
	const resetAllStores = useAuthStore(state => state.reset);
	const authLogin = useAuthStore(state => state.login);

	function roleButtonType(role: string) {
		return userRoles.includes(role) ? "primary" : "default";
	}

	function changeAccount(role: string) {
		if (userRoles.includes(role)) {
			return;
		}

		const account = accounts[role];
		resetAllStores();
		if (account) {
			authLogin(account).then(() => {
				navigate(0);
			});
		}
	}

	function handleAccessModeChange(mode: AccessMode) {
		setPreferences({ accessMode: mode });
		resetAllStores();
		authLogin(accounts.admin).then(() => {
			setTimeout(() => {
				navigate(0);
			}, 150);
		});
	}

	return (
		<BasicContent className="flex flex-col gap-4">
			<Alert type="info" title={t("access.pageControl.alertMessage")} description={t("access.pageControl.alertDescription")}></Alert>
			<Card title={t("access.pageControl.cardTitle")}>
				<div className="flex items-center gap-4">
					{t("access.pageControl.currentPermissionMode")}
					<Radio.Group
						value={accessMode}
						onChange={e => handleAccessModeChange(e.target.value)}
					>
						<Radio.Button value="frontend">{t("access.pageControl.frontendControl")}</Radio.Button>
						<Radio.Button value="backend">{t("access.pageControl.backendControl")}</Radio.Button>
						<Radio.Button value="mixed">{t("access.pageControl.mixedControl")}</Radio.Button>
					</Radio.Group>
				</div>
			</Card>
			<Card title={t("access.pageControl.accountSwitching")}>
				<div className="flex gap-4">
					<Button type={roleButtonType(AccessControlRoles.admin)} onClick={() => changeAccount(AccessControlRoles.admin)}>
						{t("access.pageControl.switchAdmin")}
					</Button>
					<Button type={roleButtonType(AccessControlRoles.common)} onClick={() => changeAccount(AccessControlRoles.common)}>
						{t("access.pageControl.switchCommon")}
					</Button>
				</div>
			</Card>
		</BasicContent>
	);
}
