# AFTERNOTE design

A fictional Colombo perfume house. Compass Digital showcase page, batch 4.

## Direction in five lines

1. Story: one evening remembered by its scent, told by the wearer as time stamps down the fragrance pyramid: 7:40 pm top notes, 9:15 pm heart, 11:50 pm base, 8:10 am the dry-down on a scarf.
2. Scroll: a "rack-focus turn". The stage is pinned, the glass flacon turns one face per note, the note's photograph opens radially from behind the glass, then the camera pushes through into the photo before the next note.
3. Ground: a full hot-pink to tangerine gradient with near-black ink, no cream, no dark mode.
4. Nav: a pyramid mini-map in the bottom-left corner with a wear-time clock ("Worn 4h 10m") that follows the scroll. Tapping it opens a triangle of four note bands plus plinth links.
5. Form: a swipe-card note deck. Like or skip ten notes (drag, buttons or arrow keys, with undo); the page builds a three-tier scent profile and names the closest sample scents, then takes contact details and prepares a WhatsApp or email summary.

## Tokens

- Display: Syne 800 and 600 (wide, extended). Body: DM Sans 400, 500, italic 400.
- Ground: linear-gradient(158deg, #FF3D8B, #FF5A74 42%, #FF8A3D).
- Ink #170A10 for text and buttons; secondary ink #3D0820. On-ink text #FFE3EE.
- Note colours live only inside the 3D: top #FFE066, heart #FFFFFF, base #3B1020, dry-down #FFD9E8.
- Radii 10, 16, 20. Ease cubic-bezier(0.16, 1, 0.3, 1).

## 3D

One fixed canvas (#stage): a photo plane mixing two photographs with a radial reveal from the bottle, an opaque "AFTERNOTE" wordmark the glass refracts in the hero, an extruded flacon in transmissive MeshPhysicalMaterial with liquid that changes colour per note, and scent motes rising from the atomiser. RoomEnvironment lighting, ACES tone mapping. The stage fades after the dry-down and stops rendering.

Fallback (no WebGL, reduced motion, small low-power phones): chapters stack, each photo sits in a CSS flacon frame that tilts with the pointer.

## Gallery

The collection is a fan of paper testing strips that opens when it scrolls into view; on phones it becomes a sideways scroll row.

## How it differs from the other Compass pages

Fonts, gradient ground, pyramid nav, swipe deck and the time-stamp story are used nowhere else in the showcase (checked against landing-registry.md on 2026-12-13).
