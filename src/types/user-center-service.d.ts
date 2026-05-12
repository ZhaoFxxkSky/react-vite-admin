declare namespace UserCenterService {
	/* ------------------------------- 通用 ------------------------------- */
	type Gender = "male" | "female" | "unknown";
	type UserStatus = "active" | "inactive" | "banned" | "locked";
	type CommonStatus = "active" | "inactive";
	type PermissionType = "catalog" | "menu" | "embedded" | "link" | "button";
	type PermissionScope = "menu" | "api";
	type RoleType = "system" | "custom";
	type OrganizationType = "company" | "department" | "team" | "group";
	type AuditEventType = "http" | "business";

	/* ------------------------------- Auth ------------------------------- */
	interface UserRegisterRequest {
		username: string
		email?: string
		phone?: string
		password: string
		nickName?: string
	}

	interface UserLoginRequest {
		username: string
		password: string
	}

	interface UserLoginByEmailRequest {
		email: string
		password: string
	}

	interface UserLoginByPhoneRequest {
		phone: string
		password: string
	}

	interface RefreshTokenRequest {
		refreshToken: string
	}

	interface LogoutRequest {
		refreshToken: string
	}

	interface AuthTokenResult {
		accessToken: string
		refreshToken: string
		expiresIn?: number
		tokenType?: string
	}

	/* ------------------------------- User ------------------------------- */
	interface UserItem {
		id: number
		username: string
		email?: string
		phone?: string
		realName?: string
		nickName?: string
		avatar?: string
		gender?: Gender
		birthday?: string
		employeeNo?: string
		jobTitle?: string
		status?: UserStatus
		isSuperAdmin?: boolean
		organizationId?: number
		organizationName?: string
		extraOrganizations?: Array<{ id: number, name: string }>
		extraOrgIds?: number[]
		roles?: Array<{ id: number, name: string, code?: string }>
		lastLoginAt?: string
		loginFailCount?: number
		createTime?: string
		updateTime?: string
		[key: string]: any
	}

	interface UserPageQuery {
		current?: number
		pageSize?: number
		keyword?: string
		status?: UserStatus
		organizationId?: number
	}

	interface UserSaveRequest {
		username: string
		email?: string
		phone?: string
		password: string
		realName?: string
		nickName?: string
		avatar?: string
		gender?: Gender
		birthday?: string
		employeeNo?: string
		jobTitle?: string
		organizationId?: number
		extraOrgIds?: number[]
		roleIds?: number[]
		isSuperAdmin?: boolean
		status?: UserStatus
	}

	interface UserUpdateRequest {
		id: number
		email?: string
		phone?: string
		realName?: string
		nickName?: string
		avatar?: string
		gender?: Gender
		birthday?: string
		employeeNo?: string
		jobTitle?: string
		organizationId?: number
		extraOrgIds?: number[]
		isSuperAdmin?: boolean
		status?: UserStatus
	}

	interface UpdateMeRequest {
		email?: string
		phone?: string
		realName?: string
		nickName?: string
		avatar?: string
		gender?: Gender
		birthday?: string
	}

	interface ResetPasswordRequest {
		id: number
		newPassword: string
	}

	interface ChangeStatusRequest {
		id: number
		status: UserStatus
	}

	interface SetRolesRequest {
		userId: number
		roleIds: number[]
	}

	interface ChangePasswordRequest {
		oldPassword: string
		newPassword: string
	}

	/* ------------------------------- Organization ------------------------------- */
	interface OrganizationItem {
		id: number
		parentId?: number | null
		code: string
		name: string
		type?: OrganizationType
		leaderId?: number
		leaderName?: string
		sortOrder?: number
		status?: CommonStatus
		description?: string
		memberCount?: number
		createTime?: string
		updateTime?: string
		children?: OrganizationItem[]
		[key: string]: any
	}

	interface OrganizationSaveRequest {
		parentId?: number
		code: string
		name: string
		type?: OrganizationType
		leaderId?: number
		sortOrder?: number
		description?: string
	}

	interface OrganizationUpdateRequest {
		id: number
		parentId?: number | null
		code?: string
		name?: string
		type?: OrganizationType
		leaderId?: number
		sortOrder?: number
		status?: CommonStatus
		description?: string
	}

	/* ------------------------------- Permission ------------------------------- */
	interface RouteMeta {
		activeIcon?: string
		activePath?: string
		affixTab?: boolean
		affixTabOrder?: number
		authority?: string[]
		badge?: string
		badgeType?: "dot" | "normal"
		badgeVariants?:
		  | "default"
		  | "destructive"
		  | "primary"
		  | "success"
		  | "warning"
		  | string
		domCached?: boolean
		fullPathKey?: boolean
		hideChildrenInMenu?: boolean
		hideInBreadcrumb?: boolean
		hideInMenu?: boolean
		hideInTab?: boolean
		icon?: Component | string
		iframeSrc?: string
		ignoreAccess?: boolean
		keepAlive?: boolean
		link?: string
		maxNumOfOpenTab?: number
		menuVisibleWithForbidden?: boolean
		noBasicLayout?: boolean
		openInNewWindow?: boolean
		order?: number
		permissions?: string[]
		query?: Record<string, any>
		backstage?: boolean
		title: string
	}

	interface PermissionItem {
		id: number
		pid?: number
		code: string
		name?: string
		resource?: string
		action: boolean
		type?: PermissionType
		path?: string
		component?: string
		redirect?: string
		handle: RouteMeta
		sortOrder?: number
		scope?: PermissionScope
		isSensitive?: boolean
		status?: CommonStatus
		isBuiltIn?: boolean
		description?: string
		createTime?: string
		updateTime?: string
		children?: PermissionItem[]
		[key: string]: any
	}

	interface PermissionSaveRequest {
		pid?: number
		code: string
		name?: string
		type?: PermissionType
		path?: string
		component?: string
		redirect?: string
		handle?: RouteMeta
		sortOrder?: number
		isSensitive?: boolean
		status?: CommonStatus
		isBuiltIn?: boolean
		description?: string
	}

	interface PermissionUpdateRequest extends PermissionSaveRequest {
		id: number
	}

	/* ------------------------------- Role ------------------------------- */
	interface RoleItem {
		id: number
		name: string
		code: string
		description?: string
		type?: RoleType
		status?: CommonStatus
		level?: number
		createTime?: string
		updateTime?: string
		[key: string]: any
	}

	interface RoleListQuery {
		type?: RoleType
		status?: CommonStatus
	}

	interface RolePageQuery {
		current?: number
		pageSize?: number
		type?: RoleType
		status?: CommonStatus
		keyword?: string
	}

	interface RoleSaveRequest {
		name: string
		code: string
		description?: string
		type?: RoleType
		level?: number
		permissionIds?: number[]
	}

	interface RoleUpdateRequest {
		id: number
		name?: string
		description?: string
		level?: number
		status?: CommonStatus
		permissionIds?: number[]
	}

	interface RoleAssignUsersRequest {
		roleId: number
		userIds: number[]
	}

	interface SetPermissionsRequest {
		roleId: number
		permissionIds: number[]
	}

	/* ------------------------------- Session ------------------------------- */
	interface SessionItem {
		userId: number
		username?: string
		realName?: string
		nickName?: string
		avatar?: string
		ip?: string
		userAgent?: string
		loginTime?: string
		expiresAt?: string
		device?: string
		os?: string
		browser?: string
		refreshToken?: string
		sessionStatus?: string
		lastActiveAt?: string
		lastRefreshAt?: string
		loginAt?: string
		[key: string]: any
	}

	interface SessionPageQuery {
		current?: number
		pageSize?: number
		keyword?: string
	}

	interface KickSessionRequest {
		userId?: number
		refreshToken?: string
	}

	/* ------------------------------- File ------------------------------- */
	interface FileItem {
		id: number
		name: string
		originalName?: string
		mimeType?: string
		size?: number
		path?: string
		url?: string
		bucket?: string
		extension?: string
		hash?: string
		userId?: number
		uploaderName?: string
		createTime?: string
		updateTime?: string
		[key: string]: any
	}

	interface FilePageQuery {
		current?: number
		pageSize?: number
	}

	/* ------------------------------- Data Permission ------------------------------- */
	type DataScopeType = "ALL" | "ORG_AND_CHILD" | "ORG" | "SELF" | "CUSTOM" | "NONE";
	type DataDimensionType = "DEPT" | "REGION";

	interface DataPermissionResource {
		resourceCode: string
		resourceName: string
		entityName: string
		treeStrategy: string
		visibleScope: {
			dimension: DataDimensionType
			fieldPath: string
			selfFieldPath?: string
		}
		operateScopes: Record<string, {
			dimension: DataDimensionType
			fieldPath: string
			selfFieldPath?: string
		}>
		createOwnershipFields?: {
			deptField: string
			creatorField: string
		}
		supportedActions: string[]
		supportedDimensions: DataDimensionType[]
	}

	interface DataPermissionMetadata {
		resources: DataPermissionResource[]
		scopeOptions: Array<{ value: DataScopeType, label: string }>
		dimensionOptions: Array<{ value: DataDimensionType, label: string }>
		actionOptions: Array<{ value: string, label: string }>
		departments: OrganizationItem[]
	}

	interface DataPermissionRoleScope {
		action: string
		scope: DataScopeType
		dimension: DataDimensionType
		customTargets?: number[] | null
	}

	interface RoleDataPermissionResource {
		resourceCode: string
		enabled: boolean
		scopes: DataPermissionRoleScope[]
	}

	interface RoleDataPermissionConfig {
		roleId: number
		resources: RoleDataPermissionResource[]
	}

	/* ------------------------------- API Permission ------------------------------- */
	interface ApiPermissionItem {
		id: number
		code?: string
		name?: string
		module?: string
		method?: string
		path?: string
		description?: string
		enabled?: boolean
		isBuiltIn?: boolean
		children?: ApiPermissionItem[]
		[key: string]: any
	}

	interface ApiPermissionCategory {
		category: string
		permissions: ApiPermissionItem[]
	}

	interface ApiPermissionModule {
		module: string
		categories: ApiPermissionCategory[]
	}

	interface ApiPermissionToggleRequest {
		id: number
		enabled: boolean
	}

	interface ApiPermissionBatchToggleRequest {
		ids: number[]
		enabled: boolean
	}

	interface SetApiPermissionsRequest {
		roleId: number
		apiPermissionIds: number[]
	}

	/* ------------------------------- Audit ------------------------------- */
	interface SaveAuditEventRequest {
		serviceName: string
		eventType: AuditEventType
		userId?: number
		action: string
		resource: string
		resourceId?: string
		ip?: string
		userAgent?: string
		statusCode?: number
		duration?: number
		metadata?: Record<string, any>
		timestamp: string
	}
}
