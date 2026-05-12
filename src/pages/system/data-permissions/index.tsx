import type { ActionType, ProColumns } from "@ant-design/pro-components";

import { useQuery } from "@tanstack/react-query";
import { Form, Select, Tag, TreeSelect } from "antd";
import { useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
	getDataPermissionMetadataUsingGET,
	getRoleDataScopesUsingGET,
	listRolesUsingGET,
} from "@/api/user-center-service";

import { BasicContent } from "@/components/basic-content";
import { BasicTable } from "@/components/basic-table";

export default function DataPermissions() {
	const { t } = useTranslation();
	const actionRef = useRef<ActionType>(null);
	const [selectedRoleId, setSelectedRoleId] = useState<number | undefined>();

	const { data: roleList = [] } = useQuery({
		queryKey: ["roles", "list"],
		queryFn: async () => {
			const res = await listRolesUsingGET({ status: "active" });
			return res.data ?? [];
		},
	});

	const { data: metadata } = useQuery({
		queryKey: ["data-permission-metadata"],
		queryFn: async () => {
			const res = await getDataPermissionMetadataUsingGET();
			return res.data;
		},
	});

	const { data: roleConfig, isLoading: roleConfigLoading } = useQuery({
		queryKey: ["data-permission-role", selectedRoleId],
		queryFn: async () => {
			if (!selectedRoleId)
				return null;
			const res = await getRoleDataScopesUsingGET({ roleId: selectedRoleId });
			return res.data;
		},
		enabled: !!selectedRoleId,
	});

	const configMap = useMemo(() => {
		const map = new Map<string, UserCenterService.DataPermissionRoleScope>();
		if (roleConfig?.resources) {
			for (const res of roleConfig.resources) {
				for (const cfg of res.scopes) {
					map.set(`${res.resourceCode}:${cfg.action}`, cfg);
				}
			}
		}
		return map;
	}, [roleConfig]);

	const scopeMap = useMemo(() => {
		const map = new Map<string, string>();
		for (const s of metadata?.scopeOptions ?? []) {
			map.set(s.value, s.label);
		}
		return map;
	}, [metadata]);

	const dimensionMap = useMemo(() => {
		const map = new Map<string, string>();
		for (const d of metadata?.dimensionOptions ?? []) {
			map.set(d.value, d.label);
		}
		return map;
	}, [metadata]);

	const columns: ProColumns<any>[] = [
		{
			title: t("system.dataPermissions.resourceName"),
			dataIndex: "resourceName",
			width: 140,
			search: false,
		},
		{
			title: t("system.dataPermissions.action"),
			dataIndex: "actionLabel",
			width: 100,
			search: false,
		},
		{
			title: t("system.dataPermissions.scope"),
			width: 140,
			search: false,
			render: (_: any, record: any) => (
				<Tag>{scopeMap.get(record.scope) ?? record.scope}</Tag>
			),
		},
		{
			title: t("system.dataPermissions.dimension"),
			width: 100,
			search: false,
			render: (_: any, record: any) => dimensionMap.get(record.dimension) ?? record.dimension,
		},
		{
			title: t("system.dataPermissions.customOrgs"),
			width: 200,
			search: false,
			render: (_: any, record: any) => {
				if (record.scope !== "CUSTOM" || !record.customTargets?.length)
					return "—";
				return (
					<TreeSelect
						treeData={metadata?.departments as any}
						fieldNames={{ value: "id", label: "name", children: "children" }}
						treeCheckable
						showCheckedStrategy={TreeSelect.SHOW_PARENT}
						value={record.customTargets}
						disabled
						style={{ width: 180 }}
					/>
				);
			},
		},
	];

	const tableData = useMemo(() => {
		const rows: any[] = [];
		for (const res of metadata?.resources ?? []) {
			for (const action of res.supportedActions) {
				const key = `${res.resourceCode}:${action}`;
				const cfg = configMap.get(key);
				const actionLabel = metadata?.actionOptions.find(a => a.value === action)?.label ?? action;
				rows.push({
					key,
					resourceName: res.resourceName,
					actionLabel,
					scope: cfg?.scope ?? "NONE",
					dimension: cfg?.dimension,
					customTargets: cfg?.customTargets,
				});
			}
		}
		return rows;
	}, [metadata, configMap]);

	return (
		<BasicContent className="h-full">
			<div className="mb-4">
				<Form layout="inline">
					<Form.Item label={t("system.dataPermissions.selectRole")}>
						<Select
							showSearch
							style={{ width: 280 }}
							placeholder={t("form.pleaseSelect")}
							value={selectedRoleId}
							onChange={setSelectedRoleId}
							options={roleList.map(r => ({ label: r.name, value: r.id }))}
						/>
					</Form.Item>
				</Form>
			</div>
			<BasicTable
				columns={columns}
				actionRef={actionRef}
				rowKey="key"
				dataSource={selectedRoleId ? tableData : []}
				loading={!metadata || roleConfigLoading}
				search={false}
				pagination={false}
				headerTitle={t("common.menu.dataPermissions")}
			/>
		</BasicContent>
	);
}
