import express from 'express'
import cors from 'cors'
import 'dotenv/config'

// app config
const app= express()
const port= process.env.PORT || 4000



// middlewares
app.use(express.json())
app.use(cors())



app.get('/',(req,res)=>{
    res.send('API WORKING')
})

app.listen(port, ()=> 
    console.log(`Server running on port http://localhost:${port}`)
)