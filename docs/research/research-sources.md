# Research Sources & Citation Log

**Workstream:** Market Research Lead (5+ Years Expertise Benchmark)  
**Date:** 2026-11-27  
**Status:** Active (Phase 1)

All claims in `/docs/research/` trace directly to verified primary observations, public API queries, or documented discussions below.

---

## 1. Competitor Platforms Investigated

| Platform | Primary URL | Method Used | Notes |
|---|---|---|---|
| **AIxploria** | https://www.aixploria.com/en/ | Live browser (`1280x800`, `769x782`) + web search | Homepage, nav, cards, 72 categories, pricing pills, monetization/submission URLs observed (`HTTP 200`). Search submit (`/?s=video`) triggered Cloudflare Turnstile (`HTTP 403`) — stopped per anti-bot policy. |
| **Futurepedia** | https://www.futurepedia.io/ | Live browser (`1280x800`, `390x844`) + web search | Inspected `/`, `/discover`, `/ai-tools`, `/tool/invideo`, `/compare`, `/login` (`HTTP 200`); verified `/submit-tool` and `/advertise` return `404`. |
| **Toolify.ai** | https://www.toolify.ai/ | Live browser (`1280x800`, `390x844`) + web search | Inspected `/`, `/search/video%20editor?r=index`, `/category/ai-video-editor`, `/tool/filmora`, `/submit` (`$99`), `/advertise` (`500`–`50,000` clicks), `/login`. |
| **There's An AI For That (TAAFT)** | https://theresanaiforthat.com/ | Live browser (`desktop` + `390x844`) + web search | Inspected `/`, `/tools/`, `/tasks/`, `/ai/kilo-code/`, `/get-featured/`, `/launch/` (`$49`/`$437`), `/sponsor-us/`, `/login/`. |
| **FutureTools** | https://www.futuretools.io/ | Live browser (`desktop` + `390x844`) + web search | Inspected `/`, `/tools` (`4,640` tools, `29` categories), `/tools/video-seal`, `/submit-a-tool` (free submission). |
| **Product Hunt** | https://www.producthunt.com/ | Live browser (`desktop` + `390x844`) + web search | Inspected `/`, `Ctrl+K` modal, `/products/cursor`, `/categories/ai-coding-agents`, `/topics/artificial-intelligence`, `/search?q=...`, `/sponsor`. |
| **TopAI.tools** | https://topai.tools/ | Web search | 120+ categories, model filters, paid fast-track submission ($47–$299). |
| **AI Tools Directory** | https://aitoolsdirectory.com/ | Web search | Manual testing emphasis, free slow queue (30–90 days) vs. paid fast lane ($129+). |
| **Dang.ai** | https://dang.ai/ | Web search | ~330K+ monthly visits, reciprocal backlink requirement for free tier vs. $49 one-time / $19/mo Pro. |
| **AlternativeTo** | https://alternativeto.net/ | Web search | Crowdsourced "alternative to X" graph, strong Free vs. Open Source vs. Commercial + OS/platform filters. |
| **G2** | https://www.g2.com/ | Web search | Identity-verified B2B reviews, recency weighting, 4-quadrant Grid comparisons, vendor marketing subscriptions. |

---

## 2. Reddit Discussions (Verified URLs & Dates)

