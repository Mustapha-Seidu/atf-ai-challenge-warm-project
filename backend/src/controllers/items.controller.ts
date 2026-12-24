import { Request, Response } from "express";
import mongoose from "mongoose";
import { z } from "zod";
import { Item } from "../models/items.model";
import { List } from "../models/lists.model";
import { ErrorHandler } from "../lib/customErrorHandler";

const nameSchema = z.object({
    name: z.string().trim().min(1, "Enter a list name").max(100),
});
const itemSchema = z.object({
    content: z.string().trim().min(1, "Enter task text").max(1000),
});

function owner(req: Request) {
    return String(req.user!.id);
}

function valid(id: unknown) {
    if (typeof id !== "string" || !mongoose.isValidObjectId(id))
        throw new ErrorHandler("Not found", "NOT_FOUND", 404);
}

async function listFor(req: Request) {
    valid(req.params.listId);
    const list = await List.findOne({
        _id: req.params.listId,
        ownerId: owner(req),
        deleted: false,
    });
    if (!list) throw new ErrorHandler("List not found", "NOT_FOUND", 404);
    return list;
}

export async function getLists(req: Request, res: Response) {
    const lists = await List.find({ ownerId: owner(req), deleted: false })
        .sort({ createdAt: 1 })
        .lean();
    const items = await Item.find({
        ownerId: owner(req),
        listId: { $in: lists.map((l) => l._id) },
    })
        .sort({ createdAt: 1 })
        .lean();
    res.json({
        data: lists.map((list) => ({
            ...list,
            items: items.filter((i) => i.listId.equals(list._id)),
        })),
    });
}

export async function createList(req: Request, res: Response) {
    const data = nameSchema.parse(req.body);
    const list = await List.create({ ...data, ownerId: owner(req) });
    res.status(201).json({ data: { ...list.toObject(), items: [] } });
}

export async function renameList(req: Request, res: Response) {
    const data = nameSchema.parse(req.body);
    const list = await listFor(req);
    list.name = data.name;
    await list.save();
    res.json({ data: list });
}

export async function deleteList(req: Request, res: Response) {
    const list = await listFor(req);
    // Hide first so a partial cleanup cannot expose an incompletely deleted list.
    list.deleted = true;
    await list.save();
    await Item.deleteMany({ listId: list._id, ownerId: owner(req) });
    res.json({ success: true });
}

export async function addItem(req: Request, res: Response) {
    const data = itemSchema.parse(req.body);
    const list = await listFor(req);
    const item = await Item.create({
        ...data,
        listId: list._id,
        ownerId: owner(req),
    });
    res.status(201).json({ data: item });
}

export async function updateItem(req: Request, res: Response) {
    await listFor(req);
    valid(req.params.itemId);
    const data = itemSchema
        .partial()
        .extend({ done: z.boolean().optional() })
        .strict()
        .refine(
            (v) => Object.keys(v).length > 0,
            "Provide task text or completion status",
        )
        .parse(req.body);
    const item = await Item.findOneAndUpdate(
        {
            _id: req.params.itemId,
            listId: req.params.listId,
            ownerId: owner(req),
        },
        { $set: data },
        { new: true, runValidators: true },
    );
    if (!item) throw new ErrorHandler("Task not found", "NOT_FOUND", 404);
    res.json({ data: item });
}

export async function deleteItem(req: Request, res: Response) {
    await listFor(req);
    valid(req.params.itemId);
    const item = await Item.findOneAndDelete({
        _id: req.params.itemId,
        listId: req.params.listId,
        ownerId: owner(req),
    });
    if (!item) throw new ErrorHandler("Task not found", "NOT_FOUND", 404);
    res.json({ success: true });
}
