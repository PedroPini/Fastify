export default {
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
};
