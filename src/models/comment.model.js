import mongoose from "mongoose";

const commentSchma = new mongoose.Schema(
    {
        content:{
            type:String,
            required: [true, "Content is required"],
            maxLength: 500,
        },
        post:{
            type:mongoose.Schema.Types.ObjectId,
            ref: "Post",
            required: [true, 'Post is required']
        },
        author:{
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: [true, 'Author is required']           
        }
    }
    ,{timestamps: true}
)


export const Comment = mongoose.model('Comment',commentSchma)