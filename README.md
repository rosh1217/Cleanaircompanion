# 🌫️ Clear Air Companion

A GenAI-powered assistant that helps families and communities navigate severe winter smog and urban air pollution. It suggests low-emission daily routines, indoor air quality hacks and sustainable alternatives tailored to a household's location and lifestyle, and explains the direct impact of each choice.

**Live AI demo (Claude):** https://claude.ai/artifact/W7FhS9ySQ5DZnH1PCrqx4H
**Static version (GitHub Pages):** `https://rosh1217.github.io/Cleanaircompanion/` 

## The problem

Every winter, many cities see AQI climb into the "poor" to "severe" range. Most families know the air is bad but not what to do about it: when to go out, which mask to trust, how to clean indoor air cheaply, or how their own commute, cooking and heating add to the problem.

## What it does

1. **Understands your situation.** You enter your city, today's AQI, commute mode, cooking fuel, heating type, home type, and household members (children, elderly, asthma or heart/lung conditions, pregnancy, outdoor work, whether you own a purifier).
2. **Builds a tailored plan** grouped into:
   - 🕒 Today's routine (best times to go outdoors, when to stay in, mask use)
   - 🚌 Low-emission mobility
   - 🏠 Indoor air hacks (clean room, purifier or DIY box-fan filter, smart ventilation, wet cleaning)
   - 🍳 Kitchen and heating alternatives
   - 🤝 Community actions
3. **Explains the impact.** Every recommendation has an "Impact" line saying why it helps, in terms of health exposure or emissions.
4. **GenAI features** (run inside Claude):
   - *Personalize with AI* writes a morning/afternoon/evening routine for your household.
   - A *chat assistant* answers follow-up questions, using the profile as context.

## How GenAI is used

The AI features use Claude through the Claude artifact runtime (`claude.use("sample")`). The page sends the household profile and a system prompt that sets the assistant's role: practical, India-aware (CPCB AQI scale), concise, impact-explaining, non-diagnostic. Responses stream into the UI as plain text. If the AI is unavailable, the rule-based plan still works.

## Running it

- **With AI:** open the live Claude link above.
- **Without AI:** open `index.html` in any browser (or via GitHub Pages). The personalized plan works fully offline. The AI buttons are hidden and the chat shows a notice, because the Claude runtime is not available outside claude.ai.

No build step, no dependencies, no API keys. It is a single HTML file.

## Project structure

```
index.html   # the entire app (HTML, CSS, JS)
README.md
```

## Limitations

- AQI is entered manually (check SAFAR, CPCB or an AQI app). It does not fetch live data.
- Impact statements are general and approximate, based on widely reported public-health and air-quality findings. Real benefits vary with mask fit, ventilation and local sources.
- Advice is tuned for India and does not model city-specific pollution sources.
- **Not medical advice.** Anyone with breathing difficulty, chest pain or dizziness should seek medical care.

## Roadmap

- Live AQI lookup by city
- Hindi and Marathi
- Printable family checklist
- Weekly exposure and emissions tracker
- Real-LLM backend via serverless proxy for AI features outside Claude

## License

MIT (add a `LICENSE` file if your submission requires one).
