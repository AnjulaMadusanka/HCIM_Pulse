import bcrypt from "bcrypt";
// import moment from "moment";
import { Transaction, Op, QueryTypes, WhereAttributeHash } from "sequelize";
import { getSequelize as sequelize } from "database/datasource";
import { redis } from "../../util/Redis";
import { pickBy, identity, omitBy, isNil } from "lodash";

import { findOne, create, getById, update, findAll, rawQuery } from "database";
import accessEnv from "config/accessEnv";
import { response, Response } from "helpers/apiResponse";
import { passwordGenerator } from "util/passwordGenerator";
import FileType from "file-type";
import { DATABASE_MODEL } from "database/constants";
import { KeyValueObject } from "common";
import {
    CreateUserDto,
    UpdateUserDto,
    UpdatePasswordDto,
    ChangePasswordDto,
    DBUserRecordDto,
} from "./user.dto";
import {
    SUPPORTED_IMAGE_FORMATS,
    SUPPORTED_IMAGE_EXTENSTIONS,
} from "util/Core";
import { logMessage } from "util/Logger";
import MailService from "util/Mailer";
import FileStorage, { PROFILE_IMAGE_BUCKET } from "util/FileStorage";
import moment from "moment";

const SALT_ROUNDS = 10;

export const MAX_FILE_SIZE = 1024 * 1024 * 2; // 2MB

/**
 * Create User
 */
export const createUser = async (
    data: CreateUserDto,
    sessionUser: any
): Promise<Response> => {
    try {
        const connections: any = sequelize();
        const result = await connections.hcim.transaction(
            async (transaction: Transaction) => {
                const { firstName, lastName, email, roleId, isActive } = data;

                console.log({ sessionUser });

                if (sessionUser?.role?.name === "SUPER_ADMIN") {
                    return response(true, 403, "Access Denied");
                }
                //check email unique
                const res = await findOne(
                    "USER",
                    { email, deletedAt: null },
                    { transaction }
                );
                if (res) {
                    return response(true, 422, "Email has already been taken");
                }

                //check user
                const role = await findOne(
                    "ROLE",
                    { id: roleId },
                    { transaction }
                );
                if (!role) {
                    return response(true, 422, "Invalid authority");
                }

                const allowedPermissions = sessionUser.permissionData.map(
                    (v: any) => v.isAllowed && v.name
                );

                const isAllowedToCreateRole = allowedPermissions.find(
                    (p: any) => p === `CREATE_${role.name}_USER`
                );
                if (!isAllowedToCreateRole) {
                    return response(true, 403, "Access Denied");
                }

                const url = `${accessEnv("CLIENT_HOST")}/#/user/login`;
                const templateType = "USER_CREATE_TEMPLATE";
                const passwordOptions = { length: 10 };
                const password = passwordGenerator(passwordOptions);
                const Mail = new MailService();

                // send email
                const info = await Mail.sendMail({
                    to: email,
                    subject: "Welcome to HCIM Pulse",
                    templated: true,
                    templateType,
                    content: {
                        url,
                        email,
                        password,
                        name: `${firstName}`,
                    },
                });
                if (!info) {
                    return response(true, 400, "Error occured sending email");
                }

                const hash = await bcrypt.hash(password, SALT_ROUNDS);
                const user: DBUserRecordDto = {
                    firstName,
                    lastName,
                    email,
                    isActive,
                    roleId: role.id,
                    password: hash,
                };
                const result = await create("USER", user, { transaction });
                if (!result) {
                    return response(
                        true,
                        400,
                        "Error occured while creating user"
                    );
                }

                return response(
                    false,
                    201,
                    "New User has been created successfully.",
                    {}
                );
            }
        );
        return result;
    } catch (error) {
        logMessage("error", error);
        console.log("errorcu", error);
        return response(true, 500, "Error occurred while creating user", {});
    }
};

/**
 * Update User
 */
