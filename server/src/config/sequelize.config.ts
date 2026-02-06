/**
 * This file is only here to collect all database environments and give them back
 * for the migration process of the sequelize-cli
 */

// import {
//     development as dbDev,
//     production as dbProd,
//     test as dbTest,
// } from "./environments/db.env";

// module.exports = {
//     development: { ...dbDev },
//     test: { ...dbTest },
//     production: { ...dbProd },
// };

import { configs } from "./environments/db.env";


module.exports = {
    development: { ...configs[0] },
    test: { ...configs[0] },
    production: { ...configs[0] },
};
