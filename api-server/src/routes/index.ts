import { Router, type IRouter } from "express";
import healthRouter from "./health";
import generateRouter from "./generate";
import galleryRouter from "./gallery";

const router: IRouter = Router();

router.use(healthRouter);
router.use(generateRouter);
router.use(galleryRouter);

export default router;