- `r/ArtificialInteligence` (2023-01-12): https://www.reddit.com/r/ArtificialInteligence/comments/109xxn0/with_so_many_new_ai_tools_being_developed_whats/
- `r/ChatGPT` (2023-05-29): https://www.reddit.com/r/ChatGPT/comments/13up0c6/ai_tools_apps_in_one_place_sorted_by_category/
- `r/SideProject` (2024-03-28): https://www.reddit.com/r/SideProject/comments/1bpz5xu/how_we_got_50000_users_to_our_ai_tool_for_free/
- `r/ArtificialInteligence` (2024-08-09): https://www.reddit.com/r/ArtificialInteligence/comments/1enxh8q/does_anyone_know_any_good_ai_tool_directories/
- `r/productivity` (2025-05-14): https://www.reddit.com/r/productivity/comments/1kmbwmf/ai_tool_directories_are_exploding_but_is_anyone/
- `r/SaaS` (2025-06-23): https://www.reddit.com/r/SaaS/comments/1lictlu/is_theresanaiforthatcom_and_httpswwwfuturepediaio/
- `r/SideProject` (2025-07): https://www.reddit.com/r/SideProject/comments/1eduwyl/ai_directory_to_find_the_best_free_tools_for_any/
- `r/SideProject` (2025-07): https://www.reddit.com/r/SideProject/comments/1e3j76k/built_an_ai_tools_directory_beta_live_feedback/
- `r/findareddit` (2026-01): https://www.reddit.com/r/findareddit/comments/1qjvhaq/subreddit_to_find_good_ai_tools_which_isnt_ridden/
- `r/SideProject` (2026-01-28): https://www.reddit.com/r/SideProject/comments/1qpa8gl/has_listing_on_theres_an_ai_for_that_actually/
- `r/SaaS` (2026-04-06): https://www.reddit.com/r/SaaS/comments/1sdr58c/i_listed_our_ai_tool_on_theresanaiforthatcom/
- `r/SideProject` (2026-04-17): https://www.reddit.com/r/SideProject/comments/1snw0jl/i_spent_way_too_long_building_a_directory_of_150/
- `r/MarketingandAI` (2026-05): https://www.reddit.com/r/MarketingandAI/comments/1td5jlr/i_spent_20_days_marketing_my_ai_directory_here/
- `r/SideProject` (2026-07): https://www.reddit.com/r/SideProject/comments/1e5ib5g/i_built_an_ai_tools_directory_because_i_was_tired/
- `r/LocalLLaMA` (2026-10): https://www.reddit.com/r/LocalLLaMA/comments/1x3wp8c/i_made_an_opensource_ai_leaderboard_that_shows/
- `r/LocalLLM` (2026-10): https://www.reddit.com/r/LocalLLM/comments/1x4ths1/whatmodelsh_an_opensource_ai_leaderboard_that/
- `r/LocalLLM` (2026-10-24): https://www.reddit.com/r/LocalLLM/comments/1xejmvj/i_made_a_site_to_easily_compare_llm_benchmarks/
- `r/SideProject` (2026-11): https://www.reddit.com/r/SideProject/comments/1gpxzgs/i_got_tired_of_losing_useful_ai_tools_side_project/
- `r/sideprojects` (2026-11): https://www.reddit.com/r/sideprojects/comments/1gv501e/i_built_a_free_ai_tools_directory/
- `r/ChatGPT` (2026-11-19): https://www.reddit.com/r/ChatGPT/comments/1y044so/whats_one_ai_tool_you_discovered_recently_that/
- `r/SaaS` (2026-11-20): https://www.reddit.com/r/SaaS/comments/1y10awk/are_saasai_directories_actually_worth_it/

---

## 3. Hacker News Discussions (Verified via Algolia HN API)

- 2022-12-20 (`67 pts`, `11 comments`): https://news.ycombinator.com/item?id=34069825 — *Show HN: There's an AI for That*
- 2023-01-31 (`3 pts`, `1 comment`): https://news.ycombinator.com/item?id=34598286 — *Futurepedia is a free directory of 823 AI tools updated daily with 10 new tools*
- 2023-02-10 (`6 pts`, `1 comment`): https://news.ycombinator.com/item?id=34738340 — *Show HN: TopAi.tools an AI tools directory with 850 tools, RSS available*
- 2023-04-23 (`10 pts`, `1 comment`): https://news.ycombinator.com/item?id=35675756 — *Show HN: Discover 1400+ AI Tools with AI Infinity Tools Directory*
- 2023-09-12 (`16 pts`, `3 comments`): https://news.ycombinator.com/item?id=37481867 — *AI Tool Directory – Curated AI Product Review Site*
- 2024-04-27 (`3 pts`, `2 comments`): https://news.ycombinator.com/item?id=40184021 — *Show HN: Made the biggest AI tool directory on Earth happy to list your project*
- 2024-08-18 (`4 pts`, `3 comments`): https://news.ycombinator.com/item?id=41279779 — *Show HN: AI Tool Trek – Another AI Tool Directory*
- 2024-08-25 (`51 pts`, `18 comments`): https://news.ycombinator.com/item?id=41346156 — *Show HN: Cursor AI Rules Directory (Open Source)*
- 2025-04-16 (`2 pts`, `2 comments`): https://news.ycombinator.com/item?id=43701815 — *Is Product Hunt Dying?*
- 2026-11-06 (`3 pts`, `0 comments`): https://news.ycombinator.com/item?id=50392495 — *Ask HN: How to resist endless app directories listing your product?*
