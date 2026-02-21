import Category from "../models/category.model.js";
import Transaction from "../models/transaction.model.js";
import mongoose from "mongoose";
//CRUD + get-stats 

//create 
export const createTransaction = async (req, res) => {
    try {
        //extract data
        const userId = req.user._id;
        const {
            categoryId,
            type,
            amount,
            date,
            description,
            paymentMethod
        } = req.body;

        //check if category exists 
        const category = await Category.findOne({ _id: categoryId, userId })

        if (!category) {
            return res.status(404).json({
                success: false,
                message: 'Category not found!'
            });
        }

        // Check type matches category type
        if (category.type !== type) {
            return res.status(400).json({
                success: false,
                message: `This category is for ${category.type} not ${type}`
            });
        }
        const newTransaction = await Transaction.create({
            userId,
            categoryId,
            type,
            amount,
            date,
            description,
            paymentMethod
        });

        res.status(201).json({
            success: true,
            message: 'Transaction registered',
            data: newTransaction
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

//get-all-transactions

/* filters to get all transactions 
userId → mandatory

categoryId → optional

type → optional

startDate / endDate → optional
*/

/*
filter contents : 
{
  userId,
  type,
  categoryId,
  date: { $gte, $lte }
}
Transaction.find(filter) //this object used by mongodb

Mongo interprets it as:

“Find transactions where
userId = X AND
type = expense/income AND
categoryId = Y AND
date between A and B”


*/
export const getTransactions = async (req, res) => {
    try {

        const userId = req.user._id;

        const filter = { userId }; // added userId to filter

        //filter by type 
        if (req.query.type) {
            filter.type = req.query.type; //added type to filter
        }

        //filter by category
        if (req.query.categoryId) {
            filter.categoryId = req.query.categoryId;
        }

        //filter by date range 
        if (req.query.startDate && req.query.endDate) {
            filter.date = {
                $gte: new Date(req.query.startDate), // Greater than or equal
                $lte: new Date(req.query.endDate)    // Less than or equal
            };
        }
        // console.log('Filter:', filter);

        const transactions = await Transaction.find(filter)
            .sort({ date: -1 })           // Newest first
            .populate('categoryId', 'name icon type'); // Show category details instead of just ID

        return res.status(200).json({
            success: true,
            count: transactions.length,
            data: transactions
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch transactions',
            message: error.message
        });
    }
};


//getTransaction - single -userId (for logged-in user), transactionId for specific one

export const getTransaction = async (req, res) => {
    try {
        const userId = req.user._id;
        const transactionId = req.params.id;

        const transaction = await Transaction.findOne({ _id: transactionId, userId })
            .populate('categoryId', 'name icon type');

        if (!transaction) {
            return res.status(404).json({
                success: false,
                message: 'Transaction not found!'
            });
        }

        return res.status(200).json({
            success: true,
            data: transaction
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch transaction'
        });
    }
};

//updateTransaction 

export const updateTransaction = async (req, res) => {
    try {
        const userId = req.user._id;
        const transactionId = req.params.id;

        const {
            categoryId,
            type,
            amount,
            date,
            description,
            paymentMethod
        } = req.body;

        if (categoryId) {
            const category = await Category.findOne({ _id: categoryId, userId });

            if (!category) {
                return res.status(404).json({
                    success: false,
                    message: "Category not found"
                });
            }

            if (category.type !== transaction.type) {
                return res.status(400).json({
                    success: false,
                    message: "Budget only allowed for expense categories"
                });
            }
        }
        const transaction = await Transaction.findOneAndUpdate(
            { _id: transactionId, userId }, //condition
            {
                categoryId,
                type,
                amount,
                date,
                description,
                paymentMethod
            }, //update data

            { new: true, runValidators: true }
        );

        if (!transaction) {
            return res.status(404).json({
                success: false,
                message: 'Transaction not found!'
            });
        }

        //updated successfully
        return res.status(200).json({
            success: true,
            message: 'Transaction updated',
            data: transaction
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Failed to update',
        });
    }
};


//deleteTransaction - we can directly delete it 

export const deleteTransaction = async (req, res) => {
    try {
        const userId = req.user._id;
        const transactionId = req.params.id;

        const transaction = await Transaction.findOneAndDelete({ _id: transactionId, userId });

        if (!transaction) {
            return res.status(404).json({
                success: false,
                message: 'Transaction not found!'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Transaction Deleted!'
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Failed to delete transaction',
            error: error.message
        });
    }
};


//getTransactionStats

export const getTransactionStats = async (req, res) => {
    try {
        const userId = req.user._id;

        // 1. Basic income/expense totals
        const stats = await Transaction.aggregate([
            { $match: { userId: userId } },
            {
                $group: {
                    _id: '$type',
                    total: { $sum: '$amount' }
                }
            }
        ]);

        let totalIncome = 0;
        let totalExpense = 0;

        stats.forEach(item => {
            if (item._id === 'income') totalIncome = item.total;
            else if (item._id === 'expense') totalExpense = item.total;
        });

        // 2. Category breakdown
        const categoryBreakdown = await Transaction.aggregate([
            { $match: { userId: userId } },
            {
                $group: {
                    _id: '$categoryId',
                    total: { $sum: '$amount' },
                    type: { $first: '$type' }
                }
            },
            {
                $lookup: {
                    from: 'categories',
                    localField: '_id',
                    foreignField: '_id',
                    as: 'category'
                }
            },
            { $unwind: '$category' },
            {
                $project: {
                    categoryName: '$category.name',
                    categoryIcon: '$category.icon',
                    type: 1,
                    total: 1
                }
            }
        ]);

        // 3. Monthly stats
        const monthlyStats = await Transaction.aggregate([
            { $match: { userId: userId } },
            {
                $group: {
                    _id: {
                        year: { $year: '$date' },
                        month: { $month: '$date' },
                        type: '$type'
                    },
                    total: { $sum: '$amount' }
                }
            },
            { $sort: { '_id.year': 1, '_id.month': 1 } }
        ]);

        return res.status(200).json({
            success: true,
            data: {
                summary: {
                    totalIncome,
                    totalExpense,
                    balance: totalIncome - totalExpense
                },
                categoryBreakdown,
                monthlyStats
            }
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Failed to get statistics',
            error: error.message
        });
    }
};