export interface IPermissionData {
    roleId: string;
    permissions: Array<string>;
}

export interface IExistingPermissionData {
    permission: {
        id: string;
        role_permission: { id: string; permission_id: string };
    };
}

export interface RolePermission {
    name: string;
    id: string;
    permission: IExistingPermissionData;
}

export interface RoleHasPermissionData {
    id: string;
    isAllowed: boolean;
    roleId: string;
    permissionId: string;
}
export interface PermissionData {
    id: string;
    name: string;
    description: string;
    createdAt: number;
    updatedAt: number;
    isAllowed: boolean;
}