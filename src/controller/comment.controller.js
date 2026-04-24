import { Comment } from "../models/comment.model.js"
import { Post } from "../models/post.model.js"

export const getComments = async (req, res) => {
  try {
    const post = await Post.findById(req.params.postId)
    if (!post) {
      return res.status(404).json({ message: "Post not found" })
    }

    const comments = await Comment.find({ post: req.params.postId })
      .populate("author", "name email")
      .sort({ createdAt: -1 })

    return res.status(200).json({ data: comments, total: comments.length })

  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message })
  }
}

export const addComment = async (req, res) => {
  try {
    const { content } = req.body

    if (!content) {
      return res.status(400).json({ message: "Content is required" })
    }

    const post = await Post.findById(req.params.postId)
    if (!post) {
      return res.status(404).json({ message: "Post not found" })
    }

    const comment = await Comment.create({
      content,
      post: req.params.postId,
      author: req.user._id
    })

    await comment.populate("author", "name email")
    return res.status(201).json({ message: "Comment added", comment })

  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message })
  }
}

export const updateComment = async (req, res) => {
  try {
    const { content } = req.body

    const comment = await Comment.findById(req.params.id)
    if (!comment) {
      return res.status(404).json({ message: "Comment not found" })
    }

    const isOwner = comment.author.toString() === req.user._id.toString()
    const isAdmin = req.user.role === "admin"

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: "Not allowed to edit this comment" })
    }

    comment.content = content || comment.content
    await comment.save()

    return res.status(200).json({ message: "Comment updated", comment })

  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message })
  }
}

export const deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id)
    if (!comment) {
      return res.status(404).json({ message: "Comment not found" })
    }

    const isOwner = comment.author.toString() === req.user._id.toString()
    const isAdmin = req.user.role === "admin"

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: "Not allowed to delete this comment" })
    }

    await comment.deleteOne()
    return res.status(200).json({ message: "Comment deleted" })

  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message })
  }
}