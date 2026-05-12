import type { IconifyJSON } from "@iconify-json/carbon";
import iconsDataRaw from "@iconify-json/carbon/icons.json";

const iconsData = iconsDataRaw as IconifyJSON;

const DEFAULT_W = iconsData.width ?? 32;
const DEFAULT_H = iconsData.height ?? 32;

export interface CarbonIconData {
	body: string
	width: number
	height: number
}

/** 解析图标 name(支持 alias) */
function resolveIcon(name: string): CarbonIconData | null {
	if (!name)
		return null;
	const normalized = name.startsWith("carbon:") ? name.slice("carbon:".length) : name;
	const direct = iconsData.icons?.[normalized];
	if (direct) {
		return {
			body: direct.body,
			width: direct.width ?? DEFAULT_W,
			height: direct.height ?? DEFAULT_H,
		};
	}
	const alias = iconsData.aliases?.[normalized];
	if (alias?.parent) {
		const parent = iconsData.icons?.[alias.parent];
		if (parent) {
			return {
				body: parent.body,
				width: parent.width ?? DEFAULT_W,
				height: parent.height ?? DEFAULT_H,
			};
		}
	}
	return null;
}

interface MenuIconProps extends Omit<React.SVGProps<SVGSVGElement>, "viewBox" | "ref"> {
	name?: string
	size?: number | string
}

export function MenuIcon({ name, size = "1em", className, style, ...svgProps }: MenuIconProps) {
	if (!name) {
		return (
			<svg
				width={size}
				height={size}
				viewBox={`0 0 ${DEFAULT_W} ${DEFAULT_H}`}
				className={className}
				style={style}
				aria-hidden
				{...svgProps}
			/>
		);
	}

	const icon = resolveIcon(name);

	if (!icon) {
		return (
			<svg
				width={size}
				height={size}
				viewBox={`0 0 ${DEFAULT_W} ${DEFAULT_H}`}
				className={className}
				style={style}
				aria-hidden
				{...svgProps}
			/>
		);
	}

	return (
		<svg
			width={size}
			height={size}
			viewBox={`0 0 ${icon.width} ${icon.height}`}
			fill="currentColor"
			className={className}
			style={style}
			aria-hidden
			dangerouslySetInnerHTML={{ __html: icon.body }}
			{...svgProps}
		/>
	);
}
