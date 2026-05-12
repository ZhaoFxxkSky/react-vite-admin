import type { FullscreenButtonProps } from "@/components/fullscreen-button";

import { FullscreenButton as FullscreenButtonComponent } from "@/components/fullscreen-button";
import { RiFullscreenExitLine, RiFullscreenLine } from "@/icons";

export function FullscreenButton({ target, ...restProps }: FullscreenButtonProps) {
	return (
		<FullscreenButtonComponent
			{...restProps}
			target={target}
			fullscreenExitIcon={<RiFullscreenExitLine />}
			fullscreenIcon={<RiFullscreenLine />}
		/>
	);
}
