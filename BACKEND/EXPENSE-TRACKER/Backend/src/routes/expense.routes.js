import {Router} from "express"
import { createExpenseController, deleteExpenseController, ExpenseSummeryController, getAllExpenceController, getSingleExpenseController, updateExpenseController } from "../controller/expense.controller.js";
import { ExpenseFilterValidator, ExpenseValidator, MonthlySummaryValidator, UpdateExpenseValidator } from "../validator/expense.validator.js";
import { tokenVerify } from "../middleware/verifyToken.js";
export const expenseRouter = Router()

expenseRouter.post("/create",tokenVerify,ExpenseValidator,createExpenseController);
expenseRouter.get( "/getAll",tokenVerify,ExpenseFilterValidator,getAllExpenceController)
expenseRouter.get("/get/:id",tokenVerify,getSingleExpenseController);
expenseRouter.patch("/edit/:id",tokenVerify,UpdateExpenseValidator,updateExpenseController);
expenseRouter.delete("/delete/:id",tokenVerify,deleteExpenseController)
expenseRouter.get("/summary/monthly",tokenVerify,MonthlySummaryValidator,ExpenseSummeryController);