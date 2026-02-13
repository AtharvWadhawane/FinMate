import express from "express";

import {
    createCategory,
    getCategories,
    getCategory,
    updateCategory,
    deleteCategory
}from '../controllers/category.controller.js';

import { authenticate } from "../middlewares/auth.middleware.js";

const router = express.Router();

//all are protected routes

router.post('/',authenticate,createCategory);
router.get('/',authenticate,getCategories);
router.get('/:id',authenticate,getCategory);
router.put('/:id',authenticate,updateCategory);
router.delete('/:id',authenticate,deleteCategory);

export default router;


/*
*** REST API Convention:  ***
'/'           // POST   = create
'/'           // GET    = get all
'/:id'        // GET    = get single
'/:id'        // PUT    = update
'/:id'        // DELETE = delete
*/

/*
**Final URLs will be:**
```
POST   http://localhost:5000/api/categories
GET    http://localhost:5000/api/categories
GET    http://localhost:5000/api/categories/:id
PUT    http://localhost:5000/api/categories/:id
DELETE http://localhost:5000/api/categories/:id
*/