import mongoose from "mongoose";

const categorySchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Category name is required'],
            trim: true,
            minlength: [2, 'Category name must be at least 2 characters'],
            maxlength: [30, 'Category name canont exceed 30 characters'],
        },
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'User ID is required']
        },

        //income or expense 
        type: {
            type: String,
            required: [true, 'Category type is required'],
            enum: {
                values: ['income', 'expense'],
                message: 'Type must be either income or expense'
            },
            lowercase: true
        },
        icon: {
            type: String,
            default: '💼'
        },
        isDefault: {
            type: Boolean,
            default: false
        }
    }, { timestamps: true }
);


//This works : 
/*(userA, "food")
(userB, "food")
*/

// Duplicates not allowed
/*
(userA, "food")
(userA, "food") 

there should not exist two categories with same name under one user 
*/
categorySchema.index({ userId: 1, name: 1 }, { unique: true });

// Instance method to check if category is used in transactions

//we cannot delete a category if it is in use 
categorySchema.methods.isInUse = async function() {
    const Transaction = mongoose.model('Transaction');
    const count = await Transaction.countDocuments({ categoryId: this._id });
    return count > 0;
};

const Category = mongoose.model('Category', categorySchema);

export default Category;