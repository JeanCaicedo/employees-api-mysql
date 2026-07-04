import express from 'express'
import employeesRoutes from './routes/employees.routes.js'
import indexRoutes from './routes/index.routes.js'


const app = express() 

app.use(express.json())

app.use(indexRoutes)
app.use('/api',employeesRoutes)

const port = process.env.PORT || 3000
app.listen(port)
console.log("Server on port", port)