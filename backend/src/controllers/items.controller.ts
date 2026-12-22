import { NextFunction, Request, Response } from "express";
import mongoose, { Mongoose } from "mongoose";
import { responseObject } from "../utils/globalFunctions";
import { ErrorHandler } from "../lib/customErrorHandler";
import { User } from "../models/auth.model";
import { Item } from "../models/items.model";

export async function addItem(req: Request, res: Response, next: NextFunction){
    const { id } = req.user as { id: mongoose.Schema.Types.ObjectId } 
    if(!mongoose.isValidObjectId(id)){
        res.status(403).json(responseObject({
            success: false,
            message: 'forbidden, you are not a legit user.'
        }))
        return;
    }

    const { content } = req.body;
    if(!content || content.trim().length < 10){
        throw new ErrorHandler("Enter a valid item", "INVALID", 400)
    }

    try{
        const user = await User.findById(id, {password: 0})
        if(!user){
            throw new ErrorHandler("User not found", "MISSING", 404)
        }

        const item = await Item.create({
            ownerId: user._id,
            content
        });

        if(!item){
            res.status(400).json(responseObject({
                success: false,
                message: "Unable to create item, try again later"
            }));
            return;
        }
        res.status(201).json(responseObject({
            success: true,
            message: "Item was added successfully",
            data: item
        }))
    } catch(err: any){
        throw err;
    }
}


export async function getItems(req: Request, res: Response, next: NextFunction){
    try{

    } catch(err: any){
        
    }
}

export async function getItem(req: Request, res: Response, next: NextFunction){
    try{

    } catch(err: any){
        
    }
}

export async function updateItem(req: Request, res: Response, next: NextFunction){
    try{

    } catch(err: any){
        
    }
}

export async function deleteItem(req: Request, res: Response, next: NextFunction){
    try{

    } catch(err: any){
        
    }
}