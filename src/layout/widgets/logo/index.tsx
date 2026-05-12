import { Typography } from "antd";

import { clsx } from "clsx";
import { useNavigate } from "react-router";
import logo from "@/assets/svg/logo.svg?url";

import { useAccessStore } from "@/store/access";
import { headerHeight } from "../../constants";

const { Title } = Typography;

export interface LogoProps {
	sidebarCollapsed: boolean
	className?: string
}

/**
 * @zh 高度 48px
 * @en The height is 48px
 */
export function Logo({ sidebarCollapsed, className }: LogoProps) {
	const navigate = useNavigate();
	const homePath = useAccessStore(state => state.homePath);
	const appTitle = import.meta.env.VITE_GLOB_APP_TITLE;

	return (
		<div
			style={{ height: headerHeight }}
			className={clsx(
				"flex items-center justify-center gap-2 cursor-pointer mr-8",
				className,
			)}
			onClick={() => navigate(homePath)}
			aria-label={appTitle}
		>
			<img
				src={logo}
				alt=""
				aria-hidden="true"
				width={32}
				height={32}
			/>

			<Title
				level={1}
				className={clsx("text-sm m-0", { hidden: sidebarCollapsed })}
				ellipsis
			>
				{appTitle}
			</Title>

		</div>
	);
}