export const updateUserById = async (
    id: string,
    data: UpdateUserDto,
    sessionUser: any
): Promise<Response> => {
    try {
        const connections: any = sequelize();
        const result = await connections.hcim.transaction(
            async (t: Transaction) => {
                if (sessionUser?.role?.name === "SUPER_ADMIN") {
                    return response(true, 403, "Access Denied");
                }
                // const { firstName, lastName, email, roleId, isActive } = data;

                console.log({ data });

                if (data?.isActive === false) {
                    const isAccountManager = await findOne("JOB", {
                        deletedAt: null,
                        accountManagerId: id,
                    });
                    if (isAccountManager) {
                        return response(
                            true,
                            422,
                            "This user cannot be inactivated as there is a related job(s)"
                        );
                    }
                }

                const currentData = await getById("USER", id, {
                    include: [DATABASE_MODEL.ROLE],
                });
                if (!currentData) {
                    return response(true, 404, "User could not be found");
                }

                if (currentData.id !== sessionUser.id) {
                    //check user
                    const role = await findOne("ROLE", {
                        id: currentData.roleId,
                    });
                    if (!role) {
                        return response(true, 422, "Invalid authority");
                    }
                    const allowedPermissions = sessionUser.permissionData.map(
                        (v: any) => v.isAllowed && v.name
                    );
                    const isAllowedToCreateRole = allowedPermissions.find(
                        (p: any) => p === `UPDATE_${role.name}_USER`
                    );
                    if (!isAllowedToCreateRole) {
                        return response(true, 403, "Access Denied");
                    }
                }

                if (data?.email) {
                    const where = {
                        [Op.and]: [
                            { email: { [Op.eq]: data.email } },
                            { id: { [Op.ne]: id } },
                            { deletedAt: null },
                        ],
                    };
                    const options = { limit: 1, raw: true, transaction: t };
                    const res = await findOne("USER", where, options);

                    if (res) {
                        return response(
                            true,
                            422,
                            "Email has already been taken"
                        );
                    }
                }

                let updateData = omitBy(
                    data,
                    (field: any) => isNil(field) || field === ""
                );
                console.log({ updateData });

                const result = await update("USER", updateData, {
                    transaction: t,
                });

                if (!result) {
                    return response(
                        true,
                        500,
                        "Error occured while updating user"
                    );
                }

                const role = await getById("ROLE", result.roleId);

                const updatedData = {
                    id,
                    firstName: result.firstName,
                    lastName: result.lastName,
                    email: result.email,
                    roleId: result.roleId,
                    role,
                    isActive: result.isActive,
                };
                const userData = await redis.get(id);
                const existingUserData = userData ? JSON.parse(userData) : null;
                if (existingUserData) {
                    existingUserData.isActive = result.isActive;
                    await redis.set(id, JSON.stringify(existingUserData));
                }

                return response(
                    false,
                    200,
                    "User updated successfully.",
                    updatedData
                );
            }
        );
        return result;
    } catch (error) {
        console.log(error);
        logMessage("error", error);
        return response(true, 500, "Error occurred while updating user", {});
    }
};

/**
 * Get User By Id
 */
export const getUserById = async (
    id: string,
    sessionUser: any
): Promise<Response> => {
    try {
        const user = await findOne("USER", { id });
        if (!user) {
            return response(true, 404, "User could not be found!");
        }

        if (user.id !== sessionUser.id) {
            const role = await findOne("ROLE", { id: user.role?.id });
            if (!role) {
                return response(true, 422, "Invalid authority");
            }
            const allowedPermissions = sessionUser.permissionData.map(
                (v: any) => v.isAllowed && v.name
            );
            const isAllowedToCreateRole = allowedPermissions.find(
                (p: any) => p === `READ_${role.name}_USER`
            );
            if (!isAllowedToCreateRole) {
                return response(true, 403, "Access Denied");
            }
        }

        const { password: _, ...restProps } = user;

        return response(false, 200, "User recieved successfully.", restProps);
    } catch (error) {
        logMessage("error", error);
        return response(true, 500, "Error occurred while get user", {});
    }
};

/**
 * Get Users
 */
