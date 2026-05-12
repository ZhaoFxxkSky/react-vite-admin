import { Scrollbar } from "#src/components/scrollbar/index.js";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Button, ConfigProvider, Drawer, Spin, Tabs, Tag, Tree } from "antd";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
	listApiPermissionsByRoleIdUsingGET,
	listApiPermissionTreeUsingGET,
	listPermissionsByRoleIdUsingGET,
	listPermissionsTreeUsingGET,
	setApiPermissionsByRoleIdUsingPOST,
	setPermissionsByRoleIdUsingPOST,
} from "@/api/user-center-service";

/* ---------- API Permission Tree Transform ---------- */

interface ApiTreeNode {
	id: number
	name?: string
	code?: string
	method?: string
	path?: string
	children?: ApiTreeNode[]
}

function transformApiTree(modules: UserCenterService.ApiPermissionModule[]): ApiTreeNode[] {
	let virtualId = -1;
	return modules.map(mod => ({
		id: virtualId--,
		name: mod.module,
		children: mod.categories.map(cat => ({
			id: virtualId--,
			name: cat.category,
			children: cat.permissions.map(perm => ({ ...perm })),
		})),
	}));
}

function isCheckboxClick(e: Event | React.SyntheticEvent): boolean {
	const target = e.target as HTMLElement;
	return (target.className.includes("tree-checkbox"));
}

interface RolePermissionDrawerProps {
	open: boolean
	roleId?: number
	roleName?: string
	onClose: () => void
}

