import { z } from 'zod';
import { insertPlayerSchema, insertEventSchema, insertLogSchema, insertMatchSchema, insertGameStateSchema, insertTitleSchema, insertTitleHistorySchema, players, events, logs, matches, gameState, titles, titleHistory } from './schema';

export type { InsertPlayer, Player, InsertEvent, Event, InsertMatch, Match, InsertGameState, GameState, InsertLog, Log, InsertTitle, Title, InsertTitleHistory, TitleHistory } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  gameState: {
    get: {
      method: 'GET' as const,
      path: '/api/game-state',
      responses: {
        200: z.custom<typeof gameState.$inferSelect>(),
      },
    },
    simDay: {
      method: 'POST' as const,
      path: '/api/sim-day',
      responses: {
        200: z.custom<typeof gameState.$inferSelect>(),
      },
    },
  },
  players: {
    list: {
      method: 'GET' as const,
      path: '/api/players',
      responses: {
        200: z.array(z.custom<typeof players.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/players/:id',
      responses: {
        200: z.custom<typeof players.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/players',
      input: insertPlayerSchema,
      responses: {
        201: z.custom<typeof players.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/players/:id',
      input: insertPlayerSchema.partial(),
      responses: {
        200: z.custom<typeof players.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/players/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
  },
  events: {
    list: {
      method: 'GET' as const,
      path: '/api/events',
      responses: {
        200: z.array(z.custom<typeof events.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/events',
      input: insertEventSchema,
      responses: {
        201: z.custom<typeof events.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/events/:id',
      input: insertEventSchema.partial(),
      responses: {
        200: z.custom<typeof events.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/events/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
  },
  matches: {
    list: {
      method: 'GET' as const,
      path: '/api/matches',
      responses: {
        200: z.array(z.custom<typeof matches.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/matches',
      input: insertMatchSchema,
      responses: {
        201: z.custom<typeof matches.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
  logs: {
    list: {
      method: 'GET' as const,
      path: '/api/logs',
      responses: {
        200: z.array(z.custom<typeof logs.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/logs',
      input: insertLogSchema,
      responses: {
        201: z.custom<typeof logs.$inferSelect>(),
      },
    },
  },
  titles: {
    list: {
      method: 'GET' as const,
      path: '/api/titles',
      responses: {
        200: z.array(z.custom<typeof titles.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/titles/:id',
      responses: {
        200: z.custom<typeof titles.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/titles',
      input: insertTitleSchema,
      responses: {
        201: z.custom<typeof titles.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/titles/:id',
      input: insertTitleSchema.partial(),
      responses: {
        200: z.custom<typeof titles.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/titles/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
  },
  titleHistory: {
    list: {
      method: 'GET' as const,
      path: '/api/titles/:titleId/history',
      responses: {
        200: z.array(z.custom<typeof titleHistory.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/titles/:titleId/history',
      input: insertTitleHistorySchema,
      responses: {
        201: z.custom<typeof titleHistory.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/title-history/:id',
      input: insertTitleHistorySchema.partial(),
      responses: {
        200: z.custom<typeof titleHistory.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      },
    },
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
