import Category from "../models/category.model.js";
import mongoose from "mongoose";


//Create Category
export const createCategory = async (req, res) => {
    try {
        const { name, type, icon } = req.body;
        const userId = req.user._id;

        const exists = await Category.findOne({ name, userId });

        if (exists) {
            return res.status(409).json({ // 409 - duplicate resource Error
                success: false,
                message: 'Category already exists !'
            });
        }

        const newCategory = await Category.create({
            name,
            type,
            icon,
            userId
        });

        res.status(201).json({
            success: true,
            message: 'Category Created',
            data: newCategory
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

//Get all categories : “View Categories” button

export const getCategories = async (req, res) => {
    try {
        // 1. Get logged-in user id (from authenticate middleware)
        const userId = req.user._id;

        // 2. Optional filter by type (income / expense)
        const filter = { userId };

        if (req.query.type) {
            filter.type = req.query.type;
        }

        // 3. Fetch categories
        const categories = await Category.find(filter).sort({ createdAt: -1 });

        // 4. Return response
        return res.status(200).json({
            success: true,
            count: categories.length,
            data: categories
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Failed to fetch categories',
            error: error.message
        });
    }
};

//get single category 
export const getCategory = async (req, res) => {
    try {

        const userId = req.user._id; //user id
        const categoryId = req.params.id; // requested resource(category) id

        const category = await Category.findOne({ _id: categoryId, userId });


        if (!category) {
            return res.status(404).json({
                success: false,
                message: 'Category not found!'
            });
        }

        return res.status(200).json({
            success: true,
            data: category
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Failed to fetch Category',
            error: error.message
        });
    }
};

//update category
export const updateCategory = async (req, res) => {
    try {
        const categoryId = req.params.id; // category id from url
        const { name, type, icon } = req.body; //updates
        const userId = req.user._id;   // logged-in user  

        const category = await Category.findOneAndUpdate(
            { _id: categoryId, userId }, //find condition
            { name, type, icon }, //update data  
            { new: true, runValidators: true }  //return the updated 
            // This ensures enum validation runs on update too
            // Without this, someone could update type to "invalid"
        );

        //not found
        if (!category) {
            return res.status(404).json({
                success: false,
                message: 'Category not found!'
            });
        }

        //updated successfully
        return res.status(200).json({
            success: true,
            data: category, 
            message:'Category updated'
        });


    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Failed to update',
        });
    }
};


//Delete Category
export const deleteCategory = async (req, res) => {
    try {
        const categoryId = req.params.id;
        const userId = req.user._id;  //logged-in User

        //find the category
        const category = await Category.findOne({ _id: categoryId, userId })

        //not found
        if (!category) {
            return res.status(404).json({
                success: false,
                message: 'Category not found!'
            });
        }

        //check if it is in use or not 
        const inUse = await category.isInUse(); //self-defined function in model 

        if (inUse) {
            return res.status(400).json({
                success: false,
                message: 'Category is in use cannot delete'
            })
        }

        //if not in use delete it 
        await Category.findOneAndDelete({ _id: categoryId, userId });

        return res.status(200).json({
            success: true,
            message: 'Category Deleted!'
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Failed to delete',
            error: error.message
        });
    }
};