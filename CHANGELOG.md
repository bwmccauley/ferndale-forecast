# Changelog

## 0.8.1 (beta hardening, first step)
- A bad or incomplete reading can no longer blank the page. Bad rows are left out of the display, every section fails on its own, and a clear message shows while data loads or fails.
- The Hazards strip now times out after 10 seconds, shows when warnings were last checked, rechecks every 3 minutes while the page is open and when you return to it, and lists when each alert ends. If a check fails it says so and warns that earlier alerts may be out of date.
- Air quality times are correct in daylight saving time, and show the model time.
- Added a footer with a safety disclaimer, credits and version, plus a no-JavaScript message.
- Wind, gust and rain from other sources are marked `*` everywhere, including records and today at a glance. The two oldest readings are now labelled as Apple Weather.
- Added `tools/check_data.py` and a workflow that runs it on every push.
- Station coordinates rounded to 2 decimals.
- README rewritten.

## 0.8.0 (soft launch)
First shared version. Saved as the branch `archive/v0.8.0-soft-launch`.
