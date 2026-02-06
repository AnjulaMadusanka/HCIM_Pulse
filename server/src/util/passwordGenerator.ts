/**
 * doc: https://github.com/brendanashworth/generate-password
 */
import generator from "generate-password";

export const passwordGenerator = (options: any): any => {
    return generator.generate({
        ...options,
        numbers: true,
        symbols: false,
    });
};
