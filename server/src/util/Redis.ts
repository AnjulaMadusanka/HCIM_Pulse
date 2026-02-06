/**
 * Redis client
 */

import Redis from "ioredis";
import accessEnv from "config/accessEnv";
import { logMessage } from "util/Logger";

export const getConnection = (connectionName?: string): Redis.Redis => {
    return new Redis({
        host: accessEnv("REDIS_HOST", "redis"),
        port: +accessEnv("REDIS_PORT", 6379),
        password: accessEnv("REDIS_PASSWORD"),
        connectionName,
    });
};

getConnection().on("connect", function () {
    logMessage("info", "Connected to Redis");
});

getConnection().on("error", function (err) {
    logMessage("error", err);
});

export const redis = getConnection();
