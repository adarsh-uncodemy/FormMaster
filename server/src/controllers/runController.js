import { body, validationResult } from 'express-validator';
import { Project } from '../models/Project.js';
import { TestRun } from '../models/TestRun.js';
import { TestCaseResult } from '../models/TestCaseResult.js';
import { executeTestRun } from '../services/playwrightRunner.js';

const ALLOWED_SUITES = ['smoke', 'forms', 'validation'];

export const createRunValidators = [
  body('projectId').isMongoId(),
  body('targetUrl').optional().isURL({ require_protocol: true }),
  body('suites').optional().isArray(),
  body('suites.*').optional().isIn(ALLOWED_SUITES),
];

export async function createRun(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    }

    const project = await Project.findOne({ _id: req.body.projectId, userId: req.user.id });
    if (!project) return res.status(404).json({ message: 'Project not found' });

    const targetUrl = req.body.targetUrl || project.baseUrl;
    const suites = (req.body.suites || ['smoke', 'forms']).filter((s) => ALLOWED_SUITES.includes(s));

    const run = await TestRun.create({
      userId: req.user.id,
      projectId: project._id,
      targetUrl,
      suites,
      status: 'queued',
    });

    // Fire-and-forget execution (in production use a proper queue)
    setImmediate(() => {
      executeTestRun(run._id).catch((err) => console.error('Run execution error:', err));
    });

    res.status(201).json({ run });
  } catch (err) {
    next(err);
  }
}

export async function listRuns(req, res, next) {
  try {
    const filter = { userId: req.user.id };
    if (req.query.projectId) filter.projectId = req.query.projectId;
    const runs = await TestRun.find(filter)
      .sort({ createdAt: -1 })
      .limit(50)
      .populate('projectId', 'name baseUrl');
    res.json({ runs });
  } catch (err) {
    next(err);
  }
}

export async function getRun(req, res, next) {
  try {
    const run = await TestRun.findOne({ _id: req.params.id, userId: req.user.id }).populate(
      'projectId',
      'name baseUrl'
    );
    if (!run) return res.status(404).json({ message: 'Run not found' });

    const results = await TestCaseResult.find({ runId: run._id }).sort({ createdAt: 1 });
    res.json({ run, results });
  } catch (err) {
    next(err);
  }
}
