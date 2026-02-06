export interface CreateRoleDto {
    name: string;
    description: string;
}

export interface UpdateRoleDto extends CreateRoleDto {
    id: string;
}
 
export interface Role {
    id: string;
    name: string;
    description: string;
    permissions: any;
    isActive: boolean;
    createdAt: number;
    updatedAt: number;
}