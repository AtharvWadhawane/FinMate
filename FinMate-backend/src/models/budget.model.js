import mongoose from "mongoose";

const budgetSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'User ID is required']
        },
        categoryId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Category',
            required: [true, 'Category ID is required']
        },
        amount: {
            type: Number,
            required: [true, 'Amount is required'],
            min: [0.01, 'Amount must be greater than 0']
        },
        period: {
            type: String,
            required: [true, 'Budget period required'],
            enum: {
                values: ['monthly', 'yearly'],
                message: 'Period must be montly or yearly'
            }
        },
        startDate: {
            type: Date,
            required: [true, 'Start date required']
        },
        endDate: {
            type: Date,
            required: [true, 'End date required']
        }

    }, { timestamps: true }
);

//user can only have ONE budget per category thus we will add compund index 

budgetSchema.index({ userId: 1, categoryId: 1 }, { unique: true });  //unique so that user cannot create more than one budget for each category


//helper function to check if current date is between start and end date 

budgetSchema.methods.isActive = function () {
    const now = new Date();
    return now >= this.startDate && now <= this.endDate;
};

const Budget = mongoose.model('Budget', budgetSchema);

export default Budget;