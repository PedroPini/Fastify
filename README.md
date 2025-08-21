# NEO RPG Battle System

A turn-based battle system for an RPG game where characters fight each other using their job-based stats and modifiers.

## Features

- **Character Creation & Management** with validation
- **Turn-based combat** with dynamic turn order determination
- **Job-based character classes**: Warrior, Thief, and Mage
- **Stat calculations** using percentage-based modifiers
- **Randomized damage** and speed calculations
- **Detailed battle logs** following specific formatting requirements
- **Character health management** with battle outcomes
- **RESTful API** for all operations

## API Endpoints

### Base URL
```
http://localhost:3000
```

### 1. Character Creation
**Endpoint:** `POST /character/create`

**Description:** Creates a new character with specified name and job type.

**Request Body:**
```json
{
  "name": "CharacterName",
  "job": "Warrior"
}
```

**Validation Rules:**
- `name`: Must be 4-15 characters long, only letters and underscores allowed
- `job`: Must be one of: "Warrior", "Thief", "Mage"

**Example Request:**
```bash
curl -X POST http://localhost:3000/character/create \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Aragorn",
    "job": "Warrior"
  }'
```

**Success Response (200):**
```json
{
  "success": true
}
```

**Error Response (400):**
```json
{
  "success": false,
  "error": [
    {
      "code": "too_small",
      "path": ["name"],
      "message": "Name must be at least 4 characters long"
    }
  ]
}
```

### 2. List All Characters
**Endpoint:** `GET /characters/list`

**Description:** Returns a list of all characters with basic information.

**Example Request:**
```bash
curl http://localhost:3000/characters/list
```

**Response (200):**
```json
{
  "characters": [
    {
      "id": "uuid-123",
      "name": "Aragorn",
      "job": "Warrior",
      "status": true
    },
    {
      "id": "uuid-456",
      "name": "Legolas",
      "job": "Thief",
      "status": true
    }
  ]
}
```

### 3. Get Character Details
**Endpoint:** `GET /character/:id`

**Description:** Returns detailed information about a specific character.

**Path Parameters:**
- `id`: Character's UUID

**Example Request:**
```bash
curl http://localhost:3000/character/uuid-123
```

**Success Response (200):**
```json
{
  "id": "uuid-123",
  "name": "Aragorn",
  "job": "Warrior",
  "health": 20,
  "strength": 10,
  "dexterity": 5,
  "intelligence": 5
}
```

**Error Response (404):**
```json
{
  "success": false,
  "error": "Character not found"
}
```

### 4. Get Job Rules
**Endpoint:** `GET /jobs/list`

**Description:** Returns information about all available job types and their base stats.

**Example Request:**
```bash
curl http://localhost:3000/jobs/list
```

**Response (200):**
```json
{
  "JOB_RULES": {
    "Warrior": {
      "health": 20,
      "strength": 10,
      "dexterity": 5,
      "intelligence": 5,
      "attackModifier": "80% of strength + 20% of dexterity",
      "speedModifier": "60% of dexterity + 20% of intelligence"
    },
    "Thief": {
      "health": 15,
      "strength": 4,
      "dexterity": 10,
      "intelligence": 4,
      "attackModifier": "25% of strength + 100% of dexterity + 25% of intelligence",
      "speedModifier": "80% of dexterity"
    },
    "Mage": {
      "health": 12,
      "strength": 5,
      "dexterity": 6,
      "intelligence": 10,
      "attackModifierText": "20% of strength + 20% of dexterity + 120% of intelligence",
      "speedModifierText": "40% of dexterity + 10% of strength"
    }
  }
}
```

### 5. Character Battle
**Endpoint:** `POST /characters/battle`

**Description:** Initiates a battle between two characters.

**Request Body:**
```json
{
  "characterXId": "uuid-123",
  "characterYId": "uuid-456"
}
```

**Example Request:**
```bash
curl -X POST http://localhost:3000/characters/battle \
  -H "Content-Type: application/json" \
  -d '{
    "characterXId": "uuid-123",
    "characterYId": "uuid-456"
  }'
```

**Success Response (200):**
```json
{
  "success": true,
  "battleLog": [
    "Battle between Aragorn (Warrior) - 20 HP and Legolas (Thief) - 15 HP begins!",
    "Aragorn 8 speed was faster than Legolas 8 speed and will begin this round.",
    "Aragorn attacks Legolas for 7 damage, Legolas has 8 HP remaining.",
    "Legolas attacks Aragorn for 8 damage, Aragorn has 12 HP remaining.",
    "...",
    "Aragorn wins the battle! Aragorn still has 8 HP remaining!"
  ],
  "winner": "Aragorn",
  "loser": "Legolas"
}
```

**Error Response (400):**
```json
{
  "success": false,
  "error": "One or both characters not found"
}
```

