// Import the framework and instantiate it
import Fastify from "fastify";
import { success } from "zod";
import createBattleEndpoint from "./character/battle/index.js";
import createCharacterEndpoint from "./character/create/index.js";
import getCharactersDetail from "./character/list/details/index.js";
import getJobsInfo from "./character/list/jobRules/index.js";
import getCharactersList from "./character/list/main/index.js";

const fastify = Fastify({
	logger: true,
});

global.characters = [];

// Declare a route
fastify.get("/", async function handler(request, reply) {
	return { characters: global.characters };
});

getJobsInfo(fastify);
createCharacterEndpoint(fastify);
getCharactersList(fastify);

getCharactersDetail(fastify);
createBattleEndpoint(fastify);
// Run the server!
try {
	await fastify.listen({ port: 3000 });
} catch (err) {
	fastify.log.error(err);
	process.exit(1);
}
