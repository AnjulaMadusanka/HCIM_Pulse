import { Sequelize } from "sequelize";
import cls from "cls-hooked";

// import { EnvironmentType } from "config/config.constraint";
import { logMessage } from "util/Logger";
import { isEmpty } from "lodash";
// import accessEnv from "config/accessEnv";

// const env: EnvironmentType = accessEnv("NODE_ENV", "development");

const configs = require("config/environments/db.env").configs;

const namespace = cls.createNamespace("TRANSACTION");
Sequelize.useCLS(namespace);

let connections: any = {};

const _getConnections = (): any => {
    if (!isEmpty(connections)) {
        return connections;
    }
    for (const config of configs) {
        connections[config.database] = new Sequelize(config);
    }
    return connections;
};

/**
 * get sequelize
 */
export const getSequelize = (): Sequelize => {
    try {
        const connections = _getConnections();
        console.log({ connections });

        for (const instanceName in connections) {
            const connection = connections[instanceName];
            connection.authenticate().then(() => {
                logMessage("info", `Connected to the ${instanceName} Database`);
            });
        }

        return connections;
    } catch (error) {
        logMessage("error", `Unable to connect to the database : ${error}`);
        throw error;
    }
};

// const namespace = cls.createNamespace("TRANSACTION");
// Sequelize.useCLS(namespace);

// let connection: null | Sequelize = null;

// const _getConnection = (): Sequelize => {
//     if (connection) {
//         return connection;
//     }
//     connection = new Sequelize(config);
//     return connection;
// };

// /**
//  * get sequelize
//  */
// export const getSequelize = (): Sequelize => {
//     try {
//         const connection = _getConnection();
//         connection.authenticate().then(() => {
//             logMessage("info", "Database connected");
//         });
//         return connection;
//     } catch (error) {
//         logMessage("error", `Unable to connect to the database : ${error}`);
//         throw error;
//     }
// };
