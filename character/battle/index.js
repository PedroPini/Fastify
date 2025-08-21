import { Character } from "../../schema/character.js";
import JOB_RULES from "../../schema/job.js";

/**
 * Creates a battle endpoint for character battles
 * @param {import('fastify').FastifyInstance} fastify - The Fastify instance
 * @returns {void}
 */
export default function createBattleEndpoint(fastify) {
	/**
	 * Battle endpoint handler - initiates a battle between two characters
	 * @param {import('fastify').FastifyRequest} request - The request object
	 * @param {import('fastify').FastifyReply} reply - The reply object
	 * @returns {Promise<Object>} Battle result with logs and winner/loser
	 */
	fastify.post("/characters/battle", async function handler(request, reply) {
		try {
			const { characterXId, characterYId } = request.body;

			// Input validation
			if (!characterXId || !characterYId) {
				return reply.status(400).send({
					success: false,
					error: "Both characterXId and characterYId are required",
				});
			}

			if (
				typeof characterXId !== "string" ||
				typeof characterYId !== "string"
			) {
				return reply.status(400).send({
					success: false,
					error: "Character IDs must be strings",
				});
			}

			if (characterXId === characterYId) {
				return reply.status(400).send({
					success: false,
					error: "Cannot battle a character against itself",
				});
			}

			// Find the two characters to battle
			const characterX = global.characters.find((c) => c.uuid === characterXId);
			const characterY = global.characters.find((c) => c.uuid === characterYId);

			if (!characterX || !characterY) {
				return reply.status(400).send({
					success: false,
					error: "One or both characters not found",
				});
			}

			// Check if characters are alive
			if (characterX.health <= 0 || characterY.health <= 0) {
				return reply.status(400).send({
					success: false,
					error: "Cannot battle with dead characters",
				});
			}

			// Calculate base stats for both characters
			const xJobRules = JOB_RULES[characterX.job];
			const yJobRules = JOB_RULES[characterY.job];

			// Calculate actual stats based on modifiers
			const xStats = calculateStats(characterX, xJobRules);
			const yStats = calculateStats(characterY, yJobRules);

			// Run the battle
			const battleResult = runBattle(characterX, characterY, xStats, yStats);

			return reply.status(200).send({
				success: true,
				battleLog: battleResult.battleLog,
				winner: battleResult.winner,
				loser: battleResult.loser,
			});
		} catch (err) {
			if (err instanceof Error && "errors" in err) {
				return reply.status(400).send({
					success: false,
					error: err.errors,
				});
			}
			throw err;
		}
	});
}

/**
 * Calculate actual stats based on job modifiers
 * @param {Object} character - The character object
 * @param {Object} jobRules - The job rules for the character's class
 * @param {number} jobRules.strength - Base strength stat
 * @param {number} jobRules.dexterity - Base dexterity stat
 * @param {number} jobRules.intelligence - Base intelligence stat
 * @param {number} jobRules.health - Base health stat
 * @returns {Object} Calculated stats with modifiers applied
 * @returns {number} returns.health - Final health value
 * @returns {number} returns.strength - Final strength value
 * @returns {number} returns.dexterity - Final dexterity value
 * @returns {number} returns.intelligence - Final intelligence value
 * @returns {number} returns.attackModifier - Calculated attack modifier
 * @returns {number} returns.speedModifier - Calculated speed modifier
 */
function calculateStats(character, jobRules) {
	const strength = jobRules.strength || 0;
	const dexterity = jobRules.dexterity || 0;
	const intelligence = jobRules.intelligence || 0;
	const health = jobRules.health || 0;

	// Calculate attack modifier based on job rules
	let attackModifier = 0;
	if (character.job === "Warrior") {
		attackModifier = Math.floor(strength * 0.8 + dexterity * 0.2);
	} else if (character.job === "Thief") {
		attackModifier = Math.floor(
			strength * 0.25 + dexterity * 1.0 + intelligence * 0.25,
		);
	} else if (character.job === "Mage") {
		attackModifier = Math.floor(
			strength * 0.2 + dexterity * 0.2 + intelligence * 1.2,
		);
	}

	// Calculate speed modifier based on job rules
	let speedModifier = 0;
	if (character.job === "Warrior") {
		speedModifier = Math.floor(dexterity * 0.6 + intelligence * 0.2);
	} else if (character.job === "Thief") {
		speedModifier = Math.floor(dexterity * 0.8);
	} else if (character.job === "Mage") {
		speedModifier = Math.floor(dexterity * 0.4 + strength * 0.1);
	}

	return {
		health,
		strength,
		dexterity,
		intelligence,
		attackModifier,
		speedModifier,
	};
}

/**
 * Run the battle between two characters
 * @param {Object} characterX - First character in the battle
 * @param {Object} characterY - Second character in the battle
 * @param {Object} xStats - Calculated stats for character X
 * @param {Object} yStats - Calculated stats for character Y
 * @param {number} xStats.health - Health stat for character X
 * @param {number} xStats.attackModifier - Attack modifier for character X
 * @param {number} yStats.health - Health stat for character Y
 * @param {number} yStats.attackModifier - Attack modifier for character Y
 * @returns {Object} Battle result object
 * @returns {Array<string>} returns.battleLog - Array of battle log messages
 * @returns {string} returns.winner - Name of the winning character
 * @returns {string} returns.loser - Name of the losing character
 */
