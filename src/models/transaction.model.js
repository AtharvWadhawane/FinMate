import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'User ID is required']
        },
        categoryId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Category',
            required: [true, 'Category is required']
        },
        type: {
            type: String,
            required: [true, 'Category type is required'],
            enum: {
                values: ['income', 'expense'],
                message: 'Type must be either income or expense'
            },
            lowercase: true
        },
        amount: {
            type: Number,
            required: [true, 'Amount required'],
            min: [0.01, 'Amount must be greater than 0'] // this prevents negative and zero amount
        },
        description: {
            type: String
        },
        date: {
            type: Date,
            default: Date.now
        },
        paymentMethod: {
            type: String,
            required: [true, 'Payment-method is required'],
            enum: {
                values: ['cash', 'upi', 'card', 'bank-transfer'],
                message: 'method must be amongst - cash,upi,card,bank-transfer'
            }
        },
        receipt: { //Optional
            type: String //Store file URL/path as string
        }

    }, { timestamps: true }
);

//indexes for faster queries for MongoDB performance optimization.
transactionSchema.index({ userId: 1, date: -1 });  //userid + date
transactionSchema.index({ userId: 1, categoryId: 1 }); //userid + categoryid

const Transaction = mongoose.model('Transaction', transactionSchema);

export default Transaction;