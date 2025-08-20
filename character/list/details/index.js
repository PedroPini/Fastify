export default function getCharactersDetail(fastify) {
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
