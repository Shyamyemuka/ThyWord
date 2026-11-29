# ThyWord — Pitch Deck Text (write each point as real text on the slide)

> Placement: Project /docs/PITCH_DECK_TEXT.md
> Stack verified 29 Nov 2026: Node.js 26 LTS · Next.js 16.4.6 · React 19.3.1 · Sarvam `saaras:v4` / `bulbul:v3` · Gemini `gemini-3.5-flash-lite`
> Rules: PDF, at most 30 pages and 10 MB. Only the text is read, not the images. Put every key point in text boxes, not inside pictures. 12 slides below.

## Slide 1 — Title
ThyWord: a spoken reference every worker owns.
A voice-first tool that turns a worker's spoken intro into a bilingual work card and attaches spoken references from past employers.
Built for India's independent domestic and local workers. Tool, not an agent. No chat, no booking, no commissions.

## Slide 2 — Problem
- Independent workers (home cooks, drivers, tailors, domestic helpers) mostly find work through word of mouth.
- Their reputation lives in former employers' heads. It does not travel when an employer moves, and it stays locked inside any booking app a worker leaves.
- Families ask in apartment WhatsApp groups and usually receive a phone number with no background.
- Many workers cannot write an English profile, but they can describe their work clearly in their own language.

## Slide 3 — Solution
1. The worker speaks for up to 30 seconds in Hindi, Telugu, Tamil or Kannada, mixed with English words.
2. ThyWord turns the speech into name, skills, experience, area, hours and pay, asks only about what is missing, and reads it back.
3. The worker gets a bilingual card with a QR code and a PNG for WhatsApp.
4. Past employers add a 15-second spoken reference, labelled "Phone verified".
5. Families see the card, hear real neighbours, and call directly.

## Slide 4 — Why voice
- A typed English form excludes the people who need this most. Speaking takes under a minute.
- An employer can leave a spoken reference faster than typing a review, and a real voice carries more trust than an anonymous star rating.
- Without voice, both the worker's profile and the references break down.

## Slide 5 — Who it is for and how many
- Workers: India's e-Shram portal lists 31.89 crore registered unorganised workers (August 2026), including about 2.89 crore in Domestic and Household Workers (March 2025, self-declared).
- Families: millions of urban and semi-urban households, working couples and students who look for reliable help through WhatsApp groups every time they move or lose a regular helper.
- First target: apartment communities in cities and towns where recommendations are already traded in resident groups.

## Slide 6 — What was built in this prototype
- Worker flow: record, transcribe, extract, ask missing, read back, fix, create card with QR and PNG.
- Employer flow: phone, on-screen OTP, 5 to 20 second recording, review, confirm.
- Family view: card page with playable references, Call and WhatsApp.
- Runs from `docker compose up --build` with no keys. Keys add Sarvam speech and Gemini extraction.
- Stack: Next.js 16.4.6, React 19.3.1, Node.js 26, JSON file storage in a Docker volume.

## Slide 7 — What it depends on, and what if it fails
| Dependency | Used for | Cost or availability risk | Fallback |
|---|---|---|---|
| Sarvam speech to text (`saaras:v4`) | Indian-language and code-mixed transcription | Pay-per-use API; real-time endpoint limited to 30 seconds per request; service outage possible | Browser speech recognition, then typed text. Longer audio later through Sarvam's batch API |
| Sarvam text to speech (`bulbul:v3`) | Spoken prompts in the worker's language | Pay-per-use API | Browser speech synthesis, then text with a Replay button |
| Gemini (`gemini-3.5-flash-lite`) | Turn a transcript into structured fields | Free tier has strict rate limits; model names and access change over time; model name is a setting | Local rule-based extractor, then ask for each field |
| Browser speech APIs (Chrome) | Keyless fallback | Quality varies by device and language; no guarantee of availability | Typed text box |
| Docker and a host | Running the app | Self-hosted; a hosting cost once public | Any container host |
Costs stay low because no OpenAI, Anthropic or OpenRouter calls are used. Each card needs two or three API calls.

## Slide 8 — Competition and difference
- Voice-profile tools for blue-collar hiring already exist (for example Dhiyo and Vahan), built around job matching and recruiters.
- ThyWord is different: a worker-owned card with spoken references from past employers that travels across neighbourhoods and platforms, for everyday local work that happens outside job boards and booking apps.

## Slide 9 — Trust and limits
- References are labelled "Phone verified". They prove a unique phone number, not real work history, and ThyWord makes no background-check claim.
- Employer phone numbers are stored only as salted hashes and never shown.
- Intro audio is not stored. Workers can delete their card at any time.
- Risks: fake references and employer drop-off. Mitigations: duplicate blocking, prompting employers when a worker leaves or joins, sharing inside neighbourhood groups where genuine voices are easier to judge.

## Slide 10 — Launch plan
1. Weeks 1 to 4: pilot in 5 apartment communities through resident welfare associations and WhatsApp groups, with employers helping their own helpers create cards.
2. Weeks 5 to 12: grow to 50 communities, add SMS OTP and the batch speech API for longer intros.
3. Partners: resident welfare associations, NGOs that train domestic workers, local worker unions.
4. No commission model. Later revenue options: optional verified background checks through partners, and community or society subscriptions.

## Slide 11 — How we will know it works
90-day pilot across 50 apartment communities, with a baseline first (how workers find work today, how long families take to find help). Targets:
- At least 75 percent of workers who tap the mic save a card by voice without typing.
- At least 40 percent of active cards get a phone-verified spoken reference within 30 days.
- Each card gets at least twice as many Call or WhatsApp taps after its first spoken reference as before it, and the median time to fill an open slot falls against the baseline.
These are targets, not forecasts.

## Slide 12 — Next steps
- Round 3: SMS OTP, Supabase storage, longer intros through Sarvam's batch API, richer card sharing for society apps, and native-speaker review of every language.
- Ask: feedback from judges on trust design and on the best first communities.
