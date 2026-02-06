# HCIM Server

> ## Prerequisites

### Use the appropriate node version

If you don't have node installed install & use [nvm](https://github.com/nvm-sh/nvm) to manage the node version.

```bash
nvm use
```
### Setting up Database

Use mariadb as the database server.
Easiest way to setup mariadb is with docker

```bash
docker run --name hcim-db -p 3306:3306 -e MYSQL_ROOT_PASSWORD=123 -d mariadb:latest
```
If you don't have docker [please read this guide](https://www.digitalocean.com/community/tutorials/how-to-install-mariadb-on-ubuntu-18-04)

### Setting up Redis

Easiest way to setup redis is with docker

```bash
docker run --name hcim-redis -p 6379:6379 --restart=unless-stopped -d redis --requirepass secret
```

If you don't have docker [please read this guide](https://www.digitalocean.com/community/tutorials/how-to-install-and-secure-redis-on-ubuntu-18-04)

### Setting up object storage

For development purposes use Minio which is an S3 compatible object storage.

Easiest way to setup minio is with docker.

```bash
  docker run -p 9000:9000 \   
  --name hcim-minio-server -d \
  -v /mnt/data:/data \
  -e "MINIO_ACCESS_KEY=AKIAIOSFODNN7EXAMPLE" \
  -e "MINIO_SECRET_KEY=wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY" \
  minio/minio server /data
```
Read the [minio guide](https://docs.min.io/docs/minio-quickstart-guide.html) for additional details

> ## Running Locally

### Install dependencies

```bash
yarn
```

Create a copy of ```.env``` and make necessary changes

```bash
  cp .env.dist .env
```
edit ```.env``` file to match with your environment.

### Run migrations

In the project directory, you can run:

```bash
yarn sequelize db:migrate
```

To revert the most recent migration.

```bash
yarn sequelize db:migrate:undo
```

You can revert back to initial state by undoing all migrations with

```bash
yarn sequelize db:migrate:undo:all
```
You can also revert back to a specific migration by passing its name in --to option.
(Make sure to pass .js not .ts)
```bash
yarn sequelize db:migrate:undo:all --to XXXXXXXXXXXXXX-create-log.js
```

### Run database seeds

```bash
yarn seed
```

### Run the app in the development mode.

```bash
yarn dev
```

use http://localhost:{PORT} 

### Builds the app to the `dist` folder

```bash
yarn build
```
### Re-Build the app for production and spin up the server

```bash
yarn start
```

### Check Linting

```bash
yarn lint
```

Initial login (seed user)

  - email : ```admin@hrc.com```
  - password : ```password```

> ## Development Tools

Recommended to use VS Code as your default editor for the project. Enable it with the following extensions for better developer experience + to enforce coding conventions.

- [Prettier](https://marketplace.visualstudio.com/items?itemName=esbenp.prettier-vscode)
- [ESLint](https://marketplace.visualstudio.com/items?itemName=dbaeumer.vscode-eslint)