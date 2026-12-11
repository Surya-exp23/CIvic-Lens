import { Request, Response } from 'express';
import mongoose from 'mongoose';
import Comment from '../models/Comment';
import Report from '../models/Report';
import { asyncHandler } from '../utils/asyncHandler';
import { calculatePriorityScore, getLocationRiskForCategory } from '../services/priorityService';

// Public: anyone (citizens, admins, departments) can read comments
export const getComments = asyncHandler(async (req: Request, res: Response) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ error: { code: 'BAD_REQUEST', message: 'Invalid report id' } });
  }
  const comments = await Comment.find({ reportId: req.params.id }).sort({ createdAt: -1 }).limit(200);
  res.status(200).json({ comments, total: comments.length });
});

// Authenticated: any logged-in user can comment; each comment raises priority
export const createComment = asyncHandler(async (req: any, res: Response) => {
  const text = (req.body?.text || '').trim();
  if (!text || text.length > 500) {
    return res.status(400).json({ error: { code: 'BAD_REQUEST', message: 'Comment must be 1-500 characters' } });
  }
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ error: { code: 'BAD_REQUEST', message: 'Invalid report id' } });
  }
  const report = await Report.findById(req.params.id);
  if (!report) {
    return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Report not found' } });
  }

  const comment = await Comment.create({
    reportId: report._id,
    userId: req.user._id,
    userName: req.user.name,
    userRole: req.user.role || 'citizen',
    text,
  });

  report.commentCount = (report.commentCount || 0) + 1;
  const daysUnresolved = Math.floor((Date.now() - new Date(report.createdAt).getTime()) / (1000 * 60 * 60 * 24));
  report.priorityScore = calculatePriorityScore(
    report.severity,
    report.confidence,
    report.relatedReports?.length || 0,
    0,
    getLocationRiskForCategory(report.category),
    daysUnresolved,
    report.commentCount
  );
  await report.save();

  res.status(201).json({ comment, commentCount: report.commentCount, priorityScore: report.priorityScore });
});
