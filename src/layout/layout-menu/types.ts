/**
 * 菜单项目类型
 */
export interface MenuItemType {
	/**
	 * 菜单路径,item 的唯一标志
	 */
	key: string
	/**
	 * 菜单项标题
	 */
	label: React.ReactNode
	/**
	 * 子菜单的菜单项
	 */
	children?: MenuItemType[]
	/**
	 * 菜单图标
	 */
	icon?: React.ReactNode
	/**
	 * 是否禁用菜单
	 * @default false
	 */
	disabled?: boolean

	/**
	 * 菜单徽标内容，用于在菜单项右侧显示徽标
	 */
	badge?: string | number

	/**
	 * 徽标类型：dot=只显示小红点，normal=显示带内容的徽标
	 */
	badgeType?: "dot" | "normal"

	/**
	 * 徽标颜色，映射到 antd Badge 的 color 属性
	 */
	badgeVariants?: "success" | "error" | "warning" | "processing" | "default"

	/**
	 * 激活状态下的图标
	 */
	activeIcon?: React.ReactNode

	/**
	 * 菜单所携带的参数，点击时附加到路由
	 */
	query?: Record<string, any>
}
