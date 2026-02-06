import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { v4 } from "uuid";

import accessEnv from "config/accessEnv";
import { findOne, findAll, create, update, getById } from "database";
import { response, Response } from "helpers/apiResponse";
import { DATABASE_MODEL } from "database/constants";
import { redis } from "util/Redis";
import { verify } from "util/Captcha";

import {
    LoginDto,
    UserDto,
    UserUpdateDto,
    ForgotPasswordDto,
    ResetPasswordDto,
} from "./auth.dto";

import { logMessage } from "util/Logger";
import MailService from "util/Mailer";
import { passwordGenerator } from "util/passwordGenerator";
// import { QueryTypes } from "sequelize";
import moment from "moment";

interface TokenPayload {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: any;
    isActive: boolean;
    isActiveAccount: boolean;
    permissionData: Record<string, any>;
    companyTimezone: string;
}

interface Permissions {
    permission: {
        id: string;
        name: string;
        role_permission: {
            isAllowed: boolean;
        };
    };
}

interface ResponsePayload extends TokenPayload {}

const SALT_ROUNDS = 10;
const accountLockThreshould = parseInt(
    accessEnv("ACCOUNT_LOCK_THRESHOULD") || 3600
);
const maxFaildLoginAttempts = parseInt(
    accessEnv("FAILD_LOGIN_ATTEMPTS_THRESHOULD") || 10
);
const passwordResetLinkThreshould = parseInt(
    accessEnv("PASSWORD_REST_TOKEN_EXPIRATION_THRESHOLD") || 180
);
const refreshTokenExpThreshold = parseInt(
    accessEnv("REFRESH_TOKEN_EXPIRATION_THRESHOLD") || 86400
);
const tokenExpThreshold = parseInt(
    accessEnv("TOKEN_EXPIRATION_THRESHOLD") || 10800
);

export const login = async (data: LoginDto): Promise<Response> => {
    try {
        const { email, password, captchaToken } = data;
        const isCaptchaEnabled = accessEnv("CAPTCHA_ENABLED") === "true";
        const accountLockThreshould = parseInt(
            accessEnv("ACCOUNT_LOCK_THRESHOULD") || 3600
        );
        const maxFaildLoginAttempts = parseInt(
            accessEnv("FAILD_LOGIN_ATTEMPTS_THRESHOULD") || 10
        );

        // get existing user
        const options = {
            limit: 1,
            include: [DATABASE_MODEL.ROLE],
        };

        let user: UserUpdateDto = await findOne(
            "USER",
            { email, deletedAt: null },
            options
        );
        if (!user) {
            return response(true, 404, "Invalid Credentials");
        }
        if (!user?.role) {
            return response(true, 400, "Invalid Authority");
        }

        if (!user?.isActive) {
            return response(
                true,
                400,
                "Sorry, your account has been deactivated. Please contact your admin"
            );
        }

        const { fialedLoginAttempts, accountLockUntil } = user;

        // Check failed attempt exceeded
        if (
            fialedLoginAttempts &&
            fialedLoginAttempts >= maxFaildLoginAttempts &&
            accountLockUntil &&
            accountLockUntil > moment().unix()
        ) {
            return response(
                true,
                423,
                `You have exceeded the maximum number of login attempts.`,
                {
                    accountLockUntil,
                }
            );
        }

        // verify captcha
        if (isCaptchaEnabled) {
            const isCaptchaVerified = await verify(captchaToken);
            if (!isCaptchaVerified) {
                return response(
                    true,
                    500,
                    `Something is wrong with your network connection, please make sure you are connected to the internet!`
                );
                // const newLockUntil = moment().unix() + accountLockThreshould;
                // await update("USER", {
                //     id: user.id,
                //     fialedLoginAttempts:
                //         maxFaildLoginAttempts === (fialedLoginAttempts || 0)
                //             ? 0
                //             : (fialedLoginAttempts || 0) + 1,
                //     accountLockUntil: newLockUntil,
                // });
                // return response(
                //     true,
                //     429,
                //     `Security Error. Illegal access detected!, Your account is locked until ${moment(
                //         newLockUntil
                //     )} `
                // );
            }
        }

        const validate = await bcrypt.compare(password, user.password);

        if (!validate) {
            // Update failed attempt count
            await update("USER", {
                id: user.id,
                fialedLoginAttempts:
                    maxFaildLoginAttempts === (fialedLoginAttempts || 0)
                        ? 0
                        : (fialedLoginAttempts || 0) + 1,
                accountLockUntil: moment().unix() + accountLockThreshould,
            });
            return response(true, 400, "Invalid credentials");
        }

        // Reset failed attempts
        await update("USER", {
            id: user.id,
            fialedLoginAttempts: 0,
            accountLockUntil: 0,
        });

        const roleId = user.role.id;

        const permissions = await findAll(
            "ROLE",
            { id: roleId },
            {
                include: [DATABASE_MODEL.PERMISSION],
            }
        );

        const permission = permissions.map(({ permission }: Permissions) => ({
            id: permission.id,
            name: permission.name,
            isAllowed: permission?.role_permission?.isAllowed,
        }));

        user = { ...user };

        const {
            id,
            firstName,
            lastName,
            role,
            isActive,
            isActiveAccount,
            profilePicThumbnail,
        } = user;

        const company = await findOne("COMPANY",{});
        /*
         * TODO: handle boolean attributes
         */
        const tokenPayload: TokenPayload = {
            id,
            email,
            firstName,
            lastName,
            role,
            isActive: Boolean(isActive),
            isActiveAccount: Boolean(isActiveAccount),
            permissionData: permission.map((v: any) => {
                return { name: v.name, isAllowed: v.isAllowed };
            }),
            companyTimezone: company?.timezone ? company?.timezone.split(" ")[0] : null,
        };

        const responsePayload: ResponsePayload = {
            ...tokenPayload,
        };

        /* 
        TODO:: [Redis => Move role permissiion to  redisUserData]
         */
        await redis.set(roleId, JSON.stringify(permission));

        const redisUserData = {
            id,
            firstName,
            lastName,
            role,
            isActive,
        };

        await redis.set(user.id, JSON.stringify(redisUserData));

        const tokenPayloadForJwt = Object.assign(tokenPayload || {});
        if (tokenPayloadForJwt?.permissionData) {
            delete tokenPayloadForJwt.permissionData;
        }

        // Sign Token
        const token = await jwt.sign(
            tokenPayloadForJwt,
            accessEnv("ACCESS_TOKEN_SECRET"),
            { expiresIn: tokenExpThreshold }
        );

        // refresh token
        const refreshToken = await jwt.sign(
            { userId: id },
            accessEnv("REFRESH_TOKEN_SECRET"),
            {
                expiresIn: refreshTokenExpThreshold,
            }
        );

        const hashedRefreshToken = await bcrypt.hash(refreshToken, SALT_ROUNDS);

        //save refresh token in redis
        await redis.set(`refreshToken-${id}`, hashedRefreshToken);

        return response(false, 200, "Logged in Successfully", {
            token,
            refreshToken,
            user: { ...responsePayload },
            profilePicThumbnail,
        });
    } catch (error) {
        logMessage("error", error);
        console.log(error);
        return response(
            true,
            500,
            "Error occurred while authenticating user",
            {}
        );
    }
};

