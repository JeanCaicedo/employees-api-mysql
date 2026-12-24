import express from 'express'
import employeesRoutes from './routes/employees.routes.js'
import indexRoutes from './routes/index.routes.js'
import { errorHandler } from './middlewares/errors.js'


const app = express() 

app.use(express.json())

app.use(indexRoutes)
app.use('/api',employeesRoutes)

app.use(errorHandler)

const port = process.env.PORT || 3000
export const server = app.listen(port)
console.log("Server on port", port)