export const getUsers = async (
    queryOpts: KeyValueObject,
    sessionUser: any
): Promise<Response> => {
    try {
        const query = pickBy(queryOpts, identity) as WhereAttributeHash;
        const { id } = query;
        const roles = await findAll(
            "ROLE",
            {},
            {
                attributes: ["name", "id"],
            }
        );

        const allowedPermissions = sessionUser.permissionData.map(
            (v: any) => v.isAllowed && v.name
        );
        const roleIds = [];
        for (const { name, id } of roles) {
            if (
                allowedPermissions.some((p: any) => p === `READ_${name}_USER`)
            ) {
                roleIds.push(id);
            }
        }

        if (id) {
            const result = await findOne("USER", { id }, {});
            if (result.id !== sessionUser.id) {
            }
            if (!result) {
                return response(true, 404, "Users could not be found!");
            }

            return response(false, 200, "Users retrieved successfully", result);
        }

        if (queryOpts?.type === "userList") {
            const param: any = queryOpts?.params
                ? JSON.parse(queryOpts?.params)
                : null;
            const sort: any = queryOpts?.sort
                ? JSON.parse(queryOpts?.sort)
                : null;
            const filter: any = queryOpts?.filter
                ? JSON.parse(queryOpts?.filter)
                : null;

            const currentPage = param?.current - 1;

            const limit = param?.pageSize;

            const offset =
                param?.current !== 1 ? param?.pageSize * currentPage : 0;

            let ORDER_BY: any = "firstName ASC";

            if (sort?.name && sort?.name === "descend") {
                ORDER_BY = "firstName DESC";
            }

            if (sort?.role) {
                const sorter = sort?.role === "ascend" ? "ASC" : "DESC";
                ORDER_BY = ORDER_BY + ` , roleName ${sorter}`;
            }

            if (sort?.status) {
                const sorter = sort?.status === "ascend" ? "ASC" : "DESC";
                ORDER_BY = ORDER_BY + ` , isActive ${sorter}`;
            }

            /* prevent fetch super admin */
            let where: any =
                " uId IS NOT NULL AND roleName != 'SUPER_ADMIN' AND deletedAt IS NULL ";
            let filterStatus;
            if (filter?.status && filter?.status?.length > 0) {
                filterStatus = filter?.status[0] === "Active" ? true : false;
                where = where + ` AND isActive = :filterStatus `;
            }

            const totalUsers = await rawQuery(
                `
                SELECT
                    Count(*) as count
                FROM
                    (
                    SELECT
                        u.id,
                        u.id as uId,
                        u.first_name as firstName,
                        u.last_name as lastName,
                        u.email as email,
                        u.is_active as isActive,
                        IF(u.is_active, 'active', 'inactive') as status,
                        u.deleted_at as deletedAt,
                        r.name as roleName
                    FROM
                        user u
                    LEFT JOIN role r
                    ON
                        u.role_id = r.id
                    GROUP BY
                        u.id) as temp
                WHERE
                    ${where}
                    AND LOWER(CONCAT(firstName, lastName, email, status, roleName))
                    LIKE LOWER(REPLACE(:searchQuery, " ", "%"))
             ;`,
                {
                    raw: true,
                    mapToModel: true,
                    nest: true,
                    model: "USER",
                    type: QueryTypes.SELECT,
                    replacements: {
                        searchQuery: param?.keywords
                            ? `%${param.keywords
                                  ?.replace(/-|\s/g, "")
                                  .toLocaleLowerCase()}%`
                            : `% %`,
                        filterStatus,
                    },
                }
            );

            const users = await rawQuery(
                `
                SELECT
                    *
                FROM
                    (
                    SELECT
                        u.id,
                        u.id as uId,
                        u.first_name as firstName,
                        u.last_name as lastName,
                        u.email,
                        u.is_active as isActive,
                        IF(u.is_active, 'active', 'inactive') as status,
                        u.deleted_at as deletedAt,
                        r.name as 'role.name',
                        r.name as roleName,
                        r.id as 'role.id'
                    FROM
                        user u
                    LEFT JOIN role r
                                        ON
                        u.role_id = r.id
                    GROUP BY
                        u.id) as temp
                    WHERE ${where} 
                    AND  LOWER(CONCAT(firstName, lastName, email, status, roleName))
                    LIKE LOWER(REPLACE(:searchQuery, " ", "%"))
                    ORDER BY ${ORDER_BY}
                    LIMIT :limit OFFSET :offset
                    ;
                        `,
                {
                    raw: true,
                    mapToModel: true,
                    nest: true,
                    model: "JOB",
                    type: QueryTypes.SELECT,

                    replacements: {
                        offset: offset || 0,
                        limit: limit || 10,
                        searchQuery: param?.keywords
                            ? `%${param.keywords
                                  ?.replace(/-|\s/g, "")
                                  .toLocaleLowerCase()}%`
                            : `% %`,

                        filterStatus,
                    },
                }
            );
            if (!users) {
                return response(true, 404, "Users could not be found!");
            }

            const finalResult = {
                totalUsers: totalUsers[0]?.count,
                result: users,
            };

            return response(false, 200, "Users recieved ==.", finalResult);
        } else {
            const result = await rawQuery(
                `SELECT 
                    u.id,
                    u.first_name,
                    u.last_name,
                    CONCAT(u.first_name, ' ' ,u.last_name) name,
                    u.email,
                    u.is_active,
                    u.deleted_at as deletedAt,
                    r.name as 'role.name',
                    r.id as 'role.id'
                FROM user u
                LEFT JOIN role r
                ON u.role_id = r.id
                where r.name != 'SUPER_ADMIN' AND u.deleted_at IS NULL AND u.is_active = 1
                group by u.id
                order by u.first_name asc
                ;`,
                {
                    raw: true,
                    mapToModel: true,
                    nest: true,
                    model: "USER",
                    type: QueryTypes.SELECT,
                    replacements: {
                        // userId: id,
                        // roleId,
                        roleIds: roleIds.length > 0 ? roleIds : null,
                    },
                }
            );

            if (!result) {
                return response(true, 404, "Users could not be found!");
            }

            return response(false, 200, "Users recieved successfully.", result);
        }
    } catch (error) {
        console.log(error);
        logMessage("error", error);
        return response(true, 500, "Error occurred while get users", {});
    }
};

