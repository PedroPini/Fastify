import { uuid } from "zod";
import { Character } from "../../schema/character.js";
import JOB_RULES from "../../schema/job.js";
export default function createCharacterEndpoint(fastify) {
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
