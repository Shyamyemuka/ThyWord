# ThyWord — Round 2 Submission Checklist

> Placement: Project /docs/SUBMISSION_CHECKLIST.md
> Stack verified 29 Nov 2026: Node.js 26 LTS · Next.js 16.4.6 · React 19.3.1 · qrcode 1.5.4
> Build submission closes 30 Nov 2026, 11:59 pm. You can submit once. Plan to submit by 6 pm on 30 Nov.

## 1. What the organisers require (copied from their rules)
1. **Code on GitHub**: public repo, `docker-compose.yml` that starts the app with one command, a port in the compose file that shows your app (not a default server page), the app starts and shows its main screen with no secret keys, `.env.example` with placeholders and the app starts without a `.env`, about 300 lines or more of your own code written during the hackathon.
2. **Demo video on YouTube**: public or unlisted, 3 minutes or less, showing the product working. Vimeo and Google Drive links are rejected.
3. **Pitch deck PDF**: at most 30 pages and 10 MB. Only the text is read, so key points must be text. It must cover: problem and solution; who it is for and how many; what it depends on (voice tools, models, services) and what happens if they get costly or stop working; launch plan.
4. **Live link**: optional, small bonus, you host it yourself, must be public and show the same prototype as the repo. Not having one never counts against you.

After you click Submit, the links and deck are checked within about a minute. If something fails (repo not public, video private or too long) the submission returns to draft, you get an email, and you can fix and submit again before the deadline. Once verified it cannot be changed. Keep the repo public until Round 2 results are announced (until Round 3 ends if shortlisted).

## 2. Clean-clone test (do this before recording anything)
1. In an empty folder: `git clone <your public repo URL> test-clone && cd test-clone`.
2. Confirm there is no `.env` file.
3. `docker compose up --build`.
4. Open http://localhost:3000. You must see the ThyWord home screen with the mic button and the banner "Sarvam key not set, Gemini key not set".
5. Tap Sample A and complete the flow to a card.
6. `docker compose down`.
7. Ask a friend to repeat steps 1 to 4 on their machine. If it works for them it will work for the organisers.

## 3. Repo checklist
- [ ] Repo is public (open it in a private browser window to confirm).
- [ ] `docker-compose.yml`, `Dockerfile`, `package.json`, `package-lock.json`, `.env.example`, `README.md` are in the repo root.
- [ ] `.env` is not committed; `git log -p | grep -i "api_key"` finds only placeholders.
- [ ] Your own code is more than 300 lines (`find app components lib -name "*.js" | xargs wc -l`).
- [ ] Commits show work during the hackathon (no single giant commit at the end).
- [ ] README explains how to run and what each key enables.

## 4. Video checklist (see `docs/DEMO_SCRIPT.md`)
- [ ] 3:00 or shorter (aim for 2:50).
- [ ] Shows real voice: you speaking, the transcript, the read-back, the card, a spoken reference, and one error case.
- [ ] Uploaded to YouTube as Public or Unlisted. Open the link in a private window to confirm it plays.

## 5. Deck checklist (see `docs/PITCH_DECK_TEXT.md`)
- [ ] PDF exported from slides with real text (select a sentence in the PDF to confirm it is text, not an image).
- [ ] Under 30 pages and under 10 MB.
- [ ] Has the four required topics, with the dependencies table including cost or availability risk and the fallback for each.

## 6. Submit
- [ ] Paste the GitHub URL, YouTube URL and upload the PDF in the Round 2 form.
- [ ] Add the live link only if it works for someone who is not you.
- [ ] Click Submit once. Watch your email for about two minutes for a failure notice.
