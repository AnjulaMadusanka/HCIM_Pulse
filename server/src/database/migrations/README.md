# Migrations

In this directory all migrations are being created.

(As per this moment [Sequelize-cli doesn't support Typescript](https://github.com/sequelize/cli/issues/328))

If you want to create a new migration file, you have to keep the following naming convention for the
sequelize-cli to recognise it as a migration file: `${YEAR}${MONTH}${DAY}${HOUR}${MINUTE}${SECONDS}-create-${MODELNAME}.ts`

- Ex: 20190502193400-create-user.js 

To get this time format using bash

```bash
date '+%Y%m%d%H%M%S'
```
Disable eslint camelcase rule in each file if adopting underscore seperated fieldnames.

```bash
  /* eslint-disable @typescript-eslint/camelcase */
```