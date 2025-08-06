
import { initTRPC } from '@trpc/server';
import { createHTTPServer } from '@trpc/server/adapters/standalone';
import 'dotenv/config';
import cors from 'cors';
import superjson from 'superjson';

// Import schemas
import { 
  getWifiCredentialsInputSchema,
  createSurveyInputSchema,
  createComplaintInputSchema,
  updateComplaintInputSchema
} from './schema';

// Import handlers
import { getWifiCredentials } from './handlers/get_wifi_credentials';
import { createSurvey } from './handlers/create_survey';
import { getSurveys } from './handlers/get_surveys';
import { createComplaint } from './handlers/create_complaint';
import { getComplaints } from './handlers/get_complaints';
import { updateComplaint } from './handlers/update_complaint';
import { getSurveyAnalytics } from './handlers/get_survey_analytics';
import { getComplaintAnalytics } from './handlers/get_complaint_analytics';

const t = initTRPC.create({
  transformer: superjson,
});

const publicProcedure = t.procedure;
const router = t.router;

const appRouter = router({
  healthcheck: publicProcedure.query(() => {
    return { status: 'ok', timestamp: new Date().toISOString() };
  }),
  
  // WiFi credentials endpoints
  getWifiCredentials: publicProcedure
    .input(getWifiCredentialsInputSchema)
    .query(({ input }) => getWifiCredentials(input)),
  
  // Survey endpoints
  createSurvey: publicProcedure
    .input(createSurveyInputSchema)
    .mutation(({ input }) => createSurvey(input)),
  
  getSurveys: publicProcedure
    .query(() => getSurveys()),
  
  getSurveyAnalytics: publicProcedure
    .query(() => getSurveyAnalytics()),
  
  // Complaint endpoints
  createComplaint: publicProcedure
    .input(createComplaintInputSchema)
    .mutation(({ input }) => createComplaint(input)),
  
  getComplaints: publicProcedure
    .query(() => getComplaints()),
  
  updateComplaint: publicProcedure
    .input(updateComplaintInputSchema)
    .mutation(({ input }) => updateComplaint(input)),
  
  getComplaintAnalytics: publicProcedure
    .query(() => getComplaintAnalytics()),
});

export type AppRouter = typeof appRouter;

async function start() {
  const port = process.env['SERVER_PORT'] || 2022;
  const server = createHTTPServer({
    middleware: (req, res, next) => {
      cors()(req, res, next);
    },
    router: appRouter,
    createContext() {
      return {};
    },
  });
  server.listen(port);
  console.log(`TRPC server listening at port: ${port}`);
}

start();
