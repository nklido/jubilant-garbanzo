# Pokémon FireRed Clone - Unit Tests

## Running the Tests

### Option 1: Open in Browser
1. Open `tests/test.html` in your web browser
2. Tests will run automatically
3. View results with color-coded pass/fail indicators

### Option 2: Using a Local Server
```bash
# From the project root
python3 -m http.server 8000
# Then navigate to: http://localhost:8000/tests/test.html
```

## Test Suites

### 1. Pokemon Model Tests
- ✅ Create wild Pokemon with correct stats
- ✅ Pokemon takes damage correctly
- ✅ Pokemon faints when HP reaches 0
- ✅ Pokemon gains EXP and levels up
- ✅ Pokemon evolution check works

### 2. Trainer Pokemon Tests
- ✅ Create trainer Pokemon with correct level
- ✅ Trainer Pokemon has valid stats (not NaN) 🔧 **Fixes the NaN bug**
- ✅ Higher level trainer Pokemon has higher stats

### 3. Battle System Tests
- ✅ Create wild battle
- ✅ Create trainer battle
- ✅ Damage calculation works
- ✅ Player can attack in battle
- ✅ Trainer has multiple Pokemon

### 4. Type Effectiveness Tests
- ✅ Fire is super effective against Grass
- ✅ Water is super effective against Fire
- ✅ Normal is not effective against Ghost
- ✅ Neutral matchup returns 1

### 5. Evolution System Tests
- ✅ Check if Pokemon can evolve
- ✅ Get evolution ID
- ✅ Pokemon without evolution returns null

### 6. Item System Tests
- ✅ Potion heals Pokemon
- ✅ Items data is valid

### 7. Map and Trainer Data Tests
- ✅ Map data is valid
- ✅ Trainers data is valid
- ✅ All trainer Pokemon IDs are valid

## Test Results

All tests should pass. If any fail:
1. Check the error message in red
2. The test name indicates what functionality is broken
3. Fix the corresponding code in `/src/`

## Debugging Tips

If trainer Pokemon show **NaN/NaN** for HP:
- Run "Trainer Pokemon has valid stats" test
- This will show exactly which stat calculation is failing
- Check `createTrainerPokemon()` function in `trainersData.js`

If damage calculations are wrong:
- Run "Damage calculation works" test
- Check `Battle.calculateDamage()` method
- Verify type effectiveness chart

## Coverage

The tests cover:
- ✅ Pokemon creation and stats
- ✅ Battle mechanics
- ✅ Trainer battles
- ✅ Type effectiveness
- ✅ Evolution system
- ✅ Item effects
- ✅ Data validation
