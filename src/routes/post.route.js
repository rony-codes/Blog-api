import express from "express"
import {createPost, getAllPosts, getPostById, updatePost, deletePost , toggleLike, searchPosts} from "../controller/post.controller.js"
import protect from "../middleware/auth.middleware.js"

const router = express.Router()


router.get("/search", searchPosts)
router.get("/", getAllPosts)
router.get("/:id", getPostById) 
router.post("/", protect, createPost) //protect
router.put("/:id", protect,updatePost) //protect
router.delete("/:id",protect,deletePost) //protect
router.post("/:id/like", protect,toggleLike) //protect

export default router