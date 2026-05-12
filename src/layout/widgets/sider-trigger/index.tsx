import { MenuFoldOutlined, MenuUnfoldOutlined } from "@ant-design/icons";

import { useTranslation } from "react-i18next";
import { BasicButton } from "@/components/basic-button";
import { usePreferences } from "@/hooks/use-preferences";

import { cn } from "@/utils/cn";

import { ELEMENT_ID_SIDEBAR, siderTriggerHeight } from "../../constants";

interface SiderTriggerProps {
	className?: string
}

export function SiderTrigger({ className }: SiderTriggerProps) {
	const { sidebarCollapsed, setPreferences, sidebarTheme } = usePreferences();
	const { t } = useTranslation();

	return (
		<BasicButton
			type="text"
			style={{
				boxShadow: "0px -3px 5px 0 rgb(29, 35, 41, 0.05)",
				height: siderTriggerHeight,
			}}
			icon={sidebarCollapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
			onClick={() => setPreferences("sidebarCollapsed", !sidebarCollapsed)}
			className={cn(
				"w-full rounded-none border-t",
				className,
				sidebarTheme === "dark" ? "border-t-[#303030]" : "border-t-colorBorderSecondary",
			)}
			aria-label={t("preferences.sidebar.collapsed")}
			aria-expanded={!sidebarCollapsed}
			aria-controls={ELEMENT_ID_SIDEBAR}
		/>

	);
}
