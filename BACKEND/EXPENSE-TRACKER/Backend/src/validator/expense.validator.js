
import { body, query, validationResult } from "express-validator";

// VALIDATION ERROR HANDLER
const validate = (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            message: "Validation failed",
            errors: errors.array()
        });
    }

    next();
};

// REUSABLE AMOUNT VALIDATION
const validateAmount = (field) => {
    return body(field)
        .notEmpty()
        .withMessage("Expense amount is required")
        .bail()
        .isInt({ min: 1, max: Number.MAX_SAFE_INTEGER })
        .withMessage("Amount must be a positive integer in paise")
        .bail()
        .custom(value => typeof value === "number")
        .withMessage("Amount must be provided as a JSON number");
};

// REUSABLE DATE VALIDATION
const validateDate = (field) => {
    return body(field)
        .optional({ values: "falsy" })
        .matches(/^\d{4}-\d{2}-\d{2}$/)
        .withMessage("Date must be in YYYY-MM-DD format")
        .bail()
        .isISO8601({ strict: true })
        .withMessage("Please provide a valid date");
};

// CREATE EXPENSE VALIDATOR
export const ExpenseValidator = [

    body("title")
        .trim()
        .notEmpty()
        .withMessage("Expense title is required")
        .bail()
        .isLength({ max: 100 })
        .withMessage("Title cannot exceed 100 characters"),

    body("description")
        .optional()
        .trim()
        .isLength({ max: 500 })
        .withMessage("Description cannot exceed 500 characters"),

    body("category")
        .trim()
        .notEmpty()
        .withMessage("Expense category is required")
        .bail()
        .isLength({ max: 50 })
        .withMessage("Category cannot exceed 50 characters"),

    validateAmount("amountPaise"),

    validateDate("date"),

    validate
];

// UPDATE EXPENSE VALIDATOR
export const UpdateExpenseValidator = [

    body("title")
        .optional()
        .trim()
        .notEmpty()
        .withMessage("Expense title cannot be empty")
        .bail()
        .isLength({ max: 100 })
        .withMessage("Title cannot exceed 100 characters"),

    body("description")
        .optional()
        .trim()
        .isLength({ max: 500 })
        .withMessage("Description cannot exceed 500 characters"),

    body("category")
        .optional()
        .trim()
        .notEmpty()
        .withMessage("Expense category cannot be empty")
        .bail()
        .isLength({ max: 50 })
        .withMessage("Category cannot exceed 50 characters"),

    body("amountPaise")
        .optional()
        .notEmpty()
        .withMessage("Expense amount cannot be empty")
        .bail()
        .isInt({ min: 1, max: Number.MAX_SAFE_INTEGER })
        .withMessage("Amount must be a positive integer in paise")
        .bail()
        .custom(value => typeof value === "number")
        .withMessage("Amount must be provided as a JSON number"),

    validateDate("date"),

    validate
];

// EXPENSE FILTER VALIDATOR
export const ExpenseFilterValidator = [

    query("category")
        .optional({ values: "falsy" })
        .trim()
        .isLength({ max: 50 })
        .withMessage("Category cannot exceed 50 characters"),

    query("search")
        .optional({ values: "falsy" })
        .trim()
        .isLength({ max: 100 })
        .withMessage("Search cannot exceed 100 characters"),

    query("startDate")
        .optional({ values: "falsy" })
        .matches(/^\d{4}-\d{2}-\d{2}$/)
        .withMessage("Start date must be in YYYY-MM-DD format")
        .bail()
        .isISO8601({ strict: true })
        .withMessage("Invalid start date"),

    query("endDate")
        .optional({ values: "falsy" })
        .matches(/^\d{4}-\d{2}-\d{2}$/)
        .withMessage("End date must be in YYYY-MM-DD format")
        .bail()
        .isISO8601({ strict: true })
        .withMessage("Invalid end date")
        .bail()
        .custom((endDate, { req }) => {
            const startDate = req.query.startDate;

            if (startDate && endDate < startDate) {
                throw new Error("End date cannot be before start date");
            }

            return true;
        }),

    validate
];

// MONTHLY SUMMARY VALIDATOR
export const MonthlySummaryValidator = [

    query("month")
        .optional({ values: "falsy" })
        .isInt({ min: 1, max: 12 })
        .withMessage("Month must be between 1 and 12"),

    query("year")
        .optional({ values: "falsy" })
        .isInt({ min: 2000, max: 2100 })
        .withMessage("Year must be between 2000 and 2100"),

    validate
];
