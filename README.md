# Tool Directory

One page with every tool I've made, and which accounts each one uses.

**Open it:** https://preselaa.github.io/tool-directory/

## Add a new tool

1. Open [tools.json](https://github.com/preselaa/tool-directory/edit/gh-pages/tools.json) in edit mode. You need to be logged in to the `preselaa` GitHub account.
2. Find the last tool in the list. After its closing `}`, type a comma, then paste this block:

```json
    {
      "name": "My New Tool",
      "icon": "box",
      "color": "#2b50e8",
      "status": "Being built",
      "what": "One simple sentence on what it does.",
      "open": "https://example.com/",
      "code": "https://github.com/preselaa/my-new-tool",
      "supabase": "https://supabase.com/dashboard/project/PROJECT_ID",
      "keys": "https://supabase.com/dashboard/project/PROJECT_ID/functions/secrets",
      "guide": "https://github.com/preselaa/my-new-tool/blob/main/TODO.md",
      "guide_name": "To-do list",
      "github_login": "preselaa",
      "supabase_login": "Presela (GitHub button)",
      "works_with": ["Shopify", "Claude"],
      "next": "One line on what to do next."
    }
```

3. Change the words between the quote marks. Delete any line you don't need, but keep `name` and `open`. The last line of the block has no comma at the end.
4. Click **Commit changes**. The page updates in about a minute.
5. Add the tool to `ACCOUNTS.md` in the private `my-projects` repo too.

If you leave out a comma or a quote mark, the page tells you that tools.json has a typo.

## What each line means

| Line | What to put |
|---|---|
| `status` | `In use`, `Being built` or `Paused` |
| `icon` | `chart`, `check`, `launch`, `chat`, `play`, `cart`, `mail`, `money`, `video`, `search`, `box` or `star`. Anything else shows the first letter of the name |
| `color` | The icon's color, as a 6-digit color code |
| `picture` | Optional. Upload a picture to the `img` folder, then write `"picture": "img/my-tool.webp"`. Best size is 1600 x 1000 |
| `github_login`, `supabase_login` | A nickname only. Tools with the same nickname get the same color |
| `supabase_login` you don't know | Write `Not known yet` |
| `works_with` | The other accounts it connects to |

To change a tool, edit its lines. To remove one, delete its whole block. Stores and quick links are at the bottom of the same file.

## See your Supabase emails on the cards

Tap **Show email** on any card. Copy the box from `ACCOUNTS.md` in the private repo, paste it, and tap Save. Do it once on each phone or computer. Nobody else can see them.

## Keep it safe

This repo and the page are public. Anyone can read them, old versions too.

- Never add an email, password, key, sales number, customer name or order.
- Pictures must show practice mode, sample data or the login screen. The ones here use made-up data.
- Emails go in `ACCOUNTS.md` in the private `my-projects` repo. Passwords and keys go in neither.

## How it works

`index.html`, `style.css` and `app.js` make the page, and `app.js` builds the cards from `tools.json`. There is nothing to install or build. The page is served from the `gh-pages` branch, which is the only branch. Pins and Supabase emails are saved on the phone or computer you use, never in this repo. `sw.js` keeps a copy so the page opens with no internet.
