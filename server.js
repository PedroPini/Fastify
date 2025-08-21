// Import the framework and instantiate it
import Fastify from "fastify";
import { success } from "zod";
import createBattleEndpoint from "./character/battle/index.js";
import createCharacterEndpoint from "./character/create/index.js";
import getCharactersDetail from "./character/list/details/index.js";
import getJobsInfo from "./character/list/jobRules/index.js";
import getCharactersList from "./character/list/main/index.js";

/**
 * Main server configuration and setup
 * Creates a Fastify instance and registers all character-related endpoints
 */
const fastify = Fastify({
	logger: true,
});

// Initialize global character storage
global.characters = [];

// Register all endpoints
getJobsInfo(fastify);
createCharacterEndpoint(fastify);
getCharactersList(fastify);
getCharactersDetail(fastify);
createBattleEndpoint(fastify);

/**
 * Start the server and listen on port 3000
 * Handles server startup errors gracefully
 */
try {
	await fastify.listen({ port: 3000 });
} catch (err) {
	fastify.log.error(err);
	process.exit(1);
}
