import "dotenv/config"
import express from "express"
import connectDb from "./config/db.js"
import authRoutes from "./routes/auth.route.js"
import postRoutes from "./routes/post.route.js"
import commentRoutes from "./routes/comment.route.js"
import errorHandler from "./middleware/error.middleware.js"

import cors from "cors"

const app = express()
app.use(cors({ origin: "*", credentials: true }))
app.use(express.json())

connectDb()

const PORT= process.env.PORT || 8000;

app.use("/api/auth", authRoutes)
app.use("/api/posts", postRoutes)
app.use("/api/posts/:postId/comments", commentRoutes)

app.get("/health", (req,res)=>{
    res.json({status: "ok"})
})

app.use(errorHandler)

app.listen(PORT,()=>{
    console.log(`Server is runnning on PORT:${PORT}`)
})