import { Icon as IconifyIcon } from "@iconify/react";
import clsx from "clsx";

interface IconProps {
	name?: string
	size?: string | number
	className?: string
}

export function Icon({ name, size = "1em", className }: IconProps) {
	if (!name)
		return null;

	return (
		<span
			className={clsx(className, "anticon")}
		>
			<IconifyIcon
				icon={name}
				width={size}
				height={size}
				aria-hidden
			/>
		</span>
	);
}
