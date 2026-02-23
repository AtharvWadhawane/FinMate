import express from "express";

import {
    createBudget,
    getBudgets,
    getBudget,
    updateBudget,
    deleteBudget,
    getBudgetStats

} from '../controllers/budget.controller.js';

import { authenticate } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post('/',authenticate,createBudget);
router.get('/',authenticate,getBudgets);
router.get('/:id/stats',authenticate,getBudgetStats);
router.get('/:id',authenticate,getBudget);
router.put('/:id',authenticate,updateBudget);
router.delete('/:id',authenticate,deleteBudget);

export default router;