/**
 * Change Password
 */
export const changePassword = async (
    id: string,
    data: UpdatePasswordDto,
    sessionUser: any
): Promise<Response> => {
    try {
        const { currentPassword, newPassword, adminPassword } = data;
        const user = await getById("USER", id);

        if (!user) {
            return response(true, 404, "User could not be found!");
        }

        if (sessionUser?.role.name === "ADMIN" && sessionUser.id !== id) {
            // Admin change other users' passwords
            const adminUser = await getById("USER", sessionUser?.id);
            const doAdminPasswordMatch = await bcrypt.compare(
                adminPassword,
                adminUser.password
            );
            if (!doAdminPasswordMatch) {
                return response(true, 422, "Admin Password is incorrect");
            }
        } else {
            // user change current password
            if (sessionUser?.id !== id) {
                return response(true, 403, "Access Denied");
            }
            const doPasswordMatch = await bcrypt.compare(
                currentPassword,
                user.password
            );

            if (!doPasswordMatch) {
                return response(true, 422, "Current password is not matched");
            }
        }

        const doPasswordCompare = await bcrypt.compare(
            newPassword,
            user.password
        );

        if (doPasswordCompare) {
            return response(
                true,
                422,
                "New password cannot be the same as the old password"
            );
        }

        const hash = await bcrypt.hash(newPassword, SALT_ROUNDS);

        const saveData = { id, password: hash };

        const result = await update("USER", saveData);
        if (!result) {
            return response(true, 400, "Error occured while changing password");
        }
        // send email
        const loginURL = `${accessEnv("CLIENT_HOST")}/#/user/login`;

        const Mail = new MailService();
        const info = await Mail.sendMail({
            to: user.email,
            subject: "HCIM - Password Change",
            templated: true,
            templateType: "PASSWORD_CHANGE",
            content: {
                name: user.firstName,
                email: user.email,
                newPassword: newPassword,
                loginURL: loginURL,
            },
        });

        if (!info) {
            return response(true, 400, "Error occured while change password");
        }

        return response(false, 200, "Password updated successfully.", {});
    } catch (error) {
        logMessage("error", error);
        return response(true, 500, "Error occurred while change password", {});
    }
};

/**
 * Inital password for web app when first login
 * isActiveAccount=true
 */
export const changeInitialPassword = async (
    id: string,
    data: ChangePasswordDto,
    sessionUser: any
): Promise<Response> => {
    try {
        const { password } = data;

        if (sessionUser?.id !== id) {
            return response(true, 403, "Access Denied");
        }

        const user = await getById("USER", id);
        if (!user) {
            return response(true, 404, "User could not be found!");
        }

        if (Boolean(user.isActiveAccount)) {
            return response(true, 400, "Initial password already changed!");
        }

        const doPasswordCompare = await bcrypt.compare(password, user.password);
        if (doPasswordCompare) {
            return response(
                true,
                400,
                "New password cannot be the same as the old password"
            );
        }

        const hash = await bcrypt.hash(password, SALT_ROUNDS);

        const saveData = { id, password: hash, isActiveAccount: true };

        const result = await update("USER", saveData);
        if (!result) {
            return response(true, 400, "Error occured while changing user");
        }
        return response(false, 200, "Password changed successfully.", {});
    } catch (error) {
        logMessage("error", error);
        return response(true, 500, "Error occurred while change password", {});
    }
};

