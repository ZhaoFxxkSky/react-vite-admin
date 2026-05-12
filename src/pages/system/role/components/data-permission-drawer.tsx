import { useMutation, useQuery } from "@tanstack/react-query";
import { Button, Drawer, Select, Space, Switch, Tag, TreeSelect } from "antd";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
	getDataPermissionMetadataUsingGET,
	getRoleDataScopesUsingGET,
	saveRoleDataScopesUsingPOST,
} from "@/api/user-center-service";

interface DataPermissionDrawerProps {
	open: boolean
	roleId?: number
	roleName?: string
	onClose: () => void
}

type ScopeMap = Map<string, UserCenterService.DataPermissionRoleScope>;

function makeKey(resourceCode: string, action: string) {
	return `${resourceCode}:${action}`;
}

export function DataPermissionDrawer({ open, roleId, roleName, onClose }: DataPermissionDrawerProps) {
	const { t } = useTranslation();
	const [scopeMap, setScopeMap] = useState<ScopeMap>(new Map());
	const [enabledMap, setEnabledMap] = useState<Map<string, boolean>>(new Map());

	const { data: metadata } = useQuery({
		queryKey: ["data-permission-metadata"],
		queryFn: async () => {
			const res = await getDataPermissionMetadataUsingGET();
			return res.data;
		},
		enabled: open,
	});

	const { data: roleConfig, isLoading: roleConfigLoading } = useQuery({
		queryKey: ["data-permission-role", roleId],
		queryFn: async () => {
			if (!roleId)
				return null;
			const res = await getRoleDataScopesUsingGET({ roleId });
			return res.data;
		},
		enabled: open && !!roleId,
	});

	useEffect(() => {
		if (!metadata || !open)
			return;
		const map: ScopeMap = new Map();
		const enMap = new Map<string, boolean>();

		for (const res of metadata.resources) {
			for (const action of res.supportedActions) {
				const key = makeKey(res.resourceCode, action);
				const opScope = res.operateScopes?.[action];
				map.set(key, {
					action,
					scope: "NONE",
					dimension: opScope?.dimension ?? res.supportedDimensions[0],
					customTargets: null,
				});
			}
		}

		if (roleConfig?.resources) {
			for (const res of roleConfig.resources) {
				enMap.set(res.resourceCode, res.enabled);
				for (const cfg of res.scopes) {
					const key = makeKey(res.resourceCode, cfg.action);
					if (map.has(key)) {
						map.set(key, { ...map.get(key)!, ...cfg });
					}
				}
			}
		}

		setScopeMap(map);
		setEnabledMap(enMap);
	}, [metadata, roleConfig, open]);

	const saveMutation = useMutation({ mutationFn: saveRoleDataScopesUsingPOST });

	const scopeOptions = useMemo(
		() => metadata?.scopeOptions.map(s => ({ label: s.label, value: s.value })) ?? [],
		[metadata],
	);

	const handleChange = (
		resourceCode: string,
		action: string,
		updates: Partial<UserCenterService.DataPermissionRoleScope>,
	) => {
		const key = makeKey(resourceCode, action);
		setScopeMap((prev) => {
			const next = new Map(prev);
			const existing = next.get(key);
			if (existing) {
				next.set(key, { ...existing, ...updates });
			}
			return next;
		});
	};

	const handleToggleResource = (resourceCode: string, checked: boolean) => {
		setEnabledMap((prev) => {
			const next = new Map(prev);
			next.set(resourceCode, checked);
			return next;
		});
		if (!metadata)
			return;
		const res = metadata.resources.find(r => r.resourceCode === resourceCode);
		if (!res)
			return;
		for (const action of res.supportedActions) {
			handleChange(resourceCode, action, { scope: checked ? "ALL" : "NONE" });
		}
	};

	const handleSave = async () => {
		if (!roleId || !metadata)
			return;
		const resources: UserCenterService.RoleDataPermissionResource[] = [];

		for (const res of metadata.resources) {
			const enabled = enabledMap.get(res.resourceCode) ?? false;
			const scopes: UserCenterService.DataPermissionRoleScope[] = [];
			for (const action of res.supportedActions) {
				const key = makeKey(res.resourceCode, action);
				const cfg = scopeMap.get(key);
				if (cfg) {
					scopes.push({
						action: cfg.action,
						scope: cfg.scope,
						dimension: cfg.dimension,
						customTargets: cfg.customTargets,
					});
				}
			}
			resources.push({ resourceCode: res.resourceCode, enabled, scopes });
		}

		await saveMutation.mutateAsync({ roleId, resources });
		window.$message?.success(t("common.updateSuccess"));
		onClose();
	};

	const actionLabelMap = useMemo(() => {
		const map = new Map<string, string>();
		for (const a of metadata?.actionOptions ?? []) {
			map.set(a.value, a.label);
		}
		return map;
	}, [metadata]);

	const dimensionLabelMap = useMemo(() => {
		const map = new Map<string, string>();
		for (const d of metadata?.dimensionOptions ?? []) {
			map.set(d.value, d.label);
		}
		return map;
	}, [metadata]);

	return (
		<Drawer
			title={`${roleName} - ${t("system.role.dataPermission")}`}
			open={open}
			width={720}
			onClose={onClose}
			destroyOnClose
			footer={(
				<Space>
					<Button onClick={onClose}>{t("common.cancel")}</Button>
					<Button type="primary" onClick={handleSave} loading={saveMutation.isPending}>
						{t("common.save")}
					</Button>
				</Space>
			)}
		>
			<div className="space-y-6">
				{(metadata?.resources ?? []).map((res) => {
					const enabled = enabledMap.get(res.resourceCode) ?? false;
					return (
						<div
							key={res.resourceCode}
							className="rounded-lg border border-[var(--ant-color-border)] p-5"
						>
							<div className="flex flex-wrap items-start justify-between gap-3">
								<div>
									<div className="text-base font-semibold">{res.resourceName}</div>
									<div className="mt-1 text-xs text-[var(--ant-color-text-secondary)]">
										{res.resourceCode}
										{" "}
										·
										{res.entityName}
									</div>
								</div>
								<div className="flex items-center gap-3">
									<Tag bordered={false}>{t("system.dataPermissions.standardResource")}</Tag>
									<Switch
										checked={enabled}
										onChange={checked => handleToggleResource(res.resourceCode, checked)}
										checkedChildren={t("common.enabled")}
										unCheckedChildren={t("common.disabled")}
									/>
								</div>
							</div>

							{enabled && (
								<div className="mt-5 grid gap-4 md:grid-cols-2">
									{res.supportedActions.map((action) => {
										const key = makeKey(res.resourceCode, action);
										const cfg = scopeMap.get(key);
										const opScope = action === "view" ? res.visibleScope : res.operateScopes?.[action];
										const dimension = cfg?.dimension ?? opScope?.dimension ?? res.supportedDimensions[0];
										const scope = cfg?.scope ?? "NONE";
										const label = actionLabelMap.get(action) ?? action;
										const dimLabel = dimensionLabelMap.get(dimension) ?? dimension;
										const orgIds = cfg?.customTargets ?? [];
										return (
											<div
												key={action}
												className="rounded-md border border-[var(--ant-color-border-secondary)] bg-[var(--ant-color-bg-container)] px-4 py-4"
											>
												<div className="flex items-center justify-between gap-3">
													<div className="text-sm font-medium">
														{label}
														{t("system.dataPermissions.scopeSuffix")}
													</div>
													<Tag color="blue" bordered={false} className="text-xs">{dimLabel}</Tag>
												</div>
												<Select
													className="mt-3 w-full"
													value={scope}
													options={scopeOptions}
													onChange={val => handleChange(res.resourceCode, action, { scope: val })}
												/>
												{scope === "CUSTOM" && (
													<TreeSelect
														className="mt-2 w-full"
														treeData={metadata?.departments as any}
														fieldNames={{ value: "id", label: "name", children: "children" }}
														treeCheckable
														showCheckedStrategy={TreeSelect.SHOW_PARENT}
														placeholder={t("form.pleaseSelect")}
														value={orgIds}
														onChange={val => handleChange(res.resourceCode, action, { customTargets: (val as number[]) || null })}
													/>
												)}
											</div>
										);
									})}
								</div>
							)}
						</div>
					);
				})}
			</div>
		</Drawer>
	);
}
