import { Router } from 'express';
import {
  getScreenings,
  createScreeningEndpoint,
  analyzeScreening,
  analyzeImageUpload,
  getSampleImage,
} from '../controllers/apiController.js';
import { requireAuth } from '../middleware/auth.js';
import { upload, handleUploadError } from '../middleware/upload.js';

const router = Router();

router.use(requireAuth);

router.get('/screenings', getScreenings);
router.post('/screenings', createScreeningEndpoint);
router.post('/analyze', analyzeScreening);
router.post('/analyze-image', upload.single('image'), handleUploadError, analyzeImageUpload);
router.post('/sample-image', getSampleImage);

export default router;
