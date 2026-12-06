require('dotenv').config()

const express = require('express')
const cors = require('cors')
const mongoose = require('mongoose')



const app = express()

app.use(cors())
app.use(express.json())

const blogSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Title is required firld'],
        trim: true
    }, content: {
        type: String,
        required: [true, 'Content is required field'],
        trim: true,
    }, Author: {
        type: String,
        required: [true, 'Author is required field'],
        trim: true,

    }, category: {
        type: String,
        required: [true, 'category is required field']
    }
})

const blogArr = mongoose.model('blogsArr', blogSchema)
const PORT = 3000

//multiple post get 
app.get("/api/posts", async (req, res) => {
    try {
        // let reqBody = req.body
        let allPostGet = await blogArr.find()
        res.status(200).json({
            message: 'posts fetched successfully',
            data: allPostGet,
            count: allPostGet.length
        })

    } catch (err) {
        res.status(500).json({
            message: 'server error',
            error: err.errors
        })
    }
})

//new post create

app.post("/api/posts", async (req, res) => {
    try {
        let body = req.body
        let newpost = await blogArr.create(body)


        res.status(200).json({
            message: 'new post created successfully',
            data: newpost
        })

    } catch (err) {
        if (err.name === "ValidationsError") {
            return res.status(400).json({
                message: 'validation error',
                error: Object.values(err.errors).map(e => e.message)
            })
        }
        res.status(500).json({
            message: 'serevr error'
        })
    }
})

//get single post

app.get("/api/posts/:id", async (req, res)=>{
    try{
        let id = req.params.id
        let singleGet = await blogArr.findById(id)
        if(!singleGet){
           return  res.status(404).json({
                message : 'single obj not found'
            })
        }
        res.status(200).json({
            message : 'single object get successfully',
            data : singleGet
        })

    }catch(err){
        if(err.name === "CastError"){
            return res.status(400).json({
                message : 'invalid id format'
            })
        }
        res.status(500).json({
            message : 'server error',
            error : err.errors
        })
    }

})

//update post

app.patch("/api/posts/:id", async (req, res)=>{
    try{
        let id = req.params.id
        let body = req.body

        let updateObj = await blogArr.findByIdAndUpdate(id, body,{
            strict : true,
            new :true,
            runValidators : true
        })

        if(!updateObj){
            return res.status(404).json({
                message : 'data not found while updating'
            })
        }

        res.status(200).json({
            message : 'post updated successfully',
            data : updateObj
        })
    }catch(err){
        if(err.name === "ValidationsError"){
            return res.status(400).json({
                message : 'validation error',
                error : Object.values(err.errors).map(e => e.message)
            })
        }
        if(err.name === "CastError"){
            return res.status(400).json({
                message : 'Id format is invalid'
            })
        }
        res.status(500).json({
            message : 'server error',
            error : err.errors
        })
    }
})

// remove post

app.delete("/api/posts/:id", async (req, res)=>{
    try{
        let id = req.params.id
        let removeBlog = await blogArr.findByIdAndDelete(id)
        if(!removeBlog){
            return res.status(404).json({
            message : 'data not found while removing'
            })
        }
        res.status(200).json({
            message : 'post removed successfully',
            data : removeBlog
        })


    }catch(err){
        if(err.name === "CatsError"){
           return res.status(400).json({
                message : 'invalid id format'
            })
        }
        res.status(500).json({
            message : 'server error',
            error : err.errors
        })

    }
})

// connection

async function startServer() {
    try {
        if (!process.env.MONGODB_URI) {
            throw new Error('MONGODB_URI is missing')
        }

        await mongoose.connect(process.env.MONGODB_URI)
        console.log('MongoDB URI connected successfully')

        app.listen(PORT, () => {
            console.log(`Server is listening on PORT ${PORT}`)
        })
    } catch (err) {
        console.log(`sever error`, err);
        process.exit(1)
    }
}

startServer()




