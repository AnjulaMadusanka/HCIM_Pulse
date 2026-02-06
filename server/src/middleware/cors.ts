import accessEnv from "config/accessEnv";

/*
 * CORS white list
 */
const whitelist = accessEnv("CORS_WHITE_LIST");

export const corsOrigins = (origin: any, callback: any): any => {
    if (origin === undefined) {
        callback(null, true);
        return;
    }
    if (whitelist.indexOf(origin) !== -1) {
        callback(null, true);
    } else {
        callback(new Error("Not allowed by CORS"));
    }
};
