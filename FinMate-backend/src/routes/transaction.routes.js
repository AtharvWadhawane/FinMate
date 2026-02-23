import express from "express";

import {
    createTransaction,
    getTransactions,
    getTransaction,
    updateTransaction,
    deleteTransaction,
    getTransactionStats

} from '../controllers/transaction.controller.js';

import { authenticate } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post('/',authenticate,createTransaction);
router.get('/',authenticate,getTransactions);
router.get('/stats',authenticate,getTransactionStats);   
router.get('/:id',authenticate,getTransaction);
router.put('/:id',authenticate,updateTransaction);
router.delete('/:id',authenticate,deleteTransaction);

export default router;

/*
router.get('/stats', authenticate, getTransactionStats); -> Line 1 - specific first!
router.get('/:id', authenticate, getTransaction);        -> Line 2 - dynamic after!

Why? Express matches routes top to bottom. 
If /:id comes first, /stats will never be reached because Express treats "stats" as an id value!
 */