// Test utility functions and mock data for battle system tests

export const createMockCharacter = (name, job, uuid = null) => ({
	uuid: uuid || `char-${Math.random().toString(36).substr(2, 9)}`,
	name,
	job,
});

export const createMockJobRules = () => ({
	Warrior: {
		health: 20,
		strength: 10,
		dexterity: 5,
		intelligence: 5,
		attackModifier: "80% of strength + 20% of dexterity",
		speedModifier: "60% of dexterity + 20% of intelligence",
	},
	Thief: {
		health: 15,
		strength: 4,
		dexterity: 10,
		intelligence: 4,
		attackModifier: "25% of strength + 100% of dexterity + 25% of intelligence",
		speedModifier: "80% of dexterity",
	},
	Mage: {
		health: 12,
		strength: 5,
		dexterity: 6,
		intelligence: 10,
		attackModifierText:
			"20% of strength + 20% of dexterity + 120% of intelligence",
		speedModifierText: "40% of dexterity + 10% of strength",
	},
});

export const createMockFastify = () => ({
	post: jest.fn(),
});

export const createMockReply = () => ({
	status: jest.fn().mockReturnThis(),
	send: jest.fn().mockReturnThis(),
});

export const createMockRequest = (body = {}) => ({
	body,
});

// Mock Math.random for consistent testing
export const mockMathRandom = (value = 0.5) => {
	return jest.spyOn(Math, "random").mockReturnValue(value);
};

export const mockMathRandomSequence = (values) => {
	let callCount = 0;
	return jest.spyOn(Math, "random").mockImplementation(() => {
		const value = values[callCount % values.length];
		callCount++;
		return value;
	});
};

// Helper to reset global state
export const resetGlobalState = () => {
	global.characters = [];
};

// Helper to create test characters in global state
export const setupTestCharacters = (characters) => {
	global.characters = characters;
};

// Expected stat calculations for testing
export const EXPECTED_STATS = {
	Warrior: {
		health: 20,
		strength: 10,
		dexterity: 5,
		intelligence: 5,
		attackModifier: 9, // Math.floor(10 * 0.8 + 5 * 0.2) = 8 + 1 = 9
		speedModifier: 4, // Math.floor(5 * 0.6 + 5 * 0.2) = 3 + 1 = 4
	},
	Thief: {
		health: 15,
		strength: 4,
		dexterity: 10,
		intelligence: 4,
		attackModifier: 12, // Math.floor(4 * 0.25 + 10 * 1.0 + 4 * 0.25) = 1 + 10 + 1 = 12
		speedModifier: 8, // Math.floor(10 * 0.8) = 8
	},
	Mage: {
		health: 12,
		strength: 5,
		dexterity: 6,
		intelligence: 10,
		attackModifier: 14, // Math.floor(5 * 0.2 + 6 * 0.2 + 10 * 1.2) = 1 + 1 + 12 = 14
		speedModifier: 2, // Math.floor(6 * 0.4 + 5 * 0.1) = 2 + 0 = 2
	},
};
