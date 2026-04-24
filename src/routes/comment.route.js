import express from "express";
import {addComment, deleteComment, getComments, updateComment} from "../controller/comment.controller.js"
import protect from "../middleware/auth.middleware.js"


const router = express.Router()

router.get("/", getComments)
router.post("/",protect, addComment) //protect
router.put("/:id",protect, updateComment) // protect
router.delete("/:id",protect, deleteComment) //protect

export default router