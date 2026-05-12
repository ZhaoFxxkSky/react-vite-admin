import type { UserInfoType } from "@/api/user/types";
import { create } from "zustand";

import { userCenterService } from "../api";

const initialState = {
	id: "",
	avatar: "",
	username: "",
	email: "",
	phoneNumber: "",
	description: "",
	roles: [] as string[],
	permissions: [] as string[],
	isSuperAdmin: false,
	organization: undefined as { id: number, name: string } | undefined,
	extraOrganizations: [] as Array<{ id: number, name: string }>,
};

type UserState = UserInfoType & {
	isSuperAdmin: boolean
	organization?: { id: number, name: string }
	extraOrganizations: Array<{ id: number, name: string }>
};

interface UserAction {
	getUserInfo: () => Promise<UserInfoType>
	reset: () => void
}

export const useUserStore = create<UserState & UserAction>()(

	set => ({
		...initialState,

		getUserInfo: async () => {
			const response = await userCenterService.getUserInfoByTokenUsingGET();
			const user = response.data;
			const mapped: UserState = {
				id: String(user?.id ?? ""),
				avatar: user?.avatar ?? "",
				username: user?.username ?? "",
				email: user?.email ?? "",
				phoneNumber: (user as any)?.phoneNumber ?? user?.phone ?? "",
				description: user?.jobTitle ?? "",
				roles: user?.roles?.map((r: any) => r.name ?? r.code ?? String(r.id)) ?? [],
				permissions: (user as any)?.permissions ?? [],
				menus: (user as any)?.menus,
				isSuperAdmin: user?.isSuperAdmin ?? false,
				organization: (user as any)?.organization,
				extraOrganizations: user?.extraOrganizations ?? [],
			};
			set(mapped);
			return mapped;
		},

		reset: () => {
			return set({
				...initialState,
			});
		},

	}),

);
