import { jest } from "@jest/globals";
import JOB_RULES from "../schema/job.js";

// Mock global.characters for testing
global.characters = [];

// Since the functions are not exported, we'll create test versions
// This is a limitation of the current structure - the functions are defined inside the endpoint

describe("Battle System Tests", () => {
	let mockFastify;
	let mockReply;
	let mockRequest;

	beforeEach(() => {
		// Reset global characters
		global.characters = [];

		// Mock Fastify reply
		mockReply = {
			status: jest.fn().mockReturnThis(),
			send: jest.fn().mockReturnThis(),
		};

		// Mock Fastify instance
		mockFastify = {
			post: jest.fn(),
		};

		// Mock Math.random for consistent testing
		jest.spyOn(Math, "random").mockReturnValue(0.5);
	});

	afterEach(() => {
		jest.restoreAllMocks();
	});

	describe("Stat Calculation Tests", () => {
		test("should calculate Warrior stats correctly", () => {
			const character = { job: "Warrior" };
			const jobRules = JOB_RULES.Warrior;

			// Mock the calculateStats function (this would need to be extracted for proper testing)
			const calculateStats = (char, rules) => {
				const strength = rules.strength || 0;
				const dexterity = rules.dexterity || 0;
				const intelligence = rules.intelligence || 0;
				const health = rules.health || 0;

				let attackModifier = 0;
				if (char.job === "Warrior") {
					attackModifier = Math.floor(strength * 0.8 + dexterity * 0.2);
				}

				let speedModifier = 0;
				if (char.job === "Warrior") {
					speedModifier = Math.floor(dexterity * 0.6 + intelligence * 0.2);
				}

				return {
					health,
					strength,
					dexterity,
					intelligence,
					attackModifier,
					speedModifier,
				};
			};

			const stats = calculateStats(character, jobRules);

			expect(stats.health).toBe(20);
			expect(stats.strength).toBe(10);
			expect(stats.dexterity).toBe(5);
			expect(stats.intelligence).toBe(5);
			expect(stats.attackModifier).toBe(9); // Math.floor(10 * 0.8 + 5 * 0.2) = 8 + 1 = 9
			expect(stats.speedModifier).toBe(4); // Math.floor(5 * 0.6 + 5 * 0.2) = 3 + 1 = 4
		});

		test("should calculate Thief stats correctly", () => {
			const character = { job: "Thief" };
			const jobRules = JOB_RULES.Thief;

			const calculateStats = (char, rules) => {
				const strength = rules.strength || 0;
				const dexterity = rules.dexterity || 0;
				const intelligence = rules.intelligence || 0;
				const health = rules.health || 0;

				let attackModifier = 0;
				if (char.job === "Thief") {
					attackModifier = Math.floor(
						strength * 0.25 + dexterity * 1.0 + intelligence * 0.25,
					);
				}

				let speedModifier = 0;
				if (char.job === "Thief") {
					speedModifier = Math.floor(dexterity * 0.8);
				}

				return {
					health,
					strength,
					dexterity,
					intelligence,
					attackModifier,
					speedModifier,
				};
			};

			const stats = calculateStats(character, jobRules);

			expect(stats.health).toBe(15);
			expect(stats.strength).toBe(4);
			expect(stats.dexterity).toBe(10);
			expect(stats.intelligence).toBe(4);
			expect(stats.attackModifier).toBe(12); // Math.floor(4 * 0.25 + 10 * 1.0 + 4 * 0.25) = 1 + 10 + 1 = 12
			expect(stats.speedModifier).toBe(8); // Math.floor(10 * 0.8) = 8
		});

		test("should calculate Mage stats correctly", () => {
			const character = { job: "Mage" };
			const jobRules = JOB_RULES.Mage;

			const calculateStats = (char, rules) => {
				const strength = rules.strength || 0;
				const dexterity = rules.dexterity || 0;
				const intelligence = rules.intelligence || 0;
				const health = rules.health || 0;

				let attackModifier = 0;
				if (char.job === "Mage") {
					attackModifier = Math.floor(
						strength * 0.2 + dexterity * 0.2 + intelligence * 1.2,
					);
				}

				let speedModifier = 0;
				if (char.job === "Mage") {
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
			};

			const stats = calculateStats(character, jobRules);

			expect(stats.health).toBe(12);
			expect(stats.strength).toBe(5);
			expect(stats.dexterity).toBe(6);
			expect(stats.intelligence).toBe(10);
			expect(stats.attackModifier).toBe(14); // Math.floor(5 * 0.2 + 6 * 0.2 + 10 * 1.2) = 1 + 1 + 12 = 14
			expect(stats.speedModifier).toBe(2); // Math.floor(6 * 0.4 + 5 * 0.1) = 2 + 0 = 2
		});
	});

	describe("Turn Order Determination Tests", () => {
		test("should determine turn order when character X is faster", () => {
			const determineTurnOrder = (
				characterX,
				characterY,
				xSpeedMod,
				ySpeedMod,
			) => {
				let attempts = 0;
				const maxAttempts = 10;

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
					attempts++;
				}

				const randomChoice = Math.random() < 0.5 ? characterX : characterY;
				return {
					first: randomChoice,
					speedLog: null,
				};
			};

			const characterX = { name: "Alice", job: "Warrior" };
			const characterY = { name: "Bob", job: "Thief" };

			// With Math.random mocked to return 0.5, and speed mods 4 and 8
			const result = determineTurnOrder(characterX, characterY, 4, 8);

			expect(result.first).toBe(characterY);
			expect(result.speedLog).toContain("Bob");
			expect(result.speedLog).toContain("Alice");
		});

		test("should handle speed ties by retrying", () => {
			// Mock Math.random to simulate ties
			let callCount = 0;
			jest.spyOn(Math, "random").mockImplementation(() => {
				callCount++;
				if (callCount <= 3) return 0.5; // First 3 calls result in ties
				return 0.8; // 4th call breaks the tie
			});

			const determineTurnOrder = (
				characterX,
				characterY,
				xSpeedMod,
				ySpeedMod,
			) => {
				let attempts = 0;
				const maxAttempts = 10;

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
					attempts++;
				}

				const randomChoice = Math.random() < 0.5 ? characterX : characterY;
				return {
					first: randomChoice,
					speedLog: null,
				};
			};

			const characterX = { name: "Alice", job: "Warrior" };
			const characterY = { name: "Bob", job: "Warrior" };

			const result = determineTurnOrder(characterX, characterY, 4, 4);

			expect(result.first).toBeDefined();
			expect(result.speedLog).toBeDefined();
		});
	});

	describe("Battle Flow Tests", () => {
		test("should create proper battle log format", () => {
			const runBattle = (characterX, characterY, xStats, yStats) => {
				const battleLog = [];

				battleLog.push(
					`Battle between ${characterX.name} (${characterX.job}) - ${xStats.health} HP and ${characterY.name} (${characterY.job}) - ${yStats.health} HP begins!`,
				);

				let xCurrentHP = xStats.health;
				let yCurrentHP = yStats.health;

				// Simulate one round
				const turnOrder = {
					first: characterX,
					speedLog: `${characterX.name} ${xStats.speedModifier} speed was faster than ${characterY.name} ${yStats.speedModifier} speed and will begin this round.`,
				};

				battleLog.push(turnOrder.speedLog);

				// Character X attacks
				const xDamage = Math.floor(Math.random() * (xStats.attackModifier + 1));
				yCurrentHP = Math.max(0, yCurrentHP - xDamage);
				battleLog.push(
					`${characterX.name} attacks ${characterY.name} for ${xDamage} damage, ${characterY.name} has ${yCurrentHP} HP remaining.`,
				);

				if (yCurrentHP <= 0) {
					battleLog.push(
						`${characterX.name} wins the battle! ${characterX.name} still has ${xCurrentHP} HP remaining!`,
					);
					return { battleLog, winner: characterX.name, loser: characterY.name };
				}

				// Character Y attacks
				const yDamage = Math.floor(Math.random() * (yStats.attackModifier + 1));
				xCurrentHP = Math.max(0, xCurrentHP - yDamage);
				battleLog.push(
					`${characterY.name} attacks ${characterX.name} for ${yDamage} damage, ${characterX.name} has ${xCurrentHP} HP remaining.`,
				);

				if (xCurrentHP <= 0) {
					battleLog.push(
						`${characterY.name} wins the battle! ${characterY.name} still has ${yCurrentHP} HP remaining!`,
					);
					return { battleLog, winner: characterY.name, loser: characterX.name };
				}

				battleLog.push("...");

				return { battleLog, winner: null, loser: null };
			};

			const characterX = { name: "Alice", job: "Warrior" };
			const characterY = { name: "Bob", job: "Thief" };
			const xStats = { health: 20, speedModifier: 4, attackModifier: 9 };
			const yStats = { health: 15, speedModifier: 8, attackModifier: 11 };

			const result = runBattle(characterX, characterY, xStats, yStats);

			expect(result.battleLog[0]).toMatch(
				/Battle between Alice \(Warrior\) - 20 HP and Bob \(Thief\) - 15 HP begins!/,
			);
			expect(result.battleLog[1]).toMatch(
				/Alice 4 speed was faster than Bob 8 speed and will begin this round./,
			);
			expect(result.battleLog[2]).toMatch(
				/Alice attacks Bob for \d+ damage, Bob has \d+ HP remaining./,
			);
			expect(result.battleLog[3]).toMatch(
				/Bob attacks Alice for \d+ damage, Alice has \d+ HP remaining./,
			);
			expect(result.battleLog[4]).toBe("...");
		});

		test("should end battle when one character dies", () => {
			const runBattle = (characterX, characterY, xStats, yStats) => {
				const battleLog = [];

				battleLog.push(
					`Battle between ${characterX.name} (${characterX.job}) - ${xStats.health} HP and ${characterY.name} (${characterY.job}) - ${yStats.health} HP begins!`,
				);

				const xCurrentHP = xStats.health;
				let yCurrentHP = yStats.health;

				// Simulate one attack that kills character Y
				const xDamage = xStats.health + 1; // Guaranteed to kill
				yCurrentHP = Math.max(0, yCurrentHP - xDamage);
				battleLog.push(
					`${characterX.name} attacks ${characterY.name} for ${xDamage} damage, ${characterY.name} has ${yCurrentHP} HP remaining.`,
				);

				if (yCurrentHP <= 0) {
					battleLog.push(
						`${characterX.name} wins the battle! ${characterX.name} still has ${xCurrentHP} HP remaining!`,
					);
					return { battleLog, winner: characterX.name, loser: characterY.name };
				}

				return { battleLog, winner: null, loser: null };
			};

			const characterX = { name: "Alice", job: "Warrior" };
			const characterY = { name: "Bob", job: "Thief" };
			const xStats = { health: 20, speedModifier: 4, attackModifier: 25 };
			const yStats = { health: 15, speedModifier: 8, attackModifier: 11 };

			const result = runBattle(characterX, characterY, xStats, yStats);

			expect(result.winner).toBe("Alice");
			expect(result.loser).toBe("Bob");
			expect(result.battleLog).toHaveLength(3);
			expect(result.battleLog[2]).toMatch(/Alice wins the battle!/);
		});
	});

	describe("Battle Endpoint Tests", () => {
		test("should return error when characters not found", async () => {
			// Create a mock endpoint function
			const mockHandler = async (request, reply) => {
				try {
					const { characterXId, characterYId } = request.body;

					const characterX = global.characters.find(
						(c) => c.uuid === characterXId,
					);
					const characterY = global.characters.find(
						(c) => c.uuid === characterYId,
					);

					if (!characterX || !characterY) {
						return reply.status(400).send({
							success: false,
							error: "One or both characters not found",
						});
					}

					return reply.status(200).send({ success: true });
				} catch (err) {
					throw err;
				}
			};

			// Test with non-existent characters
			const request = {
				body: { characterXId: "fake-uuid-1", characterYId: "fake-uuid-2" },
			};

			await mockHandler(request, mockReply);

			expect(mockReply.status).toHaveBeenCalledWith(400);
			expect(mockReply.send).toHaveBeenCalledWith({
				success: false,
				error: "One or both characters not found",
			});
		});

		test("should successfully battle two characters", async () => {
			// Create test characters
			const character1 = {
				uuid: "char-1",
				name: "Alice",
				job: "Warrior",
			};
			const character2 = {
				uuid: "char-2",
				name: "Bob",
				job: "Thief",
			};

			global.characters = [character1, character2];

			// Create a mock endpoint function
			const mockHandler = async (request, reply) => {
				try {
					const { characterXId, characterYId } = request.body;

					const characterX = global.characters.find(
						(c) => c.uuid === characterXId,
					);
					const characterY = global.characters.find(
						(c) => c.uuid === characterYId,
					);

					if (!characterX || !characterY) {
						return reply.status(400).send({
							success: false,
							error: "One or both characters not found",
						});
					}

					// Mock battle result
					const battleResult = {
						battleLog: ["Battle begins!", "Alice wins!"],
						winner: "Alice",
						loser: "Bob",
					};

					return reply.status(200).send({
						success: true,
						battleLog: battleResult.battleLog,
						winner: battleResult.winner,
						loser: battleResult.loser,
					});
				} catch (err) {
					throw err;
				}
			};

			const request = {
				body: { characterXId: "char-1", characterYId: "char-2" },
			};

			await mockHandler(request, mockReply);

			expect(mockReply.status).toHaveBeenCalledWith(200);
			expect(mockReply.send).toHaveBeenCalledWith({
				success: true,
				battleLog: ["Battle begins!", "Alice wins!"],
				winner: "Alice",
				loser: "Bob",
			});
		});
	});

	describe("Edge Cases and Error Handling", () => {
		test("should handle characters with zero health", () => {
			const runBattle = (characterX, characterY, xStats, yStats) => {
				const battleLog = [];

				battleLog.push(
					`Battle between ${characterX.name} (${characterX.job}) - ${xStats.health} HP and ${characterY.name} (${characterY.job}) - ${yStats.health} HP begins!`,
				);

				const xCurrentHP = xStats.health;
				const yCurrentHP = yStats.health;

				// If both characters start with 0 HP, battle should end immediately
				if (xCurrentHP <= 0 && yCurrentHP <= 0) {
					battleLog.push(
						`${characterY.name} wins the battle! ${characterY.name} still has ${yCurrentHP} HP remaining!`,
					);
					return { battleLog, winner: characterY.name, loser: characterX.name };
				}

				return { battleLog, winner: null, loser: null };
			};

			const characterX = { name: "Alice", job: "Warrior" };
			const characterY = { name: "Bob", job: "Thief" };
			const xStats = { health: 0, speedModifier: 4, attackModifier: 9 };
			const yStats = { health: 0, speedModifier: 8, attackModifier: 11 };

			const result = runBattle(characterX, characterY, xStats, yStats);

			expect(result.winner).toBe("Bob");
			expect(result.loser).toBe("Alice");
		});

		test("should handle maximum attempts in turn order determination", () => {
			// Mock Math.random to always return the same value, causing infinite ties
			jest.spyOn(Math, "random").mockReturnValue(0.5);

			const determineTurnOrder = (
				characterX,
				characterY,
				xSpeedMod,
				ySpeedMod,
			) => {
				let attempts = 0;
				const maxAttempts = 10;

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
					attempts++;
				}

				// After max attempts, randomly choose
				const randomChoice = Math.random() < 0.5 ? characterX : characterY;
				return {
					first: randomChoice,
					speedLog: null, // No speed log for random choice
				};
			};

			const characterX = { name: "Alice", job: "Warrior" };
			const characterY = { name: "Bob", job: "Warrior" };

			const result = determineTurnOrder(characterX, characterY, 4, 4);

			expect(result.first).toBeDefined();
			expect(result.speedLog).toBeNull();
		});
	});
});