export const getUsersByRole = (role: string) => {
    try {
        const usersByRole = findAll("ROLE", { name: role });
        if (!usersByRole) {
            return response(true, 404, "User role could not be found!");
        }

        // console.log(usersByRole);
        // must change
        return response(false, 201, "Password changed successfully.", {});
    } catch (error) {
        logMessage("error", error);
        return response(
            true,
            500,
            "Error occurred while getting users by role",
            {}
        );
    }
};

// view user profile
export const getUserProfileById = async (id: string): Promise<Response> => {
    try {
        if (!id) {
            return response(true, 401, "Unauthorized");
        }
        const user = await getById("USER", id, {
            include: [DATABASE_MODEL.ROLE],
        });

        if (!user) {
            return response(true, 404, "User profile could not be found!");
        }

        const { password: _, ...rest } = user;

        return response(
            false,
            200,
            "User profile recieved successfully.",
            rest
        );
    } catch (error) {
        logMessage("error", error);
        return response(true, 500, "Error occurred while get user", {});
    }
};

export const getUserProfileImageById = async (
    id: string,
    sessionUser: any
): Promise<Response> => {
    try {
        if (sessionUser?.id !== id) {
            return response(true, 403, "Access Denied");
        }
        const user = await getById("USER", id);

        if (!user) {
            return response(true, 404, "User profile not found");
        }

        let profilePictureUrl = "";
        const { profilePicRef } = user;
        if (profilePicRef) {
            const fileObjectKey = profilePicRef.Key ? profilePicRef.Key : null;
            // const eTag = profilePicRef.ETag ? profilePicRef.ETag : null;
            if (fileObjectKey) {
                const fileStorage = new FileStorage();
                profilePictureUrl = await fileStorage.getSignedUrl(
                    PROFILE_IMAGE_BUCKET,
                    fileObjectKey,
                    user.firstName
                );
            }
        }

        return response(
            false,
            200,
            "User profile picture recieved successfully.",
            { profilePictureUrl }
        );
    } catch (error) {
        logMessage("error", error);
        return response(
            true,
            500,
            "Error occurred while getting user profile image",
            {}
        );
    }
};

export const updateUserProfileImageById = async (
    id: string,
    file: any,
    sessionUser: any
): Promise<Response> => {
    try {
        if (sessionUser?.id !== id) {
            return response(true, 403, "Access Denied");
        }
        const user = await getById("USER", id);
        if (!user) {
            return response(true, 404, "User profile not found");
        }

        const { size, originalname, mimetype } = file;

        const checkFileType: any = await FileType.fromBuffer(file.buffer);

        if (
            !checkFileType ||
            !SUPPORTED_IMAGE_EXTENSTIONS.includes(checkFileType.ext)
        ) {
            return response(true, 422, ` File format is not acceptable.`);
        }

        if (originalname !== "blob") {
            return response(
                true,
                422,
                `${originalname} File format is not acceptable.`
            );
        }

        if (size && size > MAX_FILE_SIZE) {
            return response(true, 413, `${originalname} File too large.`);
        }

        if (file && !SUPPORTED_IMAGE_FORMATS.includes(mimetype)) {
            return response(
                true,
                422,
                `${originalname} File format is not acceptable.`
            );
        }

        // const fileStorage = new FileStorage();

        // const doesBucketExist = await fileStorage.doesBucketExist(
        //     PROFILE_IMAGE_BUCKET
        // );

        // if (!doesBucketExist) {
        //     await fileStorage.createBucket(PROFILE_IMAGE_BUCKET);
        // }

        // const objectKey = `${id}/${moment().unix()}`;

        // const upload = await fileStorage.upload(
        //     PROFILE_IMAGE_BUCKET,
        //     file.buffer,
        //     objectKey
        // );

        // const uploadRef = {
        //     ETag: upload.ETag,
        //     Key: objectKey,
        // };

        // const profilePicRef = JSON.stringify(uploadRef);

        const updateUserImageResults = await update("USER", {
            id,
            profilePicThumbnail: file.buffer,
        });

        // console.log(updateUserImageResults);

        if (!updateUserImageResults) {
            return response(
                true,
                500,
                "Error occured while updating user profile image"
            );
        }

        return response(
            false,
            200,
            "User profile picture updated successfully.",
            { profilePicThumbnail: updateUserImageResults.profilePicThumbnail }
        );
    } catch (error) {
        logMessage("error", error);
        return response(
            true,
            500,
            "Error occurred while updating user profile image",
            {}
        );
    }
};

