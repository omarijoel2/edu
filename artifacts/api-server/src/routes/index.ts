import { Router, type IRouter } from "express";
import healthRouter from "./health";
import dashboardRouter from "./dashboard";
import enrollmentRouter from "./enrollment";
import attritionRouter from "./attrition";
import capacityRouter from "./capacity";
import ghostRouter from "./ghost";
import fundingRouter from "./funding";
import reconciliationRouter from "./reconciliation";
import placementRouter from "./placement";
import skillsRouter from "./skills";
import equityRouter from "./equity";
import executiveRouter from "./executive";
import auditRouter from "./audit";
import integrationRouter from "./integration";
import mdmRouter from "./mdm";
import adminRouter from "./admin";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/dashboard", dashboardRouter);
router.use("/enrollment", enrollmentRouter);
router.use("/attrition", attritionRouter);
router.use("/capacity", capacityRouter);
router.use("/ghost", ghostRouter);
router.use("/funding", fundingRouter);
router.use("/reconciliation", reconciliationRouter);
router.use("/placement", placementRouter);
router.use("/skills", skillsRouter);
router.use("/equity", equityRouter);
router.use("/executive", executiveRouter);
router.use("/audit", auditRouter);
router.use("/integration", integrationRouter);
router.use("/mdm", mdmRouter);
router.use("/admin", adminRouter);

export default router;
