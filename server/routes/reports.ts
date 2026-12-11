import { Router } from 'express';
import { createReport, getReports, getReportById, analyzeReport, checkDuplicates } from '../controllers/reports';
import { getComments, createComment } from '../controllers/comments';
import { authenticate, optionalAuthenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { z } from 'zod';

const router = Router();

const reportSchema = z.object({
  body: z.object({
    imageUrl: z.string().url(),
    description: z.string().optional(),
    location: z.object({
      type: z.literal('Point'),
      coordinates: z.array(z.number()).length(2),
    }),
    address: z.string().optional(),
    category: z.string().optional(),
    severity: z.enum(['low', 'medium', 'high', 'critical']).optional(),
    duplicateOf: z.string().optional(),
  }).passthrough(),
});

router.post('/', optionalAuthenticate, validate(reportSchema), createReport);
router.get('/', getReports); // public or auth depending on need; let's allow public for map
router.get('/:id', getReportById);
router.get('/:id/comments', getComments);
router.post('/:id/comments', authenticate, createComment);

router.post('/analyze', optionalAuthenticate, analyzeReport);
router.post('/duplicate-check', optionalAuthenticate, checkDuplicates);

export default router;
