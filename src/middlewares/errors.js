// Express 4 no captura los errores de los controladores async: sin esto, un fallo de MySQL cierra el proceso
export const catchErrors = (controller) => (req, res, next) =>
    controller(req, res, next).catch(next)

export const errorHandler = (error, req, res, next) => {
    // Los errores 4xx (por ejemplo, un JSON mal escrito) traen su propio estado
    if (error.status >= 400 && error.status < 500) {
        return res.status(error.status).json({message: 'Petición inválida'})
    }

    console.error(error.code, error.message)
    res.status(500).json({message: 'Error interno del servidor'})
}
