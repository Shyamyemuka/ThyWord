---
description: Verify the ThyWord repo is ready for the Round 2 submission
---

Check each item and report PASS or FAIL with evidence. Fix failures that are in code or config; list anything that needs the user (YouTube link, deck PDF, final Submit).

1. `docker compose config` shows a service with `ports: 3000:3000` and no required environment variables.
2. With no `.env` file, run `docker compose up --build -d`, wait for the container, then `curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/` returns 200, and the HTML contains "ThyWord".
3. `curl -s http://localhost:3000/api/config` shows `"sarvam":false` and `"gemini":false` and `"ok":true`.
4. `curl` the extract example in `docs/IMPLEMENTATION_PLAN.md` ("API smoke tests") and confirm Kavita, 6000 per month, `missing` contains phone.
5. Run the card, OTP and reference smoke tests in the same section. The duplicate reference returns 409. The card response contains no `phoneHash`.
6. `node skills/voice-profile-extraction/reference/extract-heuristic.test.mjs` passes.
7. `docker compose down` then up again keeps the card (named volume).
8. `git ls-files` contains no `.env`, no `data/`, no `node_modules/`.
9. `grep -rniE "sk-[a-z0-9]{10,}|AIza[0-9A-Za-z_-]{20,}" --exclude-dir=node_modules --exclude-dir=.git .` finds nothing.
10. Own code size: `find app components lib -name "*.js" | xargs wc -l | tail -1` is above 300 lines.
11. `README.md` explains how to run, what each key enables, and the microphone HTTPS note.
12. Remind the user of `docs/SUBMISSION_CHECKLIST.md` sections 4 to 6.
