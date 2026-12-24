import { Router } from "express";
import { createEmployees, deleteEmployees, getEmployees, updateEmployees,getEmployeesById } from "../controllers/employees.controller.js";
import { catchErrors } from "../middlewares/errors.js";

const router = Router();

router.get('/employees', catchErrors(getEmployees))

router.get('/employees/:id', catchErrors(getEmployeesById))



router.post('/employees', catchErrors(createEmployees))

router.patch('/employees/:id', catchErrors(updateEmployees))

router.delete('/employees/:id', catchErrors(deleteEmployees))

export default router;