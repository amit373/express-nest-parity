import express from 'express';
import { ApolloServer } from 'apollo-server-express';
import { buildSchema } from 'type-graphql';
import { LoggerService } from '@common/logger';
import { StudentResolver } from '@graphql/student.resolver';
import { CourseResolver } from '@graphql/course.resolver';
import { container } from '@common/di';
import { JwtService } from '@common/services/jwt.service';
import { ConfigService } from '@config/config.service';
import { ApolloServerPluginLandingPageGraphQLPlayground } from 'apollo-server-core';

const logger = new LoggerService('GraphQL');

/**
 * Extracts JWT token from GraphQL request headers
 *
 * @param {express.Request} req - Express request object
 * @returns {string | null} JWT token or null
 */
const extractTokenFromRequest = (req: express.Request): string | null => {
  const authHeader = req.headers?.authorization || req.headers?.Authorization;
  if (!authHeader) return null;
  const authHeaderStr = Array.isArray(authHeader) ? authHeader[0] : authHeader;
  if (typeof authHeaderStr !== 'string') return null;
  const [type, token] = authHeaderStr.split(' ');
  return type === 'Bearer' ? token || null : null;
};

/**
 * Sets up GraphQL server with Apollo Server
 * Note: The container.get() function is required by type-graphql for dependency resolution
 *
 * @param {express.Application} app - Express application instance
 * @throws {Error} If setup fails
 */
export const setupGraphQL = async (app: express.Application): Promise<void> => {
  try {
    const jwtService = container.resolve<JwtService>(JwtService);
    const configService = container.resolve<ConfigService>(ConfigService);

    // Build GraphQL schema with custom container for DI
    // Note: container.get() is required by type-graphql and is acceptable here
    const schema = await buildSchema({
      resolvers: [StudentResolver, CourseResolver],
      validate: true,
      container: {
        get: <T>(someClass: new (...args: unknown[]) => T): T => {
          return container.resolve(someClass);
        },
      },
      authChecker: (
        { context }: { context: { user?: { roles?: string[]; permissions?: string[] } } },
        roles?: string[]
      ) => {
        const user = context.user;
        if (!user) {
          return false;
        }

        // If no roles/permissions required, just check if user is authenticated
        if (!roles || roles.length === 0) {
          return true;
        }

        const userRoles = user.roles || [];
        const userPermissions = user.permissions || [];

        // Check each requirement - it could be a role or a permission
        for (const requirement of roles) {
          // Check if it's a permission pattern (contains ':')
          if (requirement.includes(':')) {
            // It's a permission requirement
            const hasPermission =
              userPermissions.includes(requirement) ||
              userPermissions.includes(`${requirement.split(':')[0]}:*`);
            if (!hasPermission) {
              return false;
            }
          } else {
            // It's a role requirement
            if (!userRoles.includes(requirement)) {
              return false;
            }
          }
        }

        return true;
      },
    });

    // Create and start Apollo Server with context
    const apolloServer = new ApolloServer({
      schema,
      introspection: configService.isDevelopment(),
      plugins: [ApolloServerPluginLandingPageGraphQLPlayground()],
      context: ({ req }: { req: express.Request }) => {
        const token = extractTokenFromRequest(req);
        let user = null;

        if (token) {
          try {
            const payload = jwtService.verify(token);
            user = payload;
          } catch (error) {
            // Invalid token, user remains null
          }
        }

        return {
          req,
          user,
        };
      },
    });

    await apolloServer.start();
    // @ts-expect-error - Apollo Server Express types have compatibility issues with Express types
    apolloServer.applyMiddleware({ app });

    logger.log('GraphQL server initialized successfully');
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.stack : String(error);
    logger.error('Error setting up GraphQL:', errorMessage);
    throw error;
  }
};
