# JEWEL — Unreal Engine foundation
This is uncompiled C++ source, not a playable packaged game. Requires UE 5.5, C++ toolchain, and licensed assets. Open Jewel.uproject, generate project files and compile. Create a level and a Blueprint subclass of JewelCharacter; assign a rigged character mesh and animation blueprint, configure Enhanced Input actions to call Move, Look and Interact, and set the pawn in a GameMode. Create NPC and artifact actor Blueprints implementing JewelInteractable. Use JewelEvidence subsystem for discoveries and relationship state. No maps, MetaHumans, audio, multiplayer, or asset licenses are included.

## Vertical slice acceptance
- One historically informed workshop and market; third-person camera and touch/gamepad input.
- Three rigged NPCs with idle/work/walk animations, proximity prompts and voiced contextual dialogue.
- Inspectable pectoral with orbit/zoom and annotated historical evidence.
- Complete a commission using trade, craft and royal-name evidence, not quiz answers.
- Historical source: https://www.metmuseum.org/art/collection/search/544232
- Imagined dialogue clearly distinguished from documented facts.
- Package and test desktop before considering mobile or cloud streaming.