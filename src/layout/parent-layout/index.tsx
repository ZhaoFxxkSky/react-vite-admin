import { Spin } from "antd";
import { Suspense } from "react";
import { useOutlet } from "react-router";

const fallback = (
	<div className="flex h-full w-full items-center justify-center">
		<Spin />
	</div>
);

export default function ParentLayout() {
	const currentOutlet = useOutlet();

	return (
		<Suspense fallback={fallback}>
			{currentOutlet}
		</Suspense>
	);
}