export function RolePermissionDrawer({ open, roleId, roleName, onClose }: RolePermissionDrawerProps) {
	const { t } = useTranslation();
	const [activeTab, setActiveTab] = useState("menu");
	const [menuCheckedKeys, setMenuCheckedKeys] = useState<React.Key[]>([]);
	const [apiCheckedKeys, setApiCheckedKeys] = useState<React.Key[]>([]);
	const [loading, setLoading] = useState(false);

	/* ---- Menu Permissions ---- */
	const { data: allMenuPermissions = [], isLoading: menuTreeLoading } = useQuery({
		queryKey: ["permissions", "all-tree"],
		queryFn: async () => (await listPermissionsTreeUsingGET()).data ?? [],
		enabled: open,
	});

	const { data: roleMenuPermissions = [], isLoading: roleMenuPermLoading } = useQuery({
		queryKey: ["role-permissions", roleId],
		queryFn: async () => {
			if (!roleId)
				return [];
			const res = await listPermissionsByRoleIdUsingGET({ roleId });
			return res.data ?? [];
		},
		enabled: open && !!roleId,
	});

	/* ---- API Permissions ---- */
	const { data: allApiModules = [], isLoading: apiTreeLoading } = useQuery({
		queryKey: ["api-permissions", "tree"],
		queryFn: async () => (await listApiPermissionTreeUsingGET()).data ?? [],
		enabled: open,
	});

	const apiTreeData = useMemo(() => transformApiTree(allApiModules), [allApiModules]);

	const { data: roleApiPermissions = [], isLoading: roleApiPermLoading } = useQuery({
		queryKey: ["role-api-permissions", roleId],
		queryFn: async () => {
			if (!roleId)
				return [];
			const res = await listApiPermissionsByRoleIdUsingGET({ roleId });
			return res.data ?? [];
		},
		enabled: open && !!roleId,
	});

	/* ---- Mutations ---- */
	const saveMenuMutation = useMutation({ mutationFn: setPermissionsByRoleIdUsingPOST });
	const saveApiMutation = useMutation({ mutationFn: setApiPermissionsByRoleIdUsingPOST });

	/* ---- Init checked keys ---- */
	useEffect(() => {
		if (open && roleMenuPermissions) {
			setMenuCheckedKeys(roleMenuPermissions?.map(p => p.id) || []);
		}
	}, [open, roleMenuPermissions]);

	useEffect(() => {
		if (open && roleApiPermissions) {
			setApiCheckedKeys(roleApiPermissions?.map(p => p.id) || []);
		}
	}, [open, roleApiPermissions]);

	useEffect(() => {
		if (open) {
			setActiveTab("menu");
		}
	}, [open]);

	const handleSave = async () => {
		if (!roleId)
			return;
		setLoading(true);
		try {
			await Promise.all([
				saveMenuMutation.mutateAsync({
					roleId,
					permissionIds: menuCheckedKeys.map(Number),
				}),
				saveApiMutation.mutateAsync({
					roleId,
					apiPermissionIds: apiCheckedKeys.map(Number).filter(id => id > 0),
				}),
			]);
			window.$message?.success(t("common.updateSuccess"));
			onClose();
		}
		finally {
			setLoading(false);
		}
	};

	const isLoading = menuTreeLoading || roleMenuPermLoading || apiTreeLoading || roleApiPermLoading;

	return (
		<Drawer
			title={`${roleName} - ${t("system.role.assignPermission")}`}
			open={open}
			size={600}
			onClose={onClose}
			destroyOnHidden
			classNames={{
				body: "p-0",
			}}
			footer={(
				<div className="flex justify-end gap-2">
					<Button onClick={onClose}>{t("common.cancel")}</Button>
					<Button
						type="primary"
						onClick={handleSave}
						loading={loading || saveMenuMutation.isPending || saveApiMutation.isPending}
					>
						{t("common.save")}
					</Button>
				</div>
			)}
		>
			{isLoading
				? (
					<div className="flex h-64 items-center justify-center">
						<Spin />
					</div>
				)
				: (
					<div className=" p-[20px_12px]">
						<ConfigProvider
							theme={{
								components: {
									Tabs: {
										cardBg: "transparent",
									},
								},
							}}
						>
							<Tabs
								type="card"
								activeKey={activeTab}
								onChange={setActiveTab}
								classNames={{
									root: "border-1 border-[#dcdcdc]",
									item: "border-none rounded-[0]",
									header: "bg-[#fbfcfd] mb-0",
								}}
								items={[
									{
										key: "menu",
										label: t("common.menu.permission"),
										children: (
											<Scrollbar className="max-h-[70vh]">
												<Tree.DirectoryTree
													checkable
													defaultExpandAll
													treeData={allMenuPermissions as any}
													checkedKeys={menuCheckedKeys}
													onCheck={(keys, info) => {
														if (info.node.children?.length && !isCheckboxClick(info.nativeEvent)) {
															return;
														}
														if (Array.isArray(keys)) {
															setMenuCheckedKeys(keys);
														}
														else {
															setMenuCheckedKeys(keys.checked);
														}
													}}
													selectable={false}
													titleRender={(node: any) => t(node.handle?.title) || node.handle?.title || node.name}
													fieldNames={{ key: "id", title: "name", children: "children" }}
													checkStrictly={false}
													rootClassName="p-4"
													rootStyle={{ border: "1px solid var(--ant-color-border)", borderRadius: 6, padding: 8 }}
													styles={{
														item: { paddingTop: 4, paddingBottom: 4, marginBottom: 0 },
													}}
												/>
											</Scrollbar>
										),
									},
									{
										key: "api",
										label: t("common.menu.apiPermissions"),
										children: (
											<Scrollbar className="max-h-[70vh]">
												<Tree.DirectoryTree
													showIcon={false}
													checkable
													defaultExpandAll
													treeData={apiTreeData as any}
													checkedKeys={apiCheckedKeys}
													onCheck={(keys, info) => {
														if (!isCheckboxClick(info.nativeEvent)) {
															return;
														}
														if (Array.isArray(keys)) {
															setApiCheckedKeys(keys);
														}
														else {
															setApiCheckedKeys(keys.checked);
														}
													}}
													selectable={false}
													titleRender={(node: any) => {
														if (!node.method && !node.path) {
															return node.name || "";
														}
														return (
															<div className="flex items-center">
																<Tag color="blue" variant="outlined" styles={{ root: { background: "none", height: "20px", marginRight: 8 } }}>{node.method}</Tag>
																{node.path}
																（
																{node.name}
																）
															</div>
														);
													}}
													blockNode
													fieldNames={{ key: "id", title: "name", children: "children" }}
													checkStrictly={false}
													rootClassName="p-4"
													rootStyle={{ border: "1px solid var(--ant-color-border)", borderRadius: 6, padding: 8 }}
													styles={{
														item: { paddingTop: 4, paddingBottom: 4, marginBottom: 0 },
													}}
												/>
											</Scrollbar>
										),
									},
								]}
							/>
						</ConfigProvider>
					</div>
				)}
		</Drawer>
	);
}
