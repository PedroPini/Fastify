import { Character } from "../../schema/character.js";
import JOB_RULES from "../../schema/job.js";

/**
 * Creates a character creation endpoint
 * @param {import('fastify').FastifyInstance} fastify - The Fastify instance
 * @returns {void}
 */
export default function createCharacterEndpoint(fastify) {
	/**
	 * Character creation endpoint handler - creates a new character with specified job and stats
	 * @param {import('fastify').FastifyRequest} request - The request object containing character data
	 * @param {import('fastify').FastifyReply} reply - The reply object
	 * @returns {Promise<Object>} Response indicating success or failure
	 * @returns {boolean} returns.success - Whether the character was created successfully
	 * @returns {Array} [returns.error] - Array of validation errors if creation failed
	 */
	fastify.post("/character/create", async function handler(request, reply) {
		try {
			const requestBody = request.body;
			const parsed = Character.parse(requestBody);
			const baseStats = JOB_RULES[parsed.job];
			const newCharacter = {
				uuid: crypto.randomUUID(),
				...parsed,
				...baseStats,
			};

			global.characters.push(newCharacter);
			return reply.status(200).send({
				success: true,
			});
		} catch (err) {
			// Check if it's a ZodError by constructor name
			if (err && err?.constructor.name === "ZodError") {
				return reply.status(400).send({
					success: false,
					error: err.issues || err.errors || [],
				});
			}
			throw err;
		}
	});
}
