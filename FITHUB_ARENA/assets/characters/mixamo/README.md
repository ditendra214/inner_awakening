# Optional Mixamo exports

The male slot uses `athlete_male.glb`, converted from `Remy.fbx` with the compatible `Orc Idle` clip. The female slot uses `athlete_female.glb`, converted from `Ch02_nonPBR.fbx` with `Dwarf Idle`. Both characters and clips were exported with a matching 65-bone Mixamo rig and texture maps capped at 1024 px.

Place any additional exported binary glTF models in this directory using these names:

- `athlete_male.glb`
- `athlete_female.glb`

To replace a character, download its FBX with skin, then download an animation using the same Mixamo rig. The conversion script accepts the source FBX, output GLB, and optional animation FBX; it centers the model, limits textures to 1024 px, and retains the source animation name. Keep the project usable offline by storing only exported GLB files here.

The Mixamo account owner is responsible for following Adobe's current Mixamo license terms for any downloaded assets.
