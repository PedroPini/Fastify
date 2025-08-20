export default function getCharactersList(fastify) {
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
