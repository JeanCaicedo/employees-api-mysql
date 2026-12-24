import { pool } from '../db.js'

// Límites de las columnas name VARCHAR(45) y salary INT
const isValidName = (name) => typeof name === 'string' && name.trim() !== '' && name.length <= 45
const isValidSalary = (salary) => Number.isInteger(salary) && salary >= 0 && salary <= 2147483647

// El id llega como texto en la ruta; la columna es INT
const isValidId = (id) => /^\d+$/.test(id) && Number(id) >= 1 && Number(id) <= 2147483647

const idError = {message: 'id debe ser un número entero entre 1 y 2147483647'}
const nameError = {message: 'name es obligatorio y debe tener entre 1 y 45 caracteres'}
const salaryError = {message: 'salary es obligatorio y debe ser un número entero mayor o igual a 0'}


export const getEmployees = async (req, res) => {
    const [ rows ] = await pool.query('SELECT * FROM employees')
    res.json(rows)
    }

export const getEmployeesById = async (req, res) => {
    if (!isValidId(req.params.id)) return res.status(400).json(idError)

    const [rows] = await  pool.query('SELECT * FROM employees WHERE id = ?', [req.params.id])
    
if (rows.length <= 0) return res.status(404).json({message: 'Empleado no encontrado'})
    res.json(rows[0])
}

export const createEmployees = async (req, res) => {
    const {name, salary} = req.body
    if (!isValidName(name)) return res.status(400).json(nameError)
    if (!isValidSalary(salary)) return res.status(400).json(salaryError)

    const [rows] = await pool.query('INSERT INTO employees (name, salary) VALUES (?, ?)', [name, salary])
    res.send({ 
        id: rows.insertId,
        name,
        salary
     })
}

export const deleteEmployees = async (req, res) => {
    if (!isValidId(req.params.id)) return res.status(400).json(idError)

    const [result] = await pool.query('DELETE FROM employees WHERE id = ?', [req.params.id])
    if (result.affectedRows ===  0) return res.status(404).json({message: 'Empleado no encontrado'})
    
    res.sendStatus(204)
}


export const updateEmployees = async (req, res) => {
    const {id} = req.params
    const {name, salary} = req.body
    if (!isValidId(id)) return res.status(400).json(idError)

    // Solo se validan los campos enviados; los que faltan conservan su valor
    if (name !== undefined && !isValidName(name)) return res.status(400).json(nameError)
    if (salary !== undefined && !isValidSalary(salary)) return res.status(400).json(salaryError)
    
    const [result] = await pool.query('UPDATE employees SET name = IFNULL(?, name), salary = IFNULL(?, salary) WHERE id = ?', [name, salary, id])
    
    if (result.affectedRows ===  0) return res.status(404).json({message: 'Empleado no encontrado'})

    const [rows] = await pool.query('SELECT * FROM employees WHERE id = ?', [id])

    res.json(rows[0])
}