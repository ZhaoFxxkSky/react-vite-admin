import { createUseStyles } from "react-jss";

export const useStyles = createUseStyles(({ prefixCls, isDark }) => {
	return {
		basicTable: {
			[`& .${prefixCls}-table`]: {
				[`& .${prefixCls}-table-container`]: {
					[`& .${prefixCls}-table-content, & .${prefixCls}-table-body`]: {
						// "scrollbar-width": "thin",
						"scrollbar-color": isDark ? "#909399 transparent" : "#eaeaea transparent",
						"scrollbar-gutter": "stable",
					},
					// 让 table body 背景色与行一致，避免 tbody 未占满时出现灰色留白
					[`& .${prefixCls}-table-body`]: {
						backgroundColor: isDark ? "#1f1f1f" : "#ffffff",
					},
				},
			},
		},
	};
});
