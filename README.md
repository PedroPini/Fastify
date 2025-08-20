# NEO RPG Battle System

A turn-based battle system for an RPG game where characters fight each other using their job-based stats and modifiers.

## Features

- **Turn-based combat** with dynamic turn order determination
- **Job-based character classes**: Warrior, Thief, and Mage
- **Stat calculations** using percentage-based modifiers
- **Randomized damage** and speed calculations
- **Detailed battle logs** following specific formatting requirements
- **Character health management** with battle outcomes

## Battle Mechanics

### Turn Order
- Each round, characters get a random speed value (0 to speed modifier)
- Total speed = random + speed modifier
- Character with higher total speed goes first
- Ties are resolved by retrying (up to 10 attempts)

### Damage Calculation
- Attack damage is random between 0 and attack modifier
- HP cannot go below 0
- Battle ends when one character's HP reaches 0

### Job Stats

#### Warrior
- **Health**: 20 HP
- **Attack**: 80% strength + 20% dexterity
- **Speed**: 60% dexterity + 20% intelligence

#### Thief
- **Health**: 15 HP
- **Attack**: 25% strength + 100% dexterity + 25% intelligence
- **Speed**: 80% dexterity

#### Mage
- **Health**: 12 HP
- **Attack**: 20% strength + 20% dexterity + 120% intelligence
- **Speed**: 40% dexterity + 10% strength

## API Endpoints

### POST /characters/battle
Battles two characters by their UUIDs.

**Request Body:**
```json
{
  "characterXId": "uuid-of-first-character",
  "characterYId": "uuid-of-second-character"
}
```

**Response:**
```json
{
  "success": true,
  "battleLog": [
    "Battle between Alice (Warrior) - 20 HP and Bob (Thief) - 15 HP begins!",
    "Bob 8 speed was faster than Alice 4 speed and will begin this round.",
    "Bob attacks Alice for 5 damage, Alice has 15 HP remaining.",
    "Alice attacks Bob for 6 damage, Bob has 9 HP remaining.",
    "...",
    "Bob wins the battle! Bob still has 3 HP remaining!"
  ],
  "winner": "Bob",
  "loser": "Alice"
}
```

## Running the Application

```bash
npm start
```

## Testing

The project includes comprehensive unit tests for the battle system.

### Running Tests

```bash
npm test
```

### Test Coverage

The tests cover:

1. **Stat Calculation Tests**
   - Correct calculation of attack and speed modifiers for each job
   - Verification of base stats (health, strength, dexterity, intelligence)

2. **Turn Order Determination Tests**
   - Proper speed comparison and turn order assignment
   - Handling of speed ties with retry logic
   - Fallback to random selection after maximum attempts

3. **Battle Flow Tests**
   - Correct battle log format generation
   - Proper battle progression and turn handling
   - Battle termination when a character dies

4. **Battle Endpoint Tests**
   - Error handling for non-existent characters
   - Successful battle execution
   - Proper response format

5. **Edge Cases and Error Handling**
   - Characters with zero health
   - Maximum attempts in turn order determination
   - Boundary conditions

### Test Structure

- `__tests__/battle.test.js` - Main battle system tests
- `__tests__/helpers.js` - Test utilities and mock data
- `jest.config.js` - Jest configuration for ES modules

### Test Examples

```javascript
// Test stat calculation
test('should calculate Warrior stats correctly', () => {
  const stats = calculateStats(warriorCharacter, warriorJobRules);
  expect(stats.attackModifier).toBe(9);
  expect(stats.speedModifier).toBe(4);
});

// Test turn order
test('should determine turn order when character X is faster', () => {
  const result = determineTurnOrder(charX, charY, 8, 4);
  expect(result.first).toBe(charX);
  expect(result.speedLog).toContain('Alice');
});

// Test battle flow
test('should create proper battle log format', () => {
  const result = runBattle(charX, charY, statsX, statsY);
  expect(result.battleLog[0]).toMatch(/Battle between.*begins!/);
  expect(result.battleLog).toContain('...');
});
```

## Project Structure

```
neo-take-home/
├── character/
│   └── battle/
│       └── index.js          # Battle endpoint and logic
├── schema/
│   ├── character.js          # Character validation schema
│   └── job.js               # Job rules and stats
├── __tests__/
│   ├── battle.test.js       # Battle system tests
│   └── helpers.js           # Test utilities
├── jest.config.js           # Jest configuration
├── package.json             # Dependencies and scripts
└── server.js               # Main server file
```

## Dependencies

- **Fastify** - Web framework for the API
- **Zod** - Schema validation
- **Jest** - Testing framework (dev dependency)

## Development

The battle system is designed to be:
- **Testable** - All logic is covered by unit tests
- **Maintainable** - Clear separation of concerns
- **Extensible** - Easy to add new jobs or modify battle mechanics
- **Reliable** - Comprehensive error handling and edge case coverage
