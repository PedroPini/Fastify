/**
 * Creates a character details endpoint
 * @param {import('fastify').FastifyInstance} fastify - The Fastify instance
 * @returns {void}
 */
export default function getCharactersDetail(fastify) {
	/**
	 * Character details endpoint handler - retrieves detailed information about a specific character
	 * @param {import('fastify').FastifyRequest} request - The request object
	 * @param {import('fastify').FastifyReply} reply - The reply object
	 * @param {Object} request.params - URL parameters
	 * @param {string} request.params.id - Character's unique identifier
	 * @returns {Promise<Object>} Character details or error response
	 * @returns {boolean} [returns.success] - Whether the request was successful (only on error)
	 * @returns {string} [returns.error] - Error message if character not found
	 * @returns {Object} [returns] - Character object with all properties (excluding uuid, replaced with id)
	 */
	fastify.get("/character/:id", async function handler(request, reply) {
		const { id } = request.params;
		const characters = global.characters.find(
			(character) => character.uuid === id,
		);
		if (!characters) {
			return reply.status(404).send({
				success: false,
				error: "Character not found",
			});
		}
		const { uuid, ...characterWithoutUuid } = characters;
		return { id: uuid, ...characterWithoutUuid };
	});
}
