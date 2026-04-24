import { Post } from "../models/post.model.js"
// POST /api/posts
export const createPost = async(req,res)=>{
    try {
        const {title, content, tags} = req.body
        const author = req.user._id

        if(!title || !content){
            return res.status(400).json({message: "Title and content are required"})
        }

        const post = await Post.create({title, content, tags, author})

        return res.status(201).json({message: "Post created", post})
        
    } catch (error) {
        return res.status(500).json({message:"Server error:", error: error.message })
    }
}

//GET /api/posts
export const getAllPosts = async(req,res)=>{
    try {
        const page = parseInt(req.query.page) || 1
        const limit = parseInt(req.query.limit) || 10
        const skip = (page - 1) * limit 
        
        const total = await Post.countDocuments()
        const posts = await Post.find()
        .populate("author", "name email")
        .sort({ createdAt: -1})
        .skip(skip)
        .limit(limit)

        return res.status(200).json({
            data: posts,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total/ limit)
            }
        })
    } catch (error) {
        return res.status(500).json({message:"Server error:" , error:error.message})
    }
}

//Get /api/posts/:id
export const getPostById = async(req,res)=>{
    try {
        
        const post = await Post.findById(req.params.id)
        .populate("author", "name email")

        if(!post){
            return res.status(404).json({message: "Post not found"})
        }

        return res.status(200).json({ post })

    } catch (error) {
        return res.status(500).json({message:"Server error:" , error:error.message})
        
    }
}

//PUT /api/posts/:id
export const updatePost = async (req,res)=>{
    try {
        
        const {title, content, tags} = req.body

        //finding the post
        const post = await Post.findById(req.params.id)
        if(!post){
            return res.status(404).json({message: "Post not found"})
        }

        //2. check ownership (owner/admin)
        const isOwner = post.author.toString() === req.user._id.toString()
        const isAdmin = req.user.role === "admin"

        if(!isOwner && !isAdmin){
            return res.status(403).json({ message: "Not allowed to edit this post"})
        }

        //out the updated content
        post.title = title || post.title
        post.content = content || post.content
        post.tags = tags || post.tags

        await post.save()

        return res.status(200).json({message: "Post Updated", post})

    } catch (error) {
        return res.status(500).json({message:"Server error:" , error:error.message})
    }
}

//DELETE /api/posts/:id
export const deletePost = async(req,res)=>{
    try {
        const post = await Post.findById(req.params.id)
        if(!post){
            return res.status(404).json({message: "Post not found"})
        }

        const isOwner = post.author.toString() === req.user._id.toString()
        const isAdmin = req.user.role === "admin"

        if(!isOwner && !isAdmin){
            return res.status(403).json({ message: "Not allowed to edit this post"})
        }

        await post.deleteOne()

        return res.status(200).json({message: "Post deleted"})

    } catch (error) {
       return res.status(500).json({message:"Server error:" , error:error.message})
    }
}

//POST /api/posts/search
export const toggleLike = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
    if (!post) {
      return res.status(404).json({ message: "Post not found" })
    }

    const userId = req.user._id
    const alreadyLiked = post.likes.includes(userId)

    if (alreadyLiked) {
      post.likes = post.likes.filter(id => id.toString() !== userId.toString())
      post.likesCount = post.likes.length
    } else {
      post.likes.push(userId)
      post.likesCount = post.likes.length
    }

    await post.save()

    return res.status(200).json({
      message: alreadyLiked ? "Post unliked" : "Post liked",
      likesCount: post.likesCount
    })

  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message })
  }
}

//GET /api/posts/:id/like
export const searchPosts = async (req, res) => {
  try {
    const { q } = req.query

    if (!q) {
      return res.status(400).json({ message: "Search query is required" })
    }

    const posts = await Post.find({
      $or: [
        { title: { $regex: q, $options: "i" } },
        { tags: { $regex: q, $options: "i" } }
      ]
    }).populate("author", "name email")

    return res.status(200).json({ data: posts, total: posts.length })

  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message })
  }
}