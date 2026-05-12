import type { ParamsType, ProTableProps } from "@ant-design/pro-components";

import type { TablePaginationConfig } from "antd";

import type { ExpandableConfig } from "antd/es/table/interface";
import { DownOutlined, LoadingOutlined, RightOutlined } from "@ant-design/icons";
import { ProTable } from "@ant-design/pro-components";
import { useSize } from "ahooks";

import { useLayoutEffect, useRef } from "react";
import { useTranslation } from "react-i18next";

import { cn } from "@/utils/cn";
import { BASIC_TABLE_ROOT_CLASS_NAME } from "./constants";
import { useStyles } from "./styles";

export interface BasicTableProps<D, U, V> extends ProTableProps<D, U, V> {
	/** 是否开启自适应高度，开启后表格会自动计算并占满容器剩余高度 */
	adaptiveHeight?: boolean
}

const AUTO_SCROLL_Y_PLACEHOLDER = 400;

export function BasicTable<
	DataType extends Record<string, any>,
	Params extends ParamsType = ParamsType,
	ValueType = "text",
>(
	props: BasicTableProps<DataType, Params, ValueType>,
) {
	const classes = useStyles();
	const { t } = useTranslation();
	const wrapperRef = useRef<HTMLDivElement>(null);
	const size = useSize(wrapperRef);

	const { adaptiveHeight = true, ...restProps } = props;
	/** @deprecated Use `expandable.childrenColumnName` instead */
	const childrenColumnName = restProps.expandable?.childrenColumnName || restProps.childrenColumnName || "children";
	const shouldAutoScrollY = adaptiveHeight;

	useLayoutEffect(() => {
		if (!shouldAutoScrollY || !wrapperRef.current) {
			return;
		}

		const wrapper = wrapperRef.current;

		const getOuterHeight = (el: HTMLElement) => {
			const style = window.getComputedStyle(el);
			return el.offsetHeight + (Number.parseFloat(style.marginTop) || 0) + (Number.parseFloat(style.marginBottom) || 0);
		};

		const getTableCard = () => {
			const tableCards = Array.from(wrapper.querySelectorAll(".ant-pro-table .ant-pro-card, .ant-pro-card")) as HTMLElement[];
			return tableCards.find(card => Boolean(card.querySelector(".ant-table, .ant-pro-table"))) ?? tableCards[tableCards.length - 1] ?? null;
		};

		const update = () => {
			const height = wrapper.clientHeight;
			if (!height) {
				return;
			}

			const searchForm = wrapper.querySelector(".ant-pro-table-search") as HTMLElement | null;
			const tableCard = getTableCard();
			const cardBody = tableCard?.querySelector(".ant-pro-card-body, .ant-card-body") as HTMLElement | null;
			const toolbar = wrapper.querySelector(".ant-pro-table-list-toolbar") as HTMLElement | null;
			const alert = wrapper.querySelector(".ant-pro-table-alert") as HTMLElement | null;
			const tableHeader = wrapper.querySelector(".ant-table-header, .ant-table-thead") as HTMLElement | null;
			const pagination = wrapper.querySelector(".ant-table-pagination, .ant-pagination") as HTMLElement | null;

			let offset = 0;
			if (searchForm) {
				offset += getOuterHeight(searchForm);
			}

			if (tableCard) {
				const cardStyle = window.getComputedStyle(tableCard);
				offset += (Number.parseFloat(cardStyle.marginTop) || 0) + (Number.parseFloat(cardStyle.marginBottom) || 0);
			}

			if (cardBody) {
				const bodyStyle = window.getComputedStyle(cardBody);
				offset += (Number.parseFloat(bodyStyle.paddingTop) || 0) + (Number.parseFloat(bodyStyle.paddingBottom) || 0);
			}

			if (toolbar) {
				offset += getOuterHeight(toolbar);
			}
			if (alert) {
				offset += getOuterHeight(alert);
			}
			if (tableHeader) {
				offset += getOuterHeight(tableHeader);
			}
			if (pagination) {
				offset += getOuterHeight(pagination);
			}

			const y = height - offset;

			const body = wrapper.querySelector(".ant-table-body") as HTMLElement | null;
			if (body) {
				if (y > 100) {
					body.style.maxHeight = `${y}px`;
					body.style.height = `${y}px`;
				}
				else {
					body.style.maxHeight = "100px";
					body.style.height = "100px";
				}
			}
		};

		const ro = new ResizeObserver(update);
		ro.observe(wrapper);

		const observeIfExists = (element: HTMLElement | null) => {
			if (element) {
				ro.observe(element);
			}
		};

		const searchFormSelector = ".ant-pro-table-search";
		const toolbarSelector = ".ant-pro-table-list-toolbar";
		const alertSelector = ".ant-pro-table-alert";
		const paginationSelector = ".ant-table-pagination, .ant-pagination";
		const tableHeaderSelector = ".ant-table-header, .ant-table-thead";

		observeIfExists(wrapper.querySelector(searchFormSelector));
		observeIfExists(wrapper.querySelector(toolbarSelector));
		observeIfExists(wrapper.querySelector(alertSelector));
		observeIfExists(wrapper.querySelector(paginationSelector));
		observeIfExists(wrapper.querySelector(tableHeaderSelector));
		observeIfExists(getTableCard());

		update();

		return () => {
			ro.disconnect();
		};
	}, [shouldAutoScrollY, size?.height]);

	const getPaginationProps = () => {
		if (props.pagination === false) {
			return false;
		}

		return {
			placement: ["bottomStart"],
			defaultPageSize: 10,
			showQuickJumper: true,
			showSizeChanger: true,
			showTotal: total => t("common.pagination", { total }),
			...props.pagination,
		} satisfies TablePaginationConfig;
	};

	const getLoadingProps = () => {
		if (props.loading === false) {
			return false;
		}
		if (props.loading === true) {
			return true;
		}
		return {
			indicator: <LoadingOutlined spin />,
			...props.loading,
		};
	};

	const rowExpandIconRender: ExpandableConfig<DataType>["expandIcon"] = ({
		expanded,
		onExpand,
		record,
		prefixCls,
	}) => {
		return record?.[childrenColumnName]?.length
			? (expanded
				? (
					<RightOutlined onClick={e => onExpand(record, e)} className={`${prefixCls}-row-expand-icon ${prefixCls}-row-expand-icon-collapsed border-none after:content-none hover:bg-[unset]`} />
				)
				: (
					<DownOutlined onClick={e => onExpand(record, e)} className={`${prefixCls}-row-expand-icon ${prefixCls}-row-expand-icon-collapsed border-none after:content-none hover:bg-[unset]`} />
				))
			: null;
	};

	return (
		<div ref={wrapperRef} className="w-full h-full">
			<ProTable
				cardBordered
				rowKey="id"
				dateFormatter="string"
				{...restProps}
				options={{
					fullScreen: true,
					...restProps.options,
				}}
				rootClassName={cn(BASIC_TABLE_ROOT_CLASS_NAME, restProps.rootClassName)}
				className={cn(classes.basicTable, restProps.className)}
				scroll={{
					x: "max-content",
					y: shouldAutoScrollY ? AUTO_SCROLL_Y_PLACEHOLDER : restProps.scroll?.y,
					...restProps.scroll,
				}}
				loading={getLoadingProps()}
				pagination={getPaginationProps()}
				expandable={{
					expandIcon: rowExpandIconRender,
					...restProps.expandable,
				}}
			/>
		</div>
	);
}
