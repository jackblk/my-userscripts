A collection of my userscripts.

### Facebook default volume for video player

Facebook will set 100% volume for every god damn video and they don't remember the volume of what user sets. BLASTING YOUR EARS OFF EVERY GOD DAMN TIME.

This script remembers your volume and mute state and applies it to every video and reel.

[Install](https://github.com/jackblk/my-userscripts/raw/main/facebook-default-volume.user.js)

### Strip tracking params

Strips tracking query params from the address bar on any site, and from links inside the page on chatgpt.com. Currently strips:

- `utm_source=chatgpt.com` (added by ChatGPT to every link it cites)

Add more rules to `trackingParams` in the script.

[Install](https://github.com/jackblk/my-userscripts/raw/main/strip-tracking-param.user.js)

### Reddit history overwrite

Overwrites all your own Reddit comments and text posts with random words or your own text. Can also delete them afterwards (off by default). Old Reddit only.

- Crawls once and saves the list, so it can resume in a new tab
- Follows Reddit's rate limit headers
- Can read `comments.csv` / `posts.csv` from your [Reddit data export](https://www.reddit.com/settings/data-request) to reach older items
- Keeps your original text in the browser until you clear it, with a button to download it

Open your profile on old.reddit.com and click **overwrite history** next to your username at the top right. Changes on Reddit can't be undone, so download the backup and use **Test on 3** first. Press **Clear saved data** before uninstalling.

[Install](https://github.com/jackblk/my-userscripts/raw/main/reddit-overwrite.user.js)
