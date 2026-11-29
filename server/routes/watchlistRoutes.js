import { Router } from "express";
import { createItem, listItems, getItem, updateItem, uploadPoster as savePoster, deleteItem } from "../controllers/watchlistController.js";
import { uploadPoster } from "../middlewares/uploadMiddleware.js";
const router = Router();
router.route("/").get(listItems).post(createItem);
router.route("/:id").get(getItem).put(updateItem).delete(deleteItem);
router.patch("/:id/poster", uploadPoster, savePoster);
export default router;