export const refreshToken = async (
    previousToken: string,
    refreshToken: string
): Promise<Response> => {
    try {
        if (!previousToken || !refreshToken) {
            return response(true, 401, "Unauthorized!");
        }

        const decoded: any = jwt.decode(
            previousToken,
            accessEnv("ACCESS_TOKEN_SECRET")
        );

        if (!decoded) {
            return response(true, 401, "Unauthorized!");
        }

        const currentRefreshToken: any = await redis.get(
            `refreshToken-${decoded?.id}`
        );

        if (!currentRefreshToken) {
            return response(true, 401, "Unauthorized!");
        }

        const isRefreshTokenMatching = await bcrypt.compare(
            refreshToken,
            currentRefreshToken
        );

        if (!isRefreshTokenMatching) {
            return response(true, 401, "Unauthorized!");
        }

        delete decoded.iat;
        delete decoded.exp;

        const newToken = await jwt.sign(
            decoded,
            accessEnv("ACCESS_TOKEN_SECRET"),
            { expiresIn: tokenExpThreshold }
        );

        return response(false, 200, "Session Restore Successfully", {
            newToken,
            user: decoded,
        });
    } catch (error) {
        logMessage("error", error);
        console.log(error);
        return response(true, 401, "Error occurred!", {});
    }
};

export const logout = async (
    user: any,
    accessToken: string,
    refreshToken: string
): Promise<Response> => {
    try {
        const { id } = user;
        const accessUser: any = jwt.decode(
            accessToken,
            accessEnv("ACCESS_TOKEN_SECRET")
        );
        const refreshTokenUser: any = jwt.decode(
            refreshToken,
            accessEnv("REFRESH_TOKEN_SECRET")
        );

        // const sessionUser = await getById("USER", id);
        // if (!sessionUser) {
        //     return response(true, 401, "Error accurred!");
        // }

        // decode each token and remove refresh token to prevent token hijack
        await redis.del(`refreshToken-${id}`);
        await redis.del(`refreshToken-${refreshTokenUser.userId}`);
        await redis.del(`refreshToken-${accessUser.id}`);
        await redis.del(id);

        return response(false, 200, "logout Successfully");
    } catch (error) {
        logMessage("error", error);
        console.log(error);
        return response(true, 500, "Error occurred!", {});
    }
};

