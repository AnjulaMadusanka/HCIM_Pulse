import Queue from "bull";
import { setQueues } from "bull-board";
import { getConnection } from "../util/Redis";

const opts: Queue.QueueOptions = {
    createClient: (type: string) => {
        switch (type) {
            case "client":
                return getConnection("client");
            case "subscriber":
                return getConnection("subscriber");
            default:
                return getConnection("default");
        }
    },
};

export const queueInit = (queueName: string): Queue.Queue => {
    const queue = new Queue(queueName, opts);
    setQueues([queue]);
    return queue;
};
