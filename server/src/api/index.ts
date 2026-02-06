import express from "express";
const api = express();

import authRouter from "./routes/auth";
import userRouter from "./routes/user";
import permissionRouter from "./routes/permission";
import divisionRouter from "./routes/division";
import skillRouter from "./routes/skill";
import levelRouter from "./routes/levels";
import clientRouter from "./routes/client";
import resourceRouter from "./routes/resource";
import holidayRouter from "./routes/holiday";
import statusRouter from "./routes/status";
import companyRouter from "./routes/company";
import targetRouter from "./routes/target";
import jobRouter from "./routes/job";
import reportRouter from "./routes/report";
import leaveRouter from "./routes/leave";
import employeeTypeRouter from "./routes/employee_type";
import settings from "./routes/setting";

// Routes
api.use("/", authRouter);
api.use("/", userRouter);
api.use("/", permissionRouter);
api.use("/", divisionRouter);
api.use("/skills", skillRouter);
api.use("/levels", levelRouter);
api.use("/clients", clientRouter);
api.use("/resources", resourceRouter);
api.use("/holidays", holidayRouter);
api.use("/status", statusRouter);
api.use("/company", companyRouter);
api.use("/targets", targetRouter);
api.use("/jobs", jobRouter);
api.use("/reports", reportRouter)
api.use("/leaves", leaveRouter);
api.use("/employee-types", employeeTypeRouter);
api.use("/", settings);

export default api;
