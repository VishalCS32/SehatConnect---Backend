import express from 'express'
import dotenv from 'dotenv'
import { connectdb } from './ConnectDB/ConnectDB.js'
import cors from'cors'
import authroute from '../Backend/Routes/Auth.routes.js'
import { askLlama, getChats } from './Controller/llamaController.js'
import { protect } from './Middleware/Token.js'

dotenv.config()
const app = express()
app.use(express.json())

// Updated CORS configuration for Server-Sent Events
app.use(cors({
  origin: "http://localhost:5173",
  credentials: true,
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Accept', 'Cache-Control']
}));

app.use("/auth", authroute);
app.post("/msg",protect, askLlama);
app.get("/msg", protect, getChats);   // GET /msg (chat history)


const port = process.env.PORT || 3000
app.listen(port, () => {
    connectdb()
    console.log("Server is Running on PORT:", port)
})