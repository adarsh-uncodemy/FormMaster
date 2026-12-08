import { body, validationResult } from 'express-validator';
import { Project } from '../models/Project.js';
import { TestRun } from '../models/TestRun.js';

export const projectValidators = [
  body('name').trim().isLength({ min: 1, max: 120 }),
  body('description').optional().trim().isLength({ max: 500 }),
  body('baseUrl').isURL({ require_protocol: true }).withMessage('Valid http(s) URL required'),
];

export async function listProjects(req, res, next) {
  try {
    const projects = await Project.find({ userId: req.user.id }).sort({ updatedAt: -1 });
    res.json({ projects });
  } catch (err) {
    next(err);
  }
}

export async function createProject(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    }
    const project = await Project.create({
      userId: req.user.id,
      name: req.body.name,
      description: req.body.description || '',
      baseUrl: req.body.baseUrl,
    });
    res.status(201).json({ project });
  } catch (err) {
    next(err);
  }
}

export async function getProject(req, res, next) {
  try {
    const project = await Project.findOne({ _id: req.params.id, userId: req.user.id });
    if (!project) return res.status(404).json({ message: 'Project not found' });
    res.json({ project });
  } catch (err) {
    next(err);
  }
}

export async function updateProject(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    }
    const project = await Project.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      {
        name: req.body.name,
        description: req.body.description || '',
        baseUrl: req.body.baseUrl,
      },
      { new: true, runValidators: true }
    );
    if (!project) return res.status(404).json({ message: 'Project not found' });
    res.json({ project });
  } catch (err) {
    next(err);
  }
}

export async function deleteProject(req, res, next) {
  try {
    const project = await Project.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!project) return res.status(404).json({ message: 'Project not found' });
    // Soft cleanup of runs is optional; we keep history but can cascade if desired
    await TestRun.deleteMany({ projectId: project._id, userId: req.user.id });
    res.json({ message: 'Project deleted' });
  } catch (err) {
    next(err);
  }
}