### 6. Root Endpoint
**Endpoint:** `GET /`

**Description:** Returns basic information about the server and all characters.

**Example Request:**
```bash
curl http://localhost:3000/
```

**Response (200):**
```json
{
  "characters": [
    {
      "uuid": "uuid-123",
      "name": "Aragorn",
      "job": "Warrior",
      "health": 8,
      "strength": 10,
      "dexterity": 5,
      "intelligence": 5
    }
  ]
}
```

## Complete Usage Example

Here's a complete workflow to create characters and have them battle:

### Step 1: Create Characters
```bash
# Create a Warrior
curl -X POST http://localhost:3000/character/create \
  -H "Content-Type: application/json" \
  -d '{"name": "Aragorn", "job": "Warrior"}'

# Create a Thief
curl -X POST http://localhost:3000/character/create \
  -H "Content-Type: application/json" \
  -d '{"name": "Legolas", "job": "Thief"}'

# Create a Mage
curl -X POST http://localhost:3000/character/create \
  -H "Content-Type: application/json" \
  -d '{"name": "Gandalf", "job": "Mage"}'
```

### Step 2: List Characters
```bash
curl http://localhost:3000/characters/list
```

### Step 3: Get Character Details
```bash
# Get the first character's details (use the UUID from the list)
curl http://localhost:3000/character/uuid-123
```

### Step 4: Battle Characters
```bash
curl -X POST http://localhost:3000/characters/battle \
  -H "Content-Type: application/json" \
  -d '{
    "characterXId": "uuid-123",
    "characterYId": "uuid-456"
  }'
```

### Step 5: Check Job Rules
```bash
curl http://localhost:3000/jobs/list
```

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

## Running the Application

```bash
npm start
```

## Testing

The project includes comprehensive unit tests for the battle system and character creation.

### Running Tests

```bash
npm test
```

### Test Coverage

The tests cover:

1. **Character Creation Tests**
   - Valid character data validation
   - Error handling for invalid names (too short, too long, special characters)
   - Error handling for invalid job types
   - Character storage and UUID generation

2. **Stat Calculation Tests**
   - Correct calculation of attack and speed modifiers for each job
   - Verification of base stats (health, strength, dexterity, intelligence)

3. **Turn Order Determination Tests**
   - Proper speed comparison and turn order assignment
   - Handling of speed ties with retry logic
   - Fallback to random selection after maximum attempts

4. **Battle Flow Tests**
   - Correct battle log format generation
   - Proper battle progression and turn handling
   - Battle termination when a character dies

5. **Battle Endpoint Tests**
   - Error handling for non-existent characters
   - Successful battle execution
   - Proper response format

6. **Edge Cases and Error Handling**
   - Characters with zero health
   - Maximum attempts in turn order determination
   - Boundary conditions

### Test Structure

- `__tests__/battle.test.js` - Battle system tests
- `__tests__/character-creation.test.js` - Character creation and validation tests
- `jest.config.js` - Jest configuration for ES modules

### Test Examples

```javascript
// Test character creation
test('should successfully create a Warrior character', async () => {
  const result = await mockHandler(request, mockReply);
  expect(mockReply.status).toHaveBeenCalledWith(200);
  expect(global.characters).toHaveLength(1);
});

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
│   ├── battle/
│   │   └── index.js          # Battle endpoint and logic
│   ├── create/
│   │   └── index.js          # Character creation endpoint
│   └── list/
│       ├── main/
│       │   └── index.js      # List all characters
│       ├── details/
│       │   └── index.js      # Get character details
│       └── jobRules/
│           └── index.js      # Get job rules
├── schema/
│   ├── character.js          # Character validation schema
│   └── job.js               # Job rules and stats
├── __tests__/
│   ├── battle.test.js       # Battle system tests
│   └── character-creation.test.js # Character creation tests
├── jest.config.js           # Jest configuration
├── package.json             # Dependencies and scripts
└── server.js               # Main server file
```

## Dependencies

- **Fastify** - Web framework for the API
- **Zod** - Schema validation
- **Jest** - Testing framework (dev dependency)

## Development

The system is designed to be:
- **Testable** - All logic is covered by unit tests
- **Maintainable** - Clear separation of concerns
- **Extensible** - Easy to add new jobs or modify battle mechanics
- **Reliable** - Comprehensive error handling and edge case coverage
- **RESTful** - Clean API design following REST principles

## Notes

- Characters are stored in memory and will be reset when the server restarts
- Battle outcomes are determined by character stats, job modifiers, and random factors
- Characters that lose battles have their health set to 0
- All endpoints return JSON responses
- The server runs on port 3000 by default
- Character names must be 4-15 characters long and contain only letters and underscores
- Valid job types are: Warrior, Thief, and Mage
