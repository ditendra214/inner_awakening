# FITHUB ARENA — Neon Lobby Prototype

A lightweight 3D fitness lobby built for Godot 4.8 Standard with the Compatibility renderer. Its neon gym, equipment, holograms, rotating platform, camera controls, and HUD use procedural geometry and built-in materials. The project has no paid plugins or runtime service dependencies.

## Open the project

Project folder: `C:\Users\DURGA ANU SWARUPA\Desktop\INNER AWAKENING\FITHUB_ARENA`.

1. Open **Godot 4.8**.
2. In **Project Manager**, click **Import**. Do not select the unrelated `prject-1` project if it appears in the list.
3. Browse to the project folder above and select `project.godot`, then click **Open**.
4. Click **Import & Edit** and wait for the project scan to finish.
5. In the editor, press **F6** to run the open `main.tscn` lobby. Press **F5** to run the project's main scene.
6. To rerun after code changes, click the square **Stop** button in the top bar, then press **F6** again.

## Lobby controls

- The lobby HUD follows the reference composition: player and level card, resource chips, top utility tabs, left arena menu, online friends and leaderboard, center athlete stage, step progress, and a highlighted **START WORKOUT** action. The main action has a subtle idle pulse; buttons and overlays use short hover/press and open/close motion.
- **START WORKOUT** opens today's two-part body split from the Daily Missions panel. The weekly rotation covers Legs, Hands/Wrists, Arms/Shoulders, and Core. Starting a task opens a matching camera training bay in Godot and launches the existing browser pose tracker directly on that body-area challenge.
- Drag with the left mouse button to orbit the camera.
- Use the mouse wheel or the **ZOOM** buttons to change distance. The default framing keeps the athlete prominent while leaving room for the arena, and the athlete showcase moves closer for a clearer preview.
- Press **R** or **RESET CAMERA** to restore the default view.
- On touch screens, drag to orbit.
- Choose **ATHLETE** in the top bar to open the character showcase. Preview Remy or Ch02, choose Default, Neon Athlete, or Arena Champion, rotate with the arrows or by dragging, zoom, and confirm or cancel.
- Choose **EVENTS** in the left menu to browse three sample challenges, rewards, and progress. Use Previous/Next to cycle, Track Event to pin the current challenge for this session, or Close/**Escape** to return to the lobby.
- Choose **MISSIONS** in the left menu to see today's two body-area tasks or switch to sample Weekly goals. Daily cards list the movement circuit and session target. Starting one opens its matching pose challenge in the browser tracker.
- Choose **INVENTORY** in the left menu to filter six sample items by All, Equipment, or Boosts, inspect rarity and descriptions, and equip or unequip items for the current session. The locker is a UI demo; items do not affect the character or represent purchases. **UI MOTION: REDUCED** turns off UI button and panel movement for the current run.
- Choose **LUCKY SPINS** for up to three free demonstration spins. Sample rewards are selected locally using the displayed odds. XP and coins are session totals; item drops increment copies on the matching Inventory entry. No purchase, ad, server, or permanent reward is involved.
- Choose **SEASON PASS** to view five session-only levels at 0, 100, 250, 450, and 700 XP. XP from Lucky Spins updates the bar; the clearly labeled demo XP button helps preview thresholds. Claim each unlocked free reward once. Item and coin rewards update their existing session counts.
- Choose **RANK** in the bottom navigation to see your XP-based Rookie, Bronze, Silver, Gold, and Champion divisions and a sample leaderboard. The other entries are local demo scores; ranking data resets when the game restarts.
- The quick athlete buttons on the friends panel immediately switch and save your choice. Confirmed selections are remembered across restarts in `user://fithub_arena.cfg`.

The scene includes treadmills, squat racks, benches, dumbbell stands, twin animated hologram scanlines, overhead arena rings and pillars, a layered rotating platform with pulsing emissive rings, and a compact lobby HUD. Lighting is limited to one directional light and two OmniLights for integrated-GPU friendliness. The startup resolution is 1280×720.

Appearance previews use duplicated surface materials, preserving the imported GLBs and their textures. Remy’s top, bottoms, and shoes receive the palette change; Ch02’s source combines more of the body into one material, so its preset tint is deliberately softer. Confirmed appearance choices are stored separately for Remy and Ch02 in `user://fithub_arena.cfg`.

The Events and Missions overlays use local sample data only; they animate in and out without replacing the 3D lobby. Tracking stays in memory for the current session and does not contact a server or persist a challenge.

### Live pose tracker handoff

The Godot 4.8 Windows build opens the camera tracking screen in the browser because Godot's built-in `CameraServer` currently has no Windows camera feeds. Keep the React app running from the repository root (`npm install`, then `npm run dev`); it serves at `http://127.0.0.1:5173`. From the Godot lobby, choose **START WORKOUT** → choose either Daily task → **START TASK**. The browser opens directly to that task. Press **ENABLE CAMERA** in the browser and allow camera access when prompted. The browser analyzes video locally and requests video only; use **END SESSION** before closing the tracker to stop the camera. The game displays the corresponding guide and movement list while the browser handles camera permission and live pose matching.

The Inventory overlay also uses local sample data. Equipping is session-only and does not modify character meshes. See [UI motion research](docs/ui_motion_research.md) for the interaction and accessibility references behind the short feedback animations and reduced-motion control.

Lucky Spins uses local weighted reward data and a drawn wheel. The remaining spin count, XP, coins, and item-copy counts reset when the game restarts.

The Season Pass screen is an offline progression demo; XP, claims, coins, and item counts reset when the game restarts.

Rank divisions use the same in-session XP as the free progression pass. The leaderboard is sample data only; no account, network service, or paid feature is required.

Both imported athletes are normalized to a 2.26-unit lobby height based on their measured GLB mesh bounds (Remy 3.784, Ch02 1.769 source units). The lobby's avatar lift and turn remain deliberately subtle so the matched Mixamo idle clips stay readable.

## Optional Mixamo character models

The male selector uses `assets/characters/mixamo/athlete_male.glb` (Remy with the downloaded Orc Idle clip). The female selector uses `assets/characters/mixamo/athlete_female.glb` (Ch02 with Dwarf Idle). Both idle animations were matched on the same 65-bone Mixamo rig. Embedded source textures are capped at 1024 px; Godot imports are configured without shadow meshes. Procedural male and female models remain available if either GLB is removed.

When a model file exists, the lobby loads it and plays the named idle clip when available, otherwise the longest imported clip. If a model is missing, the procedural fallback remains available. For future imports, use `tools/prepare_mixamo_glb.py` with a skinned Mixamo FBX, output path, and an optional animation FBX. The script checks for at least 60 matching bones, centers the model, and caps embedded images at 1024 px.

## Free asset sources

- [Mixamo](https://www.mixamo.com/) provides characters and animations at no cost with an Adobe ID; Adobe's [Mixamo FAQ](https://helpx.adobe.com/creative-cloud/faq/mixamo-faq.html) states they can be used in video games.
- [Poly Haven](https://polyhaven.com/) offers CC0 models, textures, and HDRIs for optional future environment polish. Use low-resolution textures and selective props for mobile performance.
- Blender, Godot, and this project's procedural gym geometry avoid paid plugins and runtime services.
