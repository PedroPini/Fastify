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
	const baseStats = extractBaseStats(jobRules);
	const attackModifier = calculateAttackModifier(character.job, baseStats);
	const speedModifier = calculateSpeedModifier(character.job, baseStats);

	return {
		...baseStats,
		attackModifier,
		speedModifier,
	};
}

/**
 * Extract base stats from job rules
 * @param {Object} jobRules - The job rules object
 * @returns {Object} Base stats object
 */
function extractBaseStats(jobRules) {
	return {
		strength: jobRules.strength || 0,
		dexterity: jobRules.dexterity || 0,
		intelligence: jobRules.intelligence || 0,
		health: jobRules.health || 0,
	};
}

/**
 * Calculate attack modifier based on job and stats
 * @param {string} job - The character's job class
 * @param {Object} stats - Base stats object
 * @returns {number} Calculated attack modifier
 */
function calculateAttackModifier(job, stats) {
	const { strength, dexterity, intelligence } = stats;

	switch (job) {
		case "Warrior":
			return Math.floor(strength * 0.8 + dexterity * 0.2);
		case "Thief":
			return Math.floor(
				strength * 0.25 + dexterity * 1.0 + intelligence * 0.25,
			);
		case "Mage":
			return Math.floor(strength * 0.2 + dexterity * 0.2 + intelligence * 1.2);
		default:
			return 0;
	}
}

/**
 * Calculate speed modifier based on job and stats
 * @param {string} job - The character's job class
 * @param {Object} stats - Base stats object
 * @returns {number} Calculated speed modifier
 */
function calculateSpeedModifier(job, stats) {
	const { strength, dexterity, intelligence } = stats;

	switch (job) {
		case "Warrior":
			return Math.floor(dexterity * 0.6 + intelligence * 0.2);
		case "Thief":
			return Math.floor(dexterity * 0.8);
		case "Mage":
			return Math.floor(dexterity * 0.4 + strength * 0.1);
		default:
			return 0;
	}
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

	// Initialize battle
	initializeBattle(battleLog, characterX, characterY, xStats, yStats);

	let xCurrentHP = xStats.health;
	let yCurrentHP = yStats.health;

	while (xCurrentHP > 0 && yCurrentHP > 0) {
		// Determine turn order for this round
		const turnOrder = determineTurnOrder(
			characterX,
			characterY,
			xStats.speedModifier,
			yStats.speedModifier,
		);

		// Execute round based on turn order
		if (turnOrder.first === characterX) {
			executeRound(battleLog, turnOrder);
			// Update HP after attacks
			const xDamage = calculateDamage(xStats.attackModifier);
			yCurrentHP = Math.max(0, yCurrentHP - xDamage);
			logAttack(battleLog, characterX, characterY, xDamage, yCurrentHP);

			if (yCurrentHP <= 0) break;

			const yDamage = calculateDamage(yStats.attackModifier);
			xCurrentHP = Math.max(0, xCurrentHP - yDamage);
			logAttack(battleLog, characterY, characterX, yDamage, xCurrentHP);
		} else {
			executeRound(battleLog, turnOrder);
			// Update HP after attacks
			const yDamage = calculateDamage(yStats.attackModifier);
			xCurrentHP = Math.max(0, xCurrentHP - yDamage);
			logAttack(battleLog, characterY, characterX, yDamage, xCurrentHP);

			if (xCurrentHP <= 0) break;

			const xDamage = calculateDamage(xStats.attackModifier);
			yCurrentHP = Math.max(0, yCurrentHP - xDamage);
			logAttack(battleLog, characterX, characterY, xDamage, yCurrentHP);
		}

		// Add ellipsis if battle continues
		if (xCurrentHP > 0 && yCurrentHP > 0) {
			battleLog.push("...");
		}
	}

	// Determine and log battle result
	const battleResult = determineBattleResult(
		characterX,
		characterY,
		xCurrentHP,
		yCurrentHP,
	);
	battleLog.push(battleResult.finalLog);

	// Update character health in global storage
	updateCharacterHealth(
		battleResult.winner,
		battleResult.loser,
		battleResult.winnerHP,
	);

	return {
		battleLog,
		winner: battleResult.winner.name,
		loser: battleResult.loser.name,
	};
}

/**
 * Initialize the battle with opening message
 * @param {Array<string>} battleLog - Array to store battle messages
 * @param {Object} characterX - First character
 * @param {Object} characterY - Second character
 * @param {Object} xStats - Stats for character X
 * @param {Object} yStats - Stats for character Y
 */
function initializeBattle(battleLog, characterX, characterY, xStats, yStats) {
	battleLog.push(
		`Battle between ${characterX.name} (${characterX.job}) - ${xStats.health} HP and ${characterY.name} (${characterY.job}) - ${yStats.health} HP begins!`,
	);
}

/**
 * Execute a single round of battle
 * @param {Array<string>} battleLog - Array to store battle messages
 * @param {Object} turnOrder - Turn order information
 */
function executeRound(battleLog, turnOrder) {
	if (turnOrder.speedLog) {
		battleLog.push(turnOrder.speedLog);
	}
}

/**
 * Calculate random damage based on attack modifier
 * @param {number} attackModifier - The attack modifier value
 * @returns {number} Calculated damage
 */
function calculateDamage(attackModifier) {
	return Math.floor(Math.random() * (attackModifier + 1));
}

/**
 * Log an attack action in the battle log
 * @param {Array<string>} battleLog - Array to store battle messages
 * @param {Object} attacker - The attacking character
 * @param {Object} target - The target character
 * @param {number} damage - Damage dealt
 * @param {number} targetRemainingHP - Target's remaining HP
 */
function logAttack(battleLog, attacker, target, damage, targetRemainingHP) {
	battleLog.push(
		`${attacker.name} attacks ${target.name} for ${damage} damage, ${target.name} has ${targetRemainingHP} HP remaining.`,
	);
}

/**
 * Determine the final battle result
 * @param {Object} characterX - First character
 * @param {Object} characterY - Second character
 * @param {number} xCurrentHP - Current HP of character X
 * @param {number} yCurrentHP - Current HP of character Y
 * @returns {Object} Battle result with winner, loser, and final log
 */
function determineBattleResult(characterX, characterY, xCurrentHP, yCurrentHP) {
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

	const finalLog = `${winner.name} wins the battle! ${winner.name} still has ${winnerHP} HP remaining!`;

	return {
		winner,
		loser,
		winnerHP,
		finalLog,
	};
}

/**
 * Update character health in global storage after battle
 * @param {Object} winner - The winning character
 * @param {Object} loser - The losing character
 * @param {number} winnerHP - Winner's remaining HP
 */
function updateCharacterHealth(winner, loser, winnerHP) {
	loser.health = 0;
	winner.health = winnerHP;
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
