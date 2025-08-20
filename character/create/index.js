import { uuid } from "zod";
import { Character } from "../../schema/character.js";
import JOB_RULES from "../../schema/job.js";
export default function createCharacterEndpoint(fastify, characters) {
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
			console.log("🍎 REQUESTBODY:", requestBody, newCharacter);
			return reply.status(200).send({
				success: true,
			});
		} catch (err) {
			if (err instanceof Error && "erros" in err) {
				return reply.status(400).send({
					success: false,
					error: err.errors,
				});
			}
			throw err;
		}
	});
}
