import Bull from "bull";
import { queueInit } from "./index";
import { logMessage } from "util/Logger";
import { EmailModule } from "modules";

const email = queueInit("email");

type MailTypes = "WORKFLOW" | "WORKFLOW_NOTIFICATION" | "REPORT_EXPORT";

const defaultJobOptions = {
    attempts: 5,
    removeOnComplete: true,
    backoff: {
        type: "exponential",
        delay: 120000, // 2 minutes
    },
};

export const addToMailQueue = (
    data: any,
    type: MailTypes
): Promise<Bull.Job> | Promise<Array<Bull.Job>> => {
    switch (type) {
        default:
            return email.add(data, defaultJobOptions);
    }
};

email.process(async (job, done) => {
    try {
        switch (job.data.type) {
            case "TEST":
                done;
                break;
            case "REPORT_EXPORT":
                await EmailModule.sendUserReport(job.data, done);
                break;
            default:
                break;
        }
    } catch (error) {
        logMessage("error", error.message);
    }
});

email.on("error", (error) => {
    logMessage("error", error.message);
});

email.on("failed", (job, err) => {
    logMessage("error", `failed: job id ${job.id} > ${err.message}`);
});
