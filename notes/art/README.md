> **Not needed any more (2026-12-27).** He chose to have Cerberus and the wings drawn in code like the bat, on the Go. Kept for reference. `snap.py` is too coarse for his thin outline.

# Art to make on the PC: the torn wings and Cerberus

For the Claude in the owner's main chat on his PC. He wants this art made by Hugging Face models, not drawn by Claude, and he wants the models on the PC because the Go has too little memory.

## The idea, in his words

- Taking one controller off the Go tears a wing off the bat, "a bit of a gorish animation".
- If only one comes off, or FPS mode goes on, the wing heals back like Wolverine: "the tendons and the muscles string back together and it lifts the wing back up".
- With both off, the second wing tears off too, and he morphs into a three-headed Cerberus that fits how Naberius really looks.

## Style: his, and nothing more

He saw a first try with a realistic wound and said: "way too hyper realistic... stick more to the style he is... the model does not need to make it that crazy".

- Flat blocks, few colours, no shading, no wet or realistic flesh. A cartoon tear, not a horror film.
- `his-insides.png` shows how his bones, veins and flesh already look when he is built up. He likes that. Match it.
- Run every finished frame through `snap.py`. It puts them back on his blocks and in his colours, so nothing realistic can get through.
- Simple is fine. If a clip gets too wild, use fewer details.

## Where the wound goes

The first try put it on his eye. He said: "way more to the right... we want the wing to be gone... like the actual wing".

- `no-wing.png` is right: the whole wing gone, both eyes and the body untouched. `no-wings.png` is the same with both gone.
- Start from those, and only add the small torn shoulder where the wing was joined, at x 495 to 520, y 330 to 480.
- `may-change.png` is a mask. White is where the model may draw. Copy everything else back from the original picture afterwards, so his face can't change. For `cerberus` there is no mask, as all of him changes.

## Clips to make

Frames as PNG, 768x768, 24 a second, on flat green `#00b140`. The camera never moves. He keeps the same place, size and blocky pixel style as in `bat.png`.

| Folder | Length | First picture | Last picture |
|---|---|---|---|
| `tear` | about 1.2 s | `bat.png` | `no-wing.png` with a torn shoulder: a few flat red blocks, two or three pale tendon strings, a bit of bone, a few red drops. The rest is unchanged |
| `heal` | about 2.5 s | End of `tear`, with the torn wing hanging or lying beside him | Exactly `bat.png` |
| `tear-both` | about 1.2 s | End of `tear` | `no-wings.png` with both shoulders torn |
| `cerberus` | about 3 s | End of `tear-both` | Cerberus, standing |
| `cerberus-talk` | about 1.5 s, loops | Cerberus | The same picture, after the mouths open and close |

I mirror `tear` and `heal` for the other wing, so those are only needed once.

## How Cerberus should look

`naberius-1863.jpg` is the engraving of him from the Dictionnaire Infernal. Keep these from it:

- Three dog heads. The middle one is shaggy with long hanging ears and faces forward. The outer two face left and right.
- An old nobleman's coat, open, with braid and a white lace collar.
- Thin crow's legs with claws. The old texts call him a crow or a black crane.

Keep these from the bat: nearly black, thin purple-grey outline, plain glowing red eyes, small body and big heads.

## How to make them

1. Check the graphics card, its memory and the free disk space first. Tell him the download size, and don't run it while he is gaming.
2. Make the last pictures with a picture-editing model, starting from `bat.png`. Show him Cerberus before going on.
3. Make the clips with a model that films the change between a first and a last picture, such as Wan 2.2 first-last-frame.
4. Use models whose licence allows sharing the results, as this repo is public. Qwen-Image-Edit and Wan 2.2 should be fine, but check.

A small model (FLUX.2 klein 4B) was tried on the Go. It put the wound on his face and left the wing on, so use a bigger one.

## Handing it back

Show him the clips first. Then push the snapped frames to a branch called `naberius-art`, never `main`, one folder per clip. The Go helper puts them into Naberius.
