# HCIM Client

This project is initialized with [Ant Design Pro](https://pro.ant.design). Follow is the quick guide for how to use.

> ## Prerequisite

You will need [yarn](https://yarnpkg.com/) & [node](http://nodejs.org/).

> ## Environment Prepare

Install `node_modules`:

```bash
yarn
```

Create a copy from the .env & update the variables in it as required.

```bash
cp .env.dist .env
```

> ## Provided Scripts

Ant Design Pro provides some useful script to help you quick start and build with web project, code style check and test.

Scripts provided in `package.json`. It's safe to modify or add additional script:

### Start project with mock API

```bash
yarn start
```

### Start project for dev environment

```bash
yarn start:dev
```

### Build project

```bash
yarn build
```

### Check code style

```bash
yarn lint
```

You can also use script to auto fix some lint error:

```bash
yarn lint:fix
```

### Test code

```bash
yarn test
```
