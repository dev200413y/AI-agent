import cors from 'cors';
import express from 'express';
import agentsRouter from './routes/agents.js';
import analyticsRouter from './routes/analytics.js';
import authRouter from './routes/auth.js';
import callsRouter from './routes/calls.js';
import campaignsRouter from './routes/campaigns.js';
import healthRouter from './routes/health.js';
import leadsRouter from './routes/leads.js';
import organizationRouter from './routes/organization.js';
import workflowsRouter from './routes/workflows.js';
import workspaceRouter from './routes/workspace.js';

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get('/', (_request, response) => {
    response.json({
      service: 'everyagent-api',
      ok: true,
      message: 'EveryAgent backend is running. Open the app at http://localhost:5173 or API docs at /api.'
    });
  });

  app.use('/api/health', healthRouter);
  app.use('/api/auth', authRouter);
  app.use('/api/workspace', workspaceRouter);
  app.use('/api/leads', leadsRouter);
  app.use('/api/agents', agentsRouter);
  app.use('/api/campaigns', campaignsRouter);
  app.use('/api/calls', callsRouter);
  app.use('/api/workflows', workflowsRouter);
  app.use('/api/organization', organizationRouter);
  app.use('/api/analytics', analyticsRouter);

  app.use('/api', (_request, response) => {
    response.json({
      service: 'everyagent-api',
      routes: [
        '/api/health',
        '/api/auth/session',
        '/api/auth/demo-login',
        '/api/workspace',
        '/api/workspace/bootstrap',
        '/api/leads',
        '/api/agents',
        '/api/campaigns',
        '/api/calls',
        '/api/workflows',
        '/api/organization',
        '/api/analytics'
      ]
    });
  });

  return app;
}
