"use strict";

import { DataTypes, QueryInterface } from "sequelize";

module.exports = {
    up: async (queryInterface: QueryInterface) => {
        await queryInterface.changeColumn("resource", "cost_per_day", {
            type: DataTypes.STRING,
            allowNull: true,
            defaultValue: null,
        });
        await queryInterface.changeColumn("resource", "location", {
            type: DataTypes.STRING,
            allowNull: true,
            defaultValue: null,
        });
        await queryInterface.changeColumn("resource", "address", {
            type: DataTypes.STRING,
            allowNull: true,
            defaultValue: null,
        });
        await queryInterface.changeColumn("resource", "email", {
            type: DataTypes.STRING,
            allowNull: true,
            defaultValue: null,
        });
        return true;
    },

    down: () => {
        /*
      Add reverting commands here.
      Return a promise to correctly handle asynchronicity.

      Example:
      return queryInterface.dropTable('users');
    */
    },
};
