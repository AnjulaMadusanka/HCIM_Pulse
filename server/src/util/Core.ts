import moment from "moment";
import { Buffer } from "buffer";
import { KeyValueObject } from "common";
// import accessEnv from "config/accessEnv";

type DateBoundedTimestamps = {
    beginning: number;
    ending: number;
};

type RoleHasPermissionObject = {
    permission: {
        name: string;
        role_permission: {
            permissionId: string;
            isAllowed: boolean;
            id: string;
        };
        isConfigurable: boolean;
    };
};

// type RoleHasFinalObject = {
//     id: string;
//     permissionId: string;
//     isAllowed: boolean;
//     isConfigurable: boolean;
// };

/**
 * Returns the start & end marginal unix timestamp values for a provided timestamp
 * @param timestamp - unix timestamp
 */
export const getDateBoundByTimestamp = (
    timestamp: number
): DateBoundedTimestamps => {
    const now = moment.unix(timestamp);

    const beginning = now.startOf("day").unix();
    const ending = now.endOf("day").unix();

    return { beginning, ending };
};

/**
 * Converts byte array buffer to base64 string.
 * @param arrayBuffer - byte array buffer
 *                      ex: <Buffer 2f 39 ... 26174 more bytes>
 */
export const bufferToBase64 = (arrayBuffer: any): string => {
    const byteArray = Buffer.from(arrayBuffer, "base64");
    return byteArray.toString();
};

/**
 * Used to omit the properties of an object.
 *
 * @param o Object
 * @param keys keys to be omitted
 */
export const omit = (o: Record<string, any>, ...keys: Array<any>) =>
    keys.reduce((memo, key) => {
        const { [key]: ignored, ...rest } = memo;
        return rest;
    }, o);

/**
 *
 * @param otherArray array to be compared
 */
export const comparer = (otherArray: any) => (current: any) =>
    otherArray.filter(
        (other: any) =>
            other.userId == current.userId &&
            other.reportGroupId == current.reportGroupId
    ).length == 0;

/**
 * Used to rename the property of an object
 * @param oldProp
 * @param newProp
 * @param param2
 */
export const renameProp = (
    oldProp: string,
    newProp: string,
    { [oldProp]: old, ...others }
): any => ({
    [newProp]: old,
    ...others,
});

/**
 * Check if objects equal
 * @param obj1
 * @param obj2
 */
export const isObjectsEqual = (
    obj1: { [someKey1: string]: string },
    obj2: { [someKey1: string]: string }
): boolean => Object.keys(obj1).every((key) => obj1[key] === obj2[key]);

/**
 * File mimetypes supported.
 * Refer https://developer.mozilla.org/en-US/docs/Web/HTTP/Basics_of_HTTP/MIME_types/Common_types
 */
export const SUPPORTED_IMAGE_FORMATS = [
    "image/jpg",
    "image/jpeg",
    "image/gif",
    "image/png",
];

export const SUPPORTED_IMAGE_EXTENSTIONS = ["jpg", "jpeg", "gif", "png"];
export const SUPPORTED_FILE_FORMATS = [
    "image/jpeg",
    "image/png",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.template",
    "application/vnd.ms-word.document.macroEnabled.12",
    "application/vnd.ms-word.template.macroEnabled.12",
    "application/vnd.ms-excel",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.template",
    "text/csv",
    "application/pdf",
    "application/zip",
    "application/octet-stream",
    "application/x-zip-compressed",
    "multipart/x-zip",
    // "application/x-rar-compressed",
    "application/octet-stream",
    // "application/vnd.rar",
    // "application/x-rar",
    "video/mp4",
];

/**
 * File Extension supported.
 * Refer https://developer.mozilla.org/en-US/docs/Web/HTTP/Basics_of_HTTP/MIME_types/Common_types
 */
export const SUPPORTED_FILE_EXTENSTIONS = [
    "jpeg",
    "jpg",
    "png",
    "docx",
    "dot",
    "doc",
    "xlsx",
    "csv",
    "pdf",
    "zip",
    "rar",
    "zvt",
    "vds",
    "vdd",
    "vdk",
    "mp4",
];


/**
 * Maximum uploading file size in bytes (120MB)
 */
// const fileSize = parseInt(accessEnv("MAXIMUM_FILE_SIZE")) || 100

export const MAX_FILE_SIZE = 1024 * 1024 * 1200;
// export const MAX_FILE_SIZE = 1024 * 1024 * fileSize;

/**
 * Maximum uploading direct upload file size in bytes (15MB)
 */
// const fileSizeDirect = parseInt(accessEnv("MAXIMUM_DIRECT_UPLOADE_FILE_SIZE")) || 15

// export const MAX_DIRECT_UPLOAD_FILE_SIZE = 1024 * 1024 * fileSizeDirect;
export const MAX_DIRECT_UPLOAD_FILE_SIZE = 15 * 1024 * 1024;

/**
 * Returns the current unix timestamp
 */
export const currentTimestamp = (): string => {
    const currentTimestamp = moment().unix();
    return currentTimestamp.toString();
};

/**
 * Remove blank attributes from an Object
 * filter values : ["", 0, false, null, undefined]
 */
export const filterUnsetsValues = (object: KeyValueObject): KeyValueObject => {
    return Object.entries(object).reduce(
        (a: any, [k, v]) => (v ? ((a[k] = v), a) : a),
        {}
    );
};

/**
 * Returns the start & end marginal unix timestamp values for a provided timestamp
 * @param timestamp - unix timestamp
 */
const OPERATIONS = ["CREATE", "READ", "UPDATE", "DELETE"];

export const generateRoleHasPermissionObject = (
    element: RoleHasPermissionObject,
    finalData: any
) => {
    const splitedName: string[] = element?.permission?.name.split("_");
    const rolePermission = element.permission.role_permission;
    const operation: string = splitedName.splice(0, 1)[0];
    const name: string = splitedName.join(" ");

    if (OPERATIONS.includes(operation)) {
        if (finalData[name]) {
            finalData[name][operation] = {
                rolePermissionId: rolePermission.id,
                permissionId: rolePermission.permissionId,
                isAllowed: rolePermission.isAllowed,
                // isConfigurable: element.permission.isConfigurable,
            };
        } else {
            finalData[name] = {
                [operation]: {
                    rolePermissionId: rolePermission.id,
                    permissionId: rolePermission.permissionId,
                    isAllowed: rolePermission.isAllowed,
                    // isConfigurable: element.permission.isConfigurable,
                },
            };
        }
    }
    return finalData;
};
export const generatePermissionObject = (element: any, finalData: any) => {
    const splitedName: string[] = element?.name.split("_");
    const operation: string = splitedName.splice(0, 1)[0];
    const name: string = splitedName.join(" ");

    if (OPERATIONS.includes(operation)) {
        if (finalData[name]) {
            finalData[name][operation] = {
                permissionId: element.id,
                // isConfigurable: element.isConfigurable,
            };
        } else {
            finalData[name] = {
                [operation]: {
                    permissionId: element.id,
                    // isConfigurable: element.isConfigurable,
                },
            };
        }
    }
    return finalData;
};

/**
 * convert to Base64 you could do so using Buffer:.
 */
export const btoa = (stringData: string): string => {
    return Buffer.from(stringData).toString("base64");
};
