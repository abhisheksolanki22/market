const mongoose = require("mongoose");
const BlogSchema = new mongoose.Schema({
    blogImage: {
        type: String,
        required: true,
    },
    title: {
        type: String,
        required: true,
    },
    content: {
        type: String,
        required: true,
    },
})

const Blog = mongoose.model("blog", BlogSchema);
module.exports = Blog;