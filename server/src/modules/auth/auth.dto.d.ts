import { Request } from "express";
import { PermissionData } from "modules/permission/permission.dto";
import { Role } from "modules/role/role.dto";
/**
 * Authentication related Data Transfer Objects types & interfaces
 */
 export interface UserDto {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    isActive: boolean;
    isActiveAccount?: boolean;
    roleId: string;
    createdAt?: number;
    updatedAt?: number;
    fialedLoginAttempts?: number;
    accountLockUntil?: number;
    isAccountLockout?: boolean;
    profilePicThumbnail?: any;
    role?: {
        id: string;
        name: "ADMIN" | "MANAGER";
        description: string;
        createdAt?: number;
        updatedAt?: number;
    };
}
export interface UserUpdateDto extends UserDto {
    id: string;
}

export interface LoginDto {
    email: string;
    password: string;
    captchaToken: any;
}

export interface SignUpDto extends UserDto {}
export interface ForgotPasswordDto {
    email: string;
    captchaToken: string;
}
export interface ResetPasswordDto {
    id: string;
    token: string;
    password: string;
    confirmPassword: string;
}

export interface User {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    isAdmin: boolean;
    
}
export interface SessionUser extends Request{
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    permissionData: PermissionData[];
    role: Role;
    isActive: boolean;
    isActiveAccount: boolean;
    companyTimezone: string;
    iat: number;
    exp: number;
}