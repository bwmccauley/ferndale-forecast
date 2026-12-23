---
title: Pressure mode and elevation
type: wayfinder:task
mode: HITL
status: closed
claimed-by: bwmccauley
blocked-by: none
---

## Question

Does the console show absolute (station) or relative (sea-level) pressure, and is the 650 ft elevation right? The site converts station pressure to sea level using the elevation, which is wrong if the console already reports sea level.

Task: for about a week, the owner records the console's pressure next to the nearest National Weather Service station's current altimeter setting (shown on that station's weather.gov observation page) at the same time as each reading, and notes them. The agent compares the numbers and reports which mode the console uses and a corrected elevation if needed. Done when the mode and elevation are known. The answer records both.

## Resolution

Closed 2026-12-23. The owner sent the KDET (Coleman A. Young Municipal Airport, listed at 620 ft) three-day observation table. Eight console readings from Dec 20 to Dec 23 were each compared with the KDET row within the same hour:

- The console is about **0.69 inHg below** KDET's altimeter setting, every time (range 0.67 to 0.71, spread 0.014). So the console shows **absolute (station) pressure**, not sea-level pressure.
- Solving the standard altimeter formula for the height that explains each difference gives 625 to 660 ft, mean **647 ft**. The site's **650 ft** setting is right.
- The site's own sea-level estimate (station pressure, temperature and 650 ft) came out within 0.01 to 0.02 inHg of KDET's sea-level pressure in the four cases checked.

Nothing changes in the code. The site already labels the console value "Station pressure" and shows "Sea-level pressure" as an estimate. Open follow-up (not blocking v1.0.0): the pressure bars use a fixed scale of 28.5 to 30.5 inHg, and station pressure here runs about 0.7 lower than sea level, so a deep storm could fall below 28.5. Widening the scale needs the owner's approval of a before and after picture.
