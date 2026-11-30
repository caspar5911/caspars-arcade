# Hawker Rush for computers

The game in its own window (Electron), for Windows (and the Steam Deck through Proton).

- `npm install` then `npm start`: run it here.
- `npm run pack:win`: build `dist/Hawker Rush-win32-x64/Hawker Rush.exe` (copy the whole folder).

It opens the published game, so it is always the newest version; the game keeps itself for offline play. It tells
the game it runs on a computer (`HR_PLATFORM = 'desktop'`), for the anonymous stats. A Steam build will bundle the game
files instead and add Steam's achievements and cloud saves.
