# Models

In this directory all models are created

***Please do not use alias paths otherwise migration scripts fail to run since sequelize-cli doesn't support typescript natively.***

- For Example

instead of 

```bash
import tableConfigs from "config/model.config";
```

use 

```bash
import tableConfigs from "../../config/model.config";
```