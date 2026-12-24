import { Router } from "express";

import { ping } from '../controllers/index.controller.js'
import { catchErrors } from '../middlewares/errors.js'

const router = Router()

router.get('/ping', catchErrors(ping));

export default router;