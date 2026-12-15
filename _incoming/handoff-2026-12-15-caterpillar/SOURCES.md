# Caterpillar handoff, 2026-12-15: where these files came from

The handoff for The Caterpillar Builds Its Own Unbecoming (Mythmaking No. 3)
was written into a local checkout and never pushed, so the cloud session that
built the piece could not read `HANDOFF.md`. The three inputs it names were
fetched from their source artifacts at the exact versions the handoff records
(per the PolyNeural log for the piece), and are filed here byte for byte as
those exports:

| File | Source | Version |
| --- | --- | --- |
| `build-spec.md` | Build spec doc, claude.ai/artifact/6L3DJeYXCGv4gbfTAHuJ5v, markdown export | rev 21 |
| `copy-acts-3-4.md` | Acts III and IV copy doc, claude.ai/artifact/6ASPqjWMSkshaV1hfiGscz, markdown export | rev 732 |
| `acts-1-2-reference.html` | Acts I and II review page, claude.ai/artifact/YCMrpZ3xexKQFfVazrMVRM, `index.html` | 1797376806-59c4, sha256 dd986ad85b1ec384bf48268abd0dd8bf439457d45ee1fb47730b70a7a988d04a |

`HANDOFF.md` itself is not here. What the build took from it comes from the
PolyNeural log: branch `scrolly/caterpillar-unbecoming`, a PR with a preview
against `main`, no merge until Mike approves, Claude Code on Opus; The So-Called
Count, Cannot Be Uninstalled and The Myrtle and the Vine move to Living Legends
in the same branch, with the series name kept in one config value; Those Who
Heard the Sky stays where it is and is named in the PR for Mike to place.
