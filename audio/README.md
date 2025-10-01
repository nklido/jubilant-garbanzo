# Battle Music Setup

To add the classic Pokémon battle music to your game:

## Option 1: Legal Purchase
- Purchase Pokémon FireRed/LeafGreen soundtrack from legitimate sources
- Extract the battle theme MP3

## Option 2: From Your Own Game
- If you own Pokémon FireRed, you can legally extract audio from your cartridge
- Convert to MP3 format

## Option 3: Royalty-Free Alternative
- Search for royalty-free "retro battle music" or "8-bit battle theme"
- Websites like OpenGameArt.org, FreeMusicArchive, or Incompetech

## How to Add Your Music:

1. Place your MP3 file in this `audio` folder
2. Name it `battle-theme.mp3` (or update the path in the code)
3. Open `src/views/BattleView.js`
4. Find line 16 and uncomment it:
   ```javascript
   this.battleMusic.src = 'audio/battle-theme.mp3';
   ```
5. The music will automatically play during battles!

## Note:
Due to copyright, this repository cannot include the actual Pokémon battle music.
You must obtain it legally yourself.
