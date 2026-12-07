
import { body, validationResult } from "express-validator";

import { query } from "express-validator";
// Validation error handler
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

    body("amountPaise")
        .notEmpty()
        .withMessage("Expense amount is required")
        .bail()
        .isInt({ min: 1, max: Number.MAX_SAFE_INTEGER })
        .withMessage("Amount must be a positive integer in paise")
        .bail()
        .custom(value => typeof value === "number")
        .withMessage("Amount must be provided as a JSON number"),

    body("date")
    .customSanitizer(value => {
        if (value === undefined || value === null || value === "") {
            return new Date().toISOString().split("T")[0];
        }
        return value;
    })
    .isISO8601({ strict: true })
    .withMessage("Please provide a valid date"),

    validate
];
export const ExpenseFilterValidator = [
  query("category")
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 50 })
    .withMessage("Category cannot exceed 50 characters"),

  query("search")
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 100 })
    .withMessage("Search cannot exceed 100 characters"),

  query("startDate")
    .optional({ checkFalsy: true })
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .withMessage("Start date must be in YYYY-MM-DD format")
    .bail()
    .isISO8601({ strict: true })
    .withMessage("Invalid start date"),

  query("endDate")
    .optional({ checkFalsy: true })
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