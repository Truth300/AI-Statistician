"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validate = void 0;
const zod_1 = require("zod");
const validate = (schema) => {
    return (req, res, next) => {
        try {
            // Validate the request body. Can be extended to validate query/params if needed.
            const parsedData = schema.parse(req.body);
            req.body = parsedData; // Replace body with validated/transformed data
            next();
        }
        catch (error) {
            if (error instanceof zod_1.ZodError) {
                res.status(400).json({ error: error.issues[0].message });
                return;
            }
            next(error);
        }
    };
};
exports.validate = validate;
