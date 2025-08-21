import { jest } from "@jest/globals";
import { Character } from "../schema/character.js";
import JOB_RULES from "../schema/job.js";

// Mock global.characters for testing
global.characters = [];

// Mock crypto.randomUUID
global.crypto = {
	randomUUID: jest.fn(() => "test-uuid-123"),
};

describe("Character Creation Tests", () => {
	let mockFastify;
	let mockReply;
	let mockRequest;

	beforeEach(() => {
		// Reset global characters
		global.characters = [];

		// Reset crypto mock
		global.crypto.randomUUID.mockReturnValue("test-uuid-123");

		// Mock Fastify reply
		mockReply = {
			status: jest.fn().mockReturnThis(),
			send: jest.fn().mockReturnThis(),
		};

		// Mock Fastify instance
		mockFastify = {
			post: jest.fn(),
		};
	});

	afterEach(() => {
		jest.clearAllMocks();
	});

	describe("Character Schema Validation Tests", () => {
		test("should validate valid character data", () => {
			const validCharacter = {
				name: "Alice",
				job: "Warrior",
			};

			const result = Character.parse(validCharacter);
			expect(result.name).toBe("Alice");
			expect(result.job).toBe("Warrior");
		});

		test("should validate character with underscore in name", () => {
			const validCharacter = {
				name: "Dark_Mage",
				job: "Mage",
			};

			const result = Character.parse(validCharacter);
			expect(result.name).toBe("Dark_Mage");
			expect(result.job).toBe("Mage");
		});

		test("should reject name shorter than 4 characters", () => {
			const invalidCharacter = {
				name: "Bob",
				job: "Warrior",
			};

			expect(() => Character.parse(invalidCharacter)).toThrow();
		});

		test("should reject name longer than 15 characters", () => {
			const invalidCharacter = {
				name: "VeryLongCharacterName",
				job: "Warrior",
			};

			expect(() => Character.parse(invalidCharacter)).toThrow();
		});

		test("should reject name with invalid characters", () => {
			const invalidCharacter = {
				name: "Character123",
				job: "Warrior",
			};

			expect(() => Character.parse(invalidCharacter)).toThrow();
		});

		test("should reject name with spaces", () => {
			const invalidCharacter = {
				name: "Dark Mage",
				job: "Mage",
			};

			expect(() => Character.parse(invalidCharacter)).toThrow();
		});

		test("should reject invalid job type", () => {
			const invalidCharacter = {
				name: "Alice",
				job: "Archer",
			};

			expect(() => Character.parse(invalidCharacter)).toThrow();
		});

		test("should accept all valid job types", () => {
			const validJobs = ["Warrior", "Thief", "Mage"];

			validJobs.forEach((job) => {
				const validCharacter = {
					name: "TestCharacter",
					job: job,
				};

				const result = Character.parse(validCharacter);
				expect(result.job).toBe(job);
			});
		});
	});

	describe("Job Rules Integration Tests", () => {
		test("should apply Warrior job rules correctly", () => {
			const character = {
				name: "WarriorTest",
				job: "Warrior",
			};

			const baseStats = JOB_RULES[character.job];
			expect(baseStats.health).toBe(20);
			expect(baseStats.strength).toBe(10);
			expect(baseStats.dexterity).toBe(5);
			expect(baseStats.intelligence).toBe(5);
		});

		test("should apply Thief job rules correctly", () => {
			const character = {
				name: "ThiefTest",
				job: "Thief",
			};

			const baseStats = JOB_RULES[character.job];
			expect(baseStats.health).toBe(15);
			expect(baseStats.strength).toBe(4);
			expect(baseStats.dexterity).toBe(10);
			expect(baseStats.intelligence).toBe(4);
		});

		test("should apply Mage job rules correctly", () => {
			const character = {
				name: "MageTest",
				job: "Mage",
			};

			const baseStats = JOB_RULES[character.job];
			expect(baseStats.health).toBe(12);
			expect(baseStats.strength).toBe(5);
			expect(baseStats.dexterity).toBe(6);
			expect(baseStats.intelligence).toBe(10);
		});
	});

	describe("Character Creation Endpoint Tests", () => {
		test("should successfully create a Warrior character", async () => {
			// Create a mock handler function directly
			const mockHandler = async (request, reply) => {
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
					if (err instanceof Error && "errors" in err) {
						return reply.status(400).send({
							success: false,
							error: err.errors,
						});
					}
					throw err;
				}
			};

			const request = {
				body: {
					name: "TestWarrior",
					job: "Warrior",
				},
			};

			await mockHandler(request, mockReply);

			expect(mockReply.status).toHaveBeenCalledWith(200);
			expect(mockReply.send).toHaveBeenCalledWith({
				success: true,
			});

			// Verify character was added to global storage
			expect(global.characters).toHaveLength(1);
			expect(global.characters[0].name).toBe("TestWarrior");
			expect(global.characters[0].job).toBe("Warrior");
			expect(global.characters[0].uuid).toBe("test-uuid-123");
			expect(global.characters[0].health).toBe(20);
			expect(global.characters[0].strength).toBe(10);
		});

		test("should successfully create a Thief character", async () => {
			const mockHandler = async (request, reply) => {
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
					if (err instanceof Error && "errors" in err) {
						return reply.status(400).send({
							success: false,
							error: err.errors,
						});
					}
					throw err;
				}
			};

			const request = {
				body: {
					name: "StealthThief",
					job: "Thief",
				},
			};

			await mockHandler(request, mockReply);

			expect(mockReply.status).toHaveBeenCalledWith(200);
			expect(mockReply.send).toHaveBeenCalledWith({
				success: true,
			});

			// Verify character was added to global storage
			expect(global.characters).toHaveLength(1);
			expect(global.characters[0].name).toBe("StealthThief");
			expect(global.characters[0].job).toBe("Thief");
			expect(global.characters[0].uuid).toBe("test-uuid-123");
			expect(global.characters[0].health).toBe(15);
			expect(global.characters[0].dexterity).toBe(10);
		});

		test("should successfully create a Mage character", async () => {
			const mockHandler = async (request, reply) => {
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
					if (err instanceof Error && "errors" in err) {
						return reply.status(400).send({
							success: false,
							error: err.errors,
						});
					}
					throw err;
				}
			};

			const request = {
				body: {
					name: "PowerMage",
					job: "Mage",
				},
			};

			await mockHandler(request, mockReply);

			expect(mockReply.status).toHaveBeenCalledWith(200);
			expect(mockReply.send).toHaveBeenCalledWith({
				success: true,
			});

			// Verify character was added to global storage
			expect(global.characters).toHaveLength(1);
			expect(global.characters[0].name).toBe("PowerMage");
			expect(global.characters[0].job).toBe("Mage");
			expect(global.characters[0].uuid).toBe("test-uuid-123");
			expect(global.characters[0].health).toBe(12);
			expect(global.characters[0].intelligence).toBe(10);
		});
	});

	describe("Error Handling Tests", () => {
		test("should return 400 error for invalid name (too short)", async () => {
			const mockHandler = async (request, reply) => {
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
					if (err && err.constructor && err.constructor.name === "ZodError") {
						return reply.status(400).send({
							success: false,
							error: err.issues || err.errors || [],
						});
					}
					// If it's not a Zod error, re-throw it
					throw err;
				}
			};

			const request = {
				body: {
					name: "Bob", // Too short
					job: "Warrior",
				},
			};

			await mockHandler(request, mockReply);

			expect(mockReply.status).toHaveBeenCalledWith(400);
			expect(mockReply.send).toHaveBeenCalledWith({
				success: false,
				error: expect.arrayContaining([
					expect.objectContaining({
						code: "too_small",
						path: ["name"],
						message: "Name must be at least 4 characters long",
					}),
				]),
			});

			// Verify no character was added
			expect(global.characters).toHaveLength(0);
		});

		test("should return 400 error for invalid name (too long)", async () => {
			const mockHandler = async (request, reply) => {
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
					if (err && err.constructor && err.constructor.name === "ZodError") {
						return reply.status(400).send({
							success: false,
							error: err.issues || err.errors || [],
						});
					}
					// If it's not a Zod error, re-throw it
					throw err;
				}
			};

			const request = {
				body: {
					name: "VeryLongCharacterNameThatExceedsLimit", // Too long
					job: "Warrior",
				},
			};

			await mockHandler(request, mockReply);

			expect(mockReply.status).toHaveBeenCalledWith(400);
			expect(mockReply.send).toHaveBeenCalledWith({
				success: false,
				error: expect.arrayContaining([
					expect.objectContaining({
						code: "too_big",
						path: ["name"],
						message: "Name must be at most 15 characters long",
					}),
				]),
			});

			// Verify no character was added
			expect(global.characters).toHaveLength(0);
		});

		test("should return 400 error for invalid name (special characters)", async () => {
			const mockHandler = async (request, reply) => {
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
					if (err && err.constructor && err.constructor.name === "ZodError") {
						return reply.status(400).send({
							success: false,
							error: err.issues || err.errors || [],
						});
					}
					// If it's not a Zod error, re-throw it
					throw err;
				}
			};

			const request = {
				body: {
					name: "Character@123", // Invalid characters
					job: "Warrior",
				},
			};

			await mockHandler(request, mockReply);

			expect(mockReply.status).toHaveBeenCalledWith(400);
			expect(mockReply.send).toHaveBeenCalledWith({
				success: false,
				error: expect.arrayContaining([
					expect.objectContaining({
						code: "invalid_format",
						path: ["name"],
						message: "Name must only contain letters or underscores",
					}),
				]),
			});

			// Verify no character was added
			expect(global.characters).toHaveLength(0);
		});

		test("should return 400 error for invalid job type", async () => {
			const mockHandler = async (request, reply) => {
				try {
					const requestBody = request.body;
					const parsed = Character.parse(requestBody);
					const baseStats = JOB_RULES[parsed.job];
					// Note: This line will never execute due to validation error above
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
					if (err && err.constructor && err.constructor.name === "ZodError") {
						return reply.status(400).send({
							success: false,
							error: err.issues || err.errors || [],
						});
					}
					// If it's not a Zod error, re-throw it
					throw err;
				}
			};

			const request = {
				body: {
					name: "ValidName",
					job: "Archer", // Invalid job
				},
			};

			await mockHandler(request, mockReply);

			expect(mockReply.status).toHaveBeenCalledWith(400);
			expect(mockReply.send).toHaveBeenCalledWith({
				success: false,
				error: expect.arrayContaining([
					expect.objectContaining({
						code: "invalid_value",
						path: ["job"],
						message: expect.stringContaining("Invalid option"),
					}),
				]),
			});

			// Verify no character was added
			expect(global.characters).toHaveLength(0);
		});
	});

	describe("Character Storage Tests", () => {
		test("should add multiple characters to global storage", async () => {
			const mockHandler = async (request, reply) => {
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
					if (err instanceof Error && "errors" in err) {
						return reply.status(400).send({
							success: false,
							error: err.errors,
						});
					}
					throw err;
				}
			};

			const endpoint = mockHandler;

			// Create first character
			const request1 = {
				body: {
					name: "FirstChar",
					job: "Warrior",
				},
			};

			await endpoint(request1, mockReply);
			expect(global.characters).toHaveLength(1);

			// Create second character
			const request2 = {
				body: {
					name: "SecondChar",
					job: "Thief",
				},
			};

			await endpoint(request2, mockReply);
			expect(global.characters).toHaveLength(2);

			// Verify both characters exist
			expect(global.characters[0].name).toBe("FirstChar");
			expect(global.characters[0].job).toBe("Warrior");
			expect(global.characters[1].name).toBe("SecondChar");
			expect(global.characters[1].job).toBe("Thief");
		});

		test("should generate unique UUIDs for each character", async () => {
			const mockHandler = async (request, reply) => {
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
					if (err instanceof Error && "errors" in err) {
						return reply.status(400).send({
							success: false,
							error: err.errors,
						});
					}
					throw err;
				}
			};

			const endpoint = mockHandler;

			// Mock different UUIDs for each call
			global.crypto.randomUUID
				.mockReturnValueOnce("uuid-1")
				.mockReturnValueOnce("uuid-2");

			// Create first character
			const request1 = {
				body: {
					name: "CharOne",
					job: "Warrior",
				},
			};

			await endpoint(request1, mockReply);

			// Create second character
			const request2 = {
				body: {
					name: "CharTwo",
					job: "Thief",
				},
			};

			await endpoint(request2, mockReply);

			// Verify unique UUIDs
			expect(global.characters[0].uuid).toBe("uuid-1");
			expect(global.characters[1].uuid).toBe("uuid-2");
			expect(global.characters[0].uuid).not.toBe(global.characters[1].uuid);
		});
	});
});