// Create roles
export const signUp = async (data: UserDto): Promise<Response> => {
    try {
        const { email, roleId, firstName, lastName } = data; // Check whether the email is available already.

        const options = {
            limit: 1,
        };

        const existingUser = await findOne("USER", { email }, options);

        if (existingUser) {
            return response(true, 422, "Email has already been taken");
        }

        //TODO: Need to remove this library
        const passwordOptions = { length: 10 };
        const password = passwordGenerator(passwordOptions);

        const hash = await bcrypt.hash(password, SALT_ROUNDS);
        const user: UserUpdateDto = {
            id: v4(),
            password: hash,
            firstName,
            lastName,
            email,
            roleId,
            isActive: false,
        };
        const userCreateResults = await create("USER", user);

        if (!userCreateResults) {
            return response(true, 400, "Error occured while creating the user");
        }

        const Mail = new MailService();

        const confirmationUrl = `${accessEnv("CLIENT_HOST")}/#/login`;

        // send email
        const info = await Mail.sendMail({
            to: email,
            subject: "Welcome",
            templated: true,
            templateType: "WELCOME",
            content: { confirmationUrl, email, password },
        });

        if (!info) {
            return response(
                true,
                400,
                "Error occured while sending validation email"
            );
        }

        const { password: _, ...restUser } = user;

        return response(false, 201, "New User has been created successfully.", {
            ...restUser,
        });
    } catch (error) {
        logMessage("error", error);
        return response(true, 500, "Error occurred while creating user", {});
    }
};

export const forgotPassword = async (
    data: ForgotPasswordDto
): Promise<Response> => {
    try {
        const isCaptchaEnabled = accessEnv("CAPTCHA_ENABLED") === "true";

        const { email, captchaToken } = data;
        const options = { limit: 1 };

        const user = await findOne("USER", { email }, options);

        if (!user) {
            return response(true, 404, "Invalid email address");
        }
        // Already sent validation
        if (user?.passwordResetLinkExpireOn >= moment().unix()) {
            return response(
                true,
                423,
                `Password reset link is already sent. Please retry after ${
                    passwordResetLinkThreshould / 60
                } minitues`,
                { 
                    passwordResetLinkExpireOn: user?.passwordResetLinkExpireOn,
                    passwordResetLinkThreshould: passwordResetLinkThreshould
                }
            );
        }
        // verify captcha
        if (isCaptchaEnabled) {
            const isCaptchaVerified = await verify(captchaToken);
            const accountLockUntil = moment().unix() + accountLockThreshould;
            if (!isCaptchaVerified) {
                await update("USER", {
                    id: user.id,
                    fialedLoginAttempts: maxFaildLoginAttempts,
                    accountLockUntil,
                });
                return response(
                    true,
                    429,
                    `Security Error. Illegal access detected!, Your account is locked until ${moment(
                        accountLockUntil
                    )} `
                );
            }
        }

        const SECRET_KEY = `${user.password}-${accessEnv(
            "ACCESS_TOKEN_SECRET"
        )}`;
        const payload = { userId: user.id, email };

        // Sign Token
        const token = await jwt.sign(payload, SECRET_KEY, {
            expiresIn: passwordResetLinkThreshould,
        });

        const passwordResetUrl = `${accessEnv(
            "CLIENT_HOST"
        )}/#/user/reset-password/${user.id}/${token}`;

        const Mail = new MailService();

        // send email
        const info = await Mail.sendMail({
            to: email,
            subject: "Password Reset",
            templated: true,
            templateType: "PASSWORD_RESET",
            content: { passwordResetUrl, name: user?.firstName },
        });

        if (!info) {
            return response(true, 400, "Error occured while reset password");
        }

        await update("USER", {
            id: user.id,
            passwordResetLinkExpireOn:
                moment().unix() + passwordResetLinkThreshould,
        });

        return response(
            false,
            200,
            "Password reset link is sent to your registerd email.",
            {}
        );
    } catch (error) {
        console.log(error);
        logMessage("error", error);
        return response(true, 500, "Error occurred while reset password", {});
    }
};

/**
 * Change Password
 */
export const resetPassword = async (
    data: ResetPasswordDto
): Promise<Response> => {
    try {
        const { id, password, confirmPassword, token } = data;

        if (password !== confirmPassword) {
            return response(
                true,
                400,
                "Confirm password & New Password didn't match"
            );
        }

        const user = await getById("USER", id);
        const { password: currentPassword } = user;

        const SECRET_KEY = `${currentPassword}-${accessEnv(
            "ACCESS_TOKEN_SECRET"
        )}`;

        await jwt.verify(token, SECRET_KEY, (err: any, decoded: any) => {
            if (err) throw new Error(err);
            const { userId, email } = decoded;
            if (userId !== id) throw new Error("Invalid user");
            findOne("USER", { id: userId, email }, { limit: 1 }).then(
                (result: any) => {
                    if (!result) throw new Error("This password reset link has been expired or invalid");
                }
            );
        });

        const hash = await bcrypt.hash(password, SALT_ROUNDS);
        const isPreviousPassword = await bcrypt.compare(password, currentPassword);
        if(isPreviousPassword){
            return response (
                true,
                400,
                "Your new password cannot be the same as your old password"
            )
        }

        const saveData = { id, password: hash, passwordResetLinkExpireOn: 0 };

        const result = await update("USER", saveData);
        if (!result) {
            return response(true, 400, "Error occured while reset password");
        }

        return response(false, 200, "Password updated successfully.", {});
    } catch (error) {
        logMessage("error", error);
        return response(true, 500, "This password reset link has been expired or invalid", {});
    }
};
