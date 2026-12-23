# TODO

## 1. Show the latest 5 Instagram posts (Behold)
- [ ] Sign up free at https://behold.so
- [ ] Connect the Instagram account **@lyonsbespoke** (needs the account owner's login; business/creator account is best)
- [ ] Create a feed (any layout — the site only uses the data)
- [ ] Copy the feed URL (`https://feeds.behold.so/XXXXXXXX`)
- [ ] Paste it into `beholdFeedUrl` in the `CONFIG` block at the top of `main.js`
- [ ] Push, then check the "Our latest work" section shows 5 tiles that link to Instagram

Fallback: add specific post URLs (`https://www.instagram.com/p/XXXX/`) to `instagramPosts` in the same block.

## 2. Live Google reviews, 4★ and above (Featurable)
- [ ] Sign up free at https://featurable.com
- [ ] New widget → **Google Reviews** → search "Lyons Bespoke Kitchens and Bathrooms" (Retford) and connect it
- [ ] Set the minimum rating to **4 stars**; choose a carousel layout
- [ ] Copy the widget ID (the `XXXX` in `featurable-XXXX`)
- [ ] Paste it into `featurableId` in the `CONFIG` block in `main.js`
- [ ] Push and check the Reviews section loads. If not, paste Featurable's full embed code into the `data-reviews` div in `index.html`

## 3. Darren's photo gallery (Pages CMS)
- [ ] Darren: create a free GitHub account
- [ ] Andrew: add Darren as a collaborator (write) on `afcrossland/lyonsbespoke`; Darren accepts the invite
- [ ] Darren: sign in at https://app.pagescms.org with GitHub, open the repo → "Photo gallery"
- [ ] Test on an iPhone: upload one photo, Save, check "Latest work" appears on the site after a minute or two
- [ ] Tip: tell Darren to Add to Home Screen. Photos he adds are shown newest first (check the order is right after the first test)

## 4. Smaller jobs
- [ ] Swap in the exact Google review link (hero badge, Reviews button) — currently a Google search link
- [ ] Confirm the navy kitchen wording ("handleless", "quartz worktops") is right
- [ ] Optional: remove the Facebook icon in the footer and `sameAs` link, if dropping Facebook fully
- [ ] Get a larger copy of the logo (current one is only 564px wide)

## 5. SEO / content follow-ups
- [ ] Add 3 real Google reviews (copy exactly) to `data/reviews.json` via Pages CMS → "Customer reviews". They appear near the top of the home page
- [ ] Claim/complete the Google Business Profile (hours, service areas, photos, link to https://www.lyonsbespoke.com/) — the biggest local-search win
- [ ] Add opening hours to the site and JSON-LD once confirmed
- [ ] Review the wording on the new service pages and /privacy.html
- [ ] Optional later: pages per town (e.g. Worksop, Doncaster, Lincoln) only if real, with unique content
