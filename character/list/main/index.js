/**
 * Creates a characters list endpoint
 * @param {import('fastify').FastifyInstance} fastify - The Fastify instance
 * @returns {void}
 */
export default function getCharactersList(fastify) {
	/**
	 * Characters list endpoint handler - retrieves a list of all characters with basic information
	 * @param {import('fastify').FastifyRequest} request - The request object
	 * @param {import('fastify').FastifyReply} reply - The reply object
	 * @returns {Promise<Object>} List of characters with id, name, job, and status
	 * @returns {Array<Object>} returns.characters - Array of character objects
	 * @returns {string} returns.characters[].id - Character's unique identifier
	 * @returns {string} returns.characters[].name - Character's name
	 * @returns {string} returns.characters[].job - Character's job class
	 * @returns {boolean} returns.characters[].status - Whether character is alive (health > 0)
	 */
	fastify.get("/characters/list", async function handler(request, reply) {
		const characters = global.characters.map((character) => ({
			id: character.uuid,
			name: character.name,
			job: character.job,
			status: character.health > 0,
		}));
		return { characters };
	});
}