function runBattle(characterX, characterY, xStats, yStats) {
	const battleLog = [];

	// Battle start
	battleLog.push(
		`Battle between ${characterX.name} (${characterX.job}) - ${xStats.health} HP and ${characterY.name} (${characterY.job}) - ${yStats.health} HP begins!`,
	);

	let xCurrentHP = xStats.health;
	let yCurrentHP = yStats.health;
	let round = 1;

	while (xCurrentHP > 0 && yCurrentHP > 0) {
		// Determine turn order for this round
		const turnOrder = determineTurnOrder(
			characterX,
			characterY,
			xStats.speedModifier,
			yStats.speedModifier,
		);

		if (turnOrder.first === characterX) {
			// Character X goes first
			if (turnOrder.speedLog) {
				battleLog.push(turnOrder.speedLog);
			}

			// Character X attacks Character Y
			const xDamage = Math.floor(Math.random() * (xStats.attackModifier + 1));
			yCurrentHP = Math.max(0, yCurrentHP - xDamage);
			battleLog.push(
				`${characterX.name} attacks ${characterY.name} for ${xDamage} damage, ${characterY.name} has ${yCurrentHP} HP remaining.`,
			);

			// Check if Y is defeated
			if (yCurrentHP <= 0) break;

			// Character Y attacks Character X
			const yDamage = Math.floor(Math.random() * (yStats.attackModifier + 1));
			xCurrentHP = Math.max(0, xCurrentHP - yDamage);
			battleLog.push(
				`${characterY.name} attacks ${characterX.name} for ${yDamage} damage, ${characterX.name} has ${xCurrentHP} HP remaining.`,
			);
		} else {
			// Character Y goes first
			if (turnOrder.speedLog) {
				battleLog.push(turnOrder.speedLog);
			}

			// Character Y attacks Character X
			const yDamage = Math.floor(Math.random() * (yStats.attackModifier + 1));
			xCurrentHP = Math.max(0, xCurrentHP - yDamage);
			battleLog.push(
				`${characterY.name} attacks ${characterX.name} for ${yDamage} damage, ${characterX.name} has ${xCurrentHP} HP remaining.`,
			);

			// Check if X is defeated
			if (xCurrentHP <= 0) break;

			// Character X attacks Character Y
			const xDamage = Math.floor(Math.random() * (xStats.attackModifier + 1));
			yCurrentHP = Math.max(0, yCurrentHP - xDamage);
			battleLog.push(
				`${characterX.name} attacks ${characterY.name} for ${xDamage} damage, ${characterY.name} has ${yCurrentHP} HP remaining.`,
			);
		}

		// Add ellipsis if battle continues
		if (xCurrentHP > 0 && yCurrentHP > 0) {
			battleLog.push("...");
		}

		round++;
	}

	// Determine winner and add final log
	let winner, loser, winnerHP;
	if (xCurrentHP <= 0) {
		winner = characterY;
		loser = characterX;
		winnerHP = yCurrentHP;
	} else {
		winner = characterX;
		loser = characterY;
		winnerHP = xCurrentHP;
	}

	battleLog.push(
		`${winner.name} wins the battle! ${winner.name} still has ${winnerHP} HP remaining!`,
	);

	// Update character health in global storage
	loser.health = 0;
	winner.health = winnerHP;

	return {
		battleLog,
		winner: winner.name,
		loser: loser.name,
	};
}

/**
 * Determine turn order based on speed + random factor
 * @param {Object} characterX - First character
 * @param {Object} characterY - Second character
 * @param {number} xSpeedMod - Speed modifier for character X
 * @param {number} ySpeedMod - Speed modifier for character Y
 * @returns {Object} Turn order information
 * @returns {Object} returns.first - The character who goes first
 * @returns {string|null} returns.speedLog - Log message about speed comparison, null if random choice
 */
function determineTurnOrder(characterX, characterY, xSpeedMod, ySpeedMod) {
	let attempts = 0;
	const maxAttempts = 10; // Prevent infinite loops

	while (attempts < maxAttempts) {
		const xRandomSpeed = Math.floor(Math.random() * (xSpeedMod + 1));
		const yRandomSpeed = Math.floor(Math.random() * (ySpeedMod + 1));

		const xTotalSpeed = xRandomSpeed + xSpeedMod;
		const yTotalSpeed = yRandomSpeed + ySpeedMod;

		if (xTotalSpeed > yTotalSpeed) {
			return {
				first: characterX,
				speedLog: `${characterX.name} ${xTotalSpeed} speed was faster than ${characterY.name} ${yTotalSpeed} speed and will begin this round.`,
			};
		} else if (yTotalSpeed > xTotalSpeed) {
			return {
				first: characterY,
				speedLog: `${characterY.name} ${yTotalSpeed} speed was faster than ${characterX.name} ${xTotalSpeed} speed and will begin this round.`,
			};
		}
		// If it's a draw, try again
		attempts++;
	}

	// If we can't break the tie after max attempts, randomly choose
	const randomChoice = Math.random() < 0.5 ? characterX : characterY;
	return {
		first: randomChoice,
		speedLog: null, // No speed log for random choice
	};
}
