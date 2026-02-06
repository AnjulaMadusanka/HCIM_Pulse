/**
 * User related Data Transfer Objects types & interfaces
 */

// Data Transfer Object on creating a record in database
export interface DBUserRecordDto extends CreateUserDto {}

// Data Transfer Object received by server to create a user object
export interface CreateUserDto extends UpdateUserDto {
    password: string;
}

// Data Transfer Object received by server to update a user object
export interface UpdateUserDto {
    firstName: string;
    lastName: string;
    email: string;
    isActive: boolean;
    roleId: string;
}
export interface UpdatePasswordDto {
    adminPassword?: string;
    currentPassword: string;
    newPassword: string;
}

export interface ChangePasswordDto {
    password: string;
}

export interface UpdateActiveStatusDto {
    isActive: boolean;
    reason: string;
}
