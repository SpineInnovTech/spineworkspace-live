import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import mobileGatewayRouter from "./mobileGateway";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(mobileGatewayRouter);

export default router;
