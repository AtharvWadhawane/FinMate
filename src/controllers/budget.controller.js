import Budget from "../models/budget.model.js"
import Category from "../models/category.model.js";
import Transaction from "../models/transaction.model.js";
import mongoose from "mongoose";


//createBudget
export const createBudget = async (req, res) => {
    try {
        const userId = req.user._id;
        const {
            categoryId,
            amount,
            period,
            startDate,
            endDate
        } = req.body;

        // Check category exists and belongs to user
        const category = await Category.findOne({ _id: categoryId, userId });

        if (!category) {
            return res.status(404).json({
                success: false,
                message: 'Category not found!'
            });
        }

        // Budget only for expense categories
        if (category.type !== 'expense') {
            return res.status(400).json({
                success: false,
                message: 'Budgets are only for expense categories'
            });
        }

        // Check if budget already exists 
        const existingBudget = await Budget.findOne({ userId, categoryId });
        if (existingBudget) {
            return res.status(409).json({
                success: false,
                message: 'Budget already exists for this category. Update it instead.'
            });
        }

        // Validate dates
        const start = new Date(startDate);
        const end = new Date(endDate);

        if (isNaN(start) || isNaN(end)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid date format'
            });
        }

        if (end <= start) {
            return res.status(400).json({
                success: false,
                message: 'End date must be after start date'
            });
        }

        // Create budget
        const newBudget = await Budget.create({
            userId,
            categoryId,
            amount,
            period,
            startDate,
            endDate
        });

        res.status(201).json({
            success: true,
            message: 'Budget created!',
            data: newBudget
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to create budget', // Custom message
            ...(process.env.NODE_ENV === 'development' && { error: error.message }) // Show error only in dev
        });
    }
};


//get-Budgets

export const getBudgets = async (req, res) => {
    try {
        const userId = req.user._id;

        const filter = { userId }

        if (req.query.period) { // monthly or yearly budgets
            filter.period = req.query.period;
        }

        const budgets = await Budget.find(filter)
            .sort({ startDate: -1 }) // or {createdAt: -1}
            .populate('categoryId', 'name icon'); // populate only reference objects

        return res.status(200).json({
            success: true,
            count: budgets.length,
            data: budgets
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch Budgets',
            ...(process.env.NODE_ENV === 'development' && { error: error.message }) // Show error only in dev

        });
    }
};

// getBudget

export const getBudget = async (req, res) => {
    try {
        const userId = req.user._id;
        const budgetId = req.params.id;

        const budget = await Budget.findOne({ _id: budgetId, userId })
            .populate('categoryId', 'name  icon');

        if (!budget) {
            return res.status(404).json({
                success: false,
                message: 'Budget not found!'
            });
        }

        return res.status(200).json({
            success: true,
            data: budget
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch Budget',
            ...(process.env.NODE_ENV === 'development' && { error: error.message }) // Show error only in dev

        });
    }

};

//updatebudget

export const updateBudget = async (req, res) => {
    try {
        const userId = req.user._id;
        const budgetId = req.params.id;

        const {
            categoryId,
            amount,
            period,
            startDate,
            endDate
        } = req.body;

        //check if new category (updated)exists ,the one which you will update to
        if (categoryId) {
            const category = await Category.findOne({ _id: categoryId, userId });

            if (!category) {
                return res.status(404).json({
                    success: false,
                    message: "Category not found"
                });
            }

            if (category.type !== "expense") {
                return res.status(400).json({
                    success: false,
                    message: "Budget only allowed for expense categories"
                });
            }
        }
        const budget = await Budget.findOneAndUpdate(
            { _id: budgetId, userId },
            {
                categoryId,
                amount,
                period,
                startDate,
                endDate
            },
            { new: true, runValidators: true }
        );

        if (!budget) {
            return res.status(404).json({
                success: false,
                message: 'Budget not found!'
            });
        }
        return res.status(200).json({
            success: true,
            message: 'Budget updated successfully',
            data: budget
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to update !',
            ...(process.env.NODE_ENV === 'development' && { error: error.message }) // Show error only in dev

        });
    }
};

//deleteBudget  

export const deleteBudget = async (req, res) => {
    try {
        const userId = req.user._id;
        const budgetId = req.params.id;

        const budget = await Budget.findOneAndDelete({ _id: budgetId, userId });

        if (!budget) {
            return res.status(404).json({
                success: false,
                message: 'Budget not found'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Budget deleted successfully'
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to delete !',
            ...(process.env.NODE_ENV === 'development' && { error: error.message }) // Show error only in dev

        });
    }
};

//getBudgetStatus

export const getBudgetStats = async (req, res) => {
    try {
        const userId = req.user._id;
        const budgetId = req.params.id;

        //Get budget with category
        const budget = await Budget.findOne({ _id: budgetId, userId })
            .populate('categoryId', 'name icon');

        if (!budget) {
            return res.status(404).json({
                success: false,
                message: 'Budget not found'
            });
        }

        //calculate total spent (using aggregation)
        const result = await Transaction.aggregate([
            {
                $match: { // match filters: same user , same category,date between start and end
                    userId: new mongoose.Types.ObjectId(userId), //aggregation needs conversion (convert to objectId)
                    //if not used aggregation will treat userId as string   
                    categoryId: budget.categoryId._id,
                    date: {
                        $gte: budget.startDate,
                        $lte: budget.endDate
                    }
                }
            },
            {
                $group: {
                    _id: null,
                    totalSpent: { $sum: "$amount" }
                }
            }
        ]);
        //if result finds transaction returns the sum if not returns empty array
        const spentAmount = result.length > 0 ? result[0].totalSpent : 0;

        // Calculations
        const remaining = budget.amount - spentAmount;
        const percentageUsed = budget.amount > 0
            ? Math.round((spentAmount / budget.amount) * 100)
            : 0;

        let status = "safe";
        if (percentageUsed >= 90) {
            status = "TakeCare!"; //or danger
        } else if (percentageUsed >= 70) {
            status = "warning";
        }

        return res.status(200).json({
            success: true,
            data: {
                categoryId: budget.categoryId._id,  // for development purpose
                categoryName: budget.categoryId.name,
                categoryIcon: budget.categoryId.icon,
                budgetAmount: budget.amount,
                spentAmount,
                remaining,
                percentageUsed,
                status
            }
        });


    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch budget statistics',
            ...(process.env.NODE_ENV === 'development' && { error: error.message }) // Show error only in dev

        });
    }
};

//Aggregation = raw MongoDB = need explicit ObjectId. Normal queries = Mongoose handles it