/**
 * Check User Email
 */
export const checkUserEmail = async (email: string): Promise<Response> => {
    try {
        const result = await findOne("USER", { email, deletedAt: null }, {});
        if (result) {
            return response(true, 200, "Email has already been taken.", {
                message: "Email has already been taken.",
                isAlreadyTaken: true,
            });
        }
        return response(false, 200, "", {
            message: "",
            isAlreadyTaken: false,
        });
    } catch (error) {
        console.log(error);
        logMessage("error", error);
        return response(true, 500, "Error occurred while check email", {});
    }
};

/**
 * Update profile
 */
export const updateUserProfile = async (
    data: UpdateUserDto,
    sessionUser: any
): Promise<Response> => {
    try {
        const { id } = sessionUser;
        const { firstName, lastName } = data;

        const currentData = await getById("USER", id);
        if (!currentData) {
            return response(true, 404, "User could not be found!");
        }

        const user = {
            id,
            firstName,
            lastName,
        };

        const result = await update("USER", user);

        if (!result) {
            return response(true, 500, "Error occured while updating user");
        }

        const updatedData = {
            id,
            firstName: result.firstName,
            lastName: result.lastName,
            email: result.email,
        };

        return response(
            false,
            200,
            "Profile updated successfully.",
            updatedData
        );
    } catch (error) {
        console.log(error);
        logMessage("error", error);
        return response(true, 500, "Error occurred while updating profile", {});
    }
};

/**
 * Delete User
 */
export const deleteUserById = async (
    id: string,
    sessionUser: any
): Promise<Response> => {
    try {
        const connections: any = sequelize();
        const result = await connections.hcim.transaction(
            async (t: Transaction) => {
                if (sessionUser?.role?.name === "SUPER_ADMIN") {
                    return response(true, 403, "Access Denied");
                }

                const currentData = await getById("USER", id, {
                    include: [DATABASE_MODEL.ROLE],
                });
                if (!currentData) {
                    return response(true, 404, "User could not be found!");
                }

                const loggedSession = await redis.get(id);

                if (currentData.id === sessionUser.id || loggedSession) {
                    return response(
                        true,
                        400,
                        " Logged in user cannot be deleted"
                    );
                }

                if (currentData.id !== sessionUser.id) {
                    //check user
                    const role = await findOne("ROLE", {
                        id: currentData.roleId,
                    });
                    if (!role) {
                        return response(true, 422, "Invalid authority");
                    }
                    const allowedPermissions = sessionUser.permissionData.map(
                        (v: any) => v.isAllowed && v.name
                    );
                    const isAllowedToDeleteRole = allowedPermissions.find(
                        (p: any) => p === `DELETE_${role.name}_USER`
                    );
                    if (!isAllowedToDeleteRole) {
                        return response(true, 403, "Access Denied");
                    }
                }

                const job = await findOne("JOB", {
                    accountManagerId: id,
                    deletedAt: null,
                });
                if (job) {
                    return response(
                        true,
                        422,
                        "This user has related resources"
                    );
                }

                const user = {
                    id,
                    deletedAt: moment().unix(),
                    deletedBy: sessionUser.id,
                };

                const result = await update("USER", user, { transaction: t });

                if (!result) {
                    return response(
                        true,
                        500,
                        "Error occured while deleting user"
                    );
                }

                return response(false, 200, "User deleted successfully.", {
                    id,
                });
            }
        );
        return result;
    } catch (error) {
        console.log(error);
        logMessage("error", error);
        return response(true, 500, "Error occurred while deleting user", {});
    }
};
