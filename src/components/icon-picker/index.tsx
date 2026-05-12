import type { IconifyJSON } from "@iconify-json/carbon";
import { CloseCircleFilled, SearchOutlined } from "@ant-design/icons";
import iconsDataRaw from "@iconify-json/carbon/icons.json";

import metadataRaw from "@iconify-json/carbon/metadata.json";
import { Button, Empty, Input, Popover, Tabs, Tooltip } from "antd";
import { useDeferredValue, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { MenuIcon } from "./menu-icon";

const iconsData = iconsDataRaw as IconifyJSON;
const metadata = metadataRaw as { categories?: Record<string, string[]> };

/** 全部 carbon 图标 name(扁平 + 排序) */
const ALL_ICON_NAMES = Object.keys(iconsData.icons ?? {}).sort();

/** 分类映射:每个分类下的 name 数组 */
const CATEGORY_MAP: { key: string, label: string, names: string[] }[] = (() => {
	const cats = metadata.categories ?? {};
	const all: { key: string, label: string, names: string[] }[] = [];
	for (const [label, names] of Object.entries(cats)) {
		all.push({ key: label, label, names: [...names].sort() });
	}
	all.unshift({ key: "all", label: "All", names: ALL_ICON_NAMES });
	return all;
})();

/** 单分类一次最多渲染的图标数(防止千图同时挂载卡顿) */
const RENDER_LIMIT_PER_CATEGORY = 240;

interface IconPickerProps {
	value?: string
	onChange?: (value: string) => void
	placeholder?: string
	disabled?: boolean
	/** 触发器宽度 */
	width?: number | string
	/** 是否允许清除 */
	allowClear?: boolean
}

export function IconPicker({
	value,
	onChange,
	placeholder,
	disabled,
	width = "100%",
	allowClear = true,
}: IconPickerProps) {
	const { t } = useTranslation();
	const [open, setOpen] = useState(false);
	const [activeCat, setActiveCat] = useState<string>("all");
	const [keyword, setKeyword] = useState("");
	const [showAll, setShowAll] = useState(false);
	const deferredKeyword = useDeferredValue(keyword);

	const handleSelect = (name: string) => {
		onChange?.(name);
		setOpen(false);
	};

	const handleClear = (e: React.MouseEvent) => {
		e.stopPropagation();
		onChange?.("");
	};

	const visibleNames = useMemo(() => {
		const trimmed = deferredKeyword.trim().toLowerCase();
		const base = trimmed
			? ALL_ICON_NAMES.filter(n => n.toLowerCase().includes(trimmed))
			: (CATEGORY_MAP.find(c => c.key === activeCat)?.names ?? []);
		return showAll ? base : base.slice(0, RENDER_LIMIT_PER_CATEGORY);
	}, [activeCat, deferredKeyword, showAll]);

	const totalCount = useMemo(() => {
		const trimmed = deferredKeyword.trim().toLowerCase();
		if (trimmed)
			return ALL_ICON_NAMES.filter(n => n.toLowerCase().includes(trimmed)).length;
		return CATEGORY_MAP.find(c => c.key === activeCat)?.names.length ?? 0;
	}, [activeCat, deferredKeyword]);

	const content = (
		<div className="w-[480px]">
			<Input
				allowClear
				autoFocus
				placeholder={t("common.iconPicker.searchPlaceholder")}
				prefix={<SearchOutlined />}
				value={keyword}
				onChange={(e) => {
					setKeyword(e.target.value);
					setShowAll(false);
				}}
			/>

			<Tabs
				size="small"
				className="mt-2"
				activeKey={deferredKeyword.trim() ? "all" : activeCat}
				onChange={(key) => {
					setActiveCat(key);
					setShowAll(false);
				}}
				items={CATEGORY_MAP.map(c => ({
					key: c.key,
					label: c.key === "all" ? t("common.iconPicker.all") : c.label,
				}))}
			/>

			<div
				className="grid grid-cols-10 gap-1 max-h-[320px] overflow-y-auto p-1"
				style={{ contain: "content" }}
			>
				{visibleNames.length === 0
					? (
						<div className="col-span-10">
							<Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={t("common.iconPicker.empty")} />
						</div>
					)
					: visibleNames.map(name => (
						<Tooltip key={name} title={name} mouseEnterDelay={0.4}>
							<button
								type="button"
								onClick={() => handleSelect(name)}
								className={[
									"flex items-center justify-center w-9 h-9 rounded-md transition-colors",
									"text-[20px] cursor-pointer border border-transparent",
									value === name
										? "bg-blue-50 text-blue-600 border-blue-500 dark:bg-blue-900/40"
										: "hover:bg-gray-100 dark:hover:bg-gray-700",
								].join(" ")}
							>
								<MenuIcon name={name} />
							</button>
						</Tooltip>
					))}
			</div>

			<div className="flex items-center justify-between pt-2 mt-1 border-t border-gray-200 dark:border-gray-700 text-xs text-gray-500">
				<span>
					{visibleNames.length}
					{" / "}
					{totalCount}
				</span>
				{!showAll && totalCount > RENDER_LIMIT_PER_CATEGORY && (
					<Button type="link" size="small" onClick={() => setShowAll(true)}>
						{t("common.iconPicker.loadAll")}
					</Button>
				)}
			</div>
		</div>
	);

	return (
		<Popover
			trigger={disabled ? [] : ["click"]}
			open={open}
			onOpenChange={(v) => {
				if (!disabled)
					setOpen(v);
			}}
			content={content}
			placement="bottomLeft"
			destroyOnHidden
		>
			<div
				className={[
					"flex items-center gap-2 px-3 h-8 rounded-md cursor-pointer",
					"border border-gray-300 hover:border-blue-500 transition-colors",
					"bg-white dark:bg-transparent dark:border-gray-600",
					disabled ? "opacity-50 cursor-not-allowed" : "",
				].join(" ")}
				style={{ width }}
				onClick={(e) => {
					if (disabled)
						return;
					e.stopPropagation();
				}}
			>
				{value
					? (
						<>
							<MenuIcon name={value} size={18} />
							<span className="flex-1 truncate text-sm">{value}</span>
						</>
					)
					: (
						<span className="flex-1 truncate text-sm text-gray-400">
							{placeholder ?? t("common.iconPicker.placeholder")}
						</span>
					)}
				{value && allowClear && !disabled && (
					<CloseCircleFilled
						className="text-gray-400 hover:text-gray-600 text-xs"
						onClick={handleClear}
					/>
				)}
			</div>
		</Popover>
	);
}

export default IconPicker;
