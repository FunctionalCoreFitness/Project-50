# Nutrition update: calories, carbs and fat

Adds calories, carbs and total fat to the sync, and a **Daily fuel** panel at
the top of the Nutrition section on the dashboard. The dashboard part is
already live. Two steps on your side: the sync service first, then the app.

About 15 minutes.

---

## Part 1 — Sync service (Cloud Shell, ~5 min)

The service ignores anything it doesn't recognise, so it has to learn the
three new types before the app starts sending them.

1. Go to **https://console.cloud.google.com** and click the terminal icon
   (`>_`) in the top-right. A shell opens at the bottom.

2. Point it at the project:

   ```bash
   gcloud config set project galvanized-env-507400-g6
   ```

3. Get the latest code. The project's history was reset in December, so use
   these exact lines (a plain `git pull` will refuse):

   ```bash
   cd ~
   [ -d project-50 ] || git clone https://github.com/FunctionalCoreFitness/project-50.git
   cd project-50
   git fetch origin main
   git reset --hard origin/main
   ```

4. Check you have the change. This should print three lines:

   ```bash
   grep -n "dietaryEnergyConsumed\|dietaryCarbohydrates\|dietaryFatTotal" backend/src/metricMap.js
   ```

5. Deploy (same command as always):

   ```bash
   gcloud run deploy project50-healthkit \
     --source backend \
     --region us-central1 \
     --allow-unauthenticated \
     --set-secrets=INGEST_API_KEY=healthkit-ingest-key:latest,READ_API_KEY=healthkit-read-key:latest
   ```

   Wait for `Service [project50-healthkit] revision [...] has been deployed`.

---

## Part 2 — The app (Xcode, ~10 min)

One file changes: `MetricMap.swift`. Same copy-paste routine as the camera update.

1. On GitHub, open **Project-50 → ios → ProjectFiftySync → Sources →
   MetricMap.swift** and click the **copy raw file** button (two squares,
   top right of the code).
2. In Xcode, open `MetricMap.swift` in the left-hand list, click inside the
   code, **⌘A**, **⌘V**, **⌘S**.
   *Sanity check:* the file now contains `dietaryEnergyConsumed`.
3. Phone plugged in, your iPhone picked at the top, press **▶ Play**.

---

## Part 3 — Turn it on (phone, 1 min)

1. Open the Project 50 app → tap **Re-request Access**. Health shows the three
   new items (Dietary Energy, Carbohydrates, Total Fat): turn them on → **Allow**.
2. Tap **Re-sync Last 14 Days**. That re-sends your food history, including
   the 2,352 calories you logged on Dec 21.
3. Open the dashboard → **Nutrition**. **Daily fuel** shows your last logged
   day: calories, protein (against your 165 g goal), carbs, fat, water, the
   calorie split, and your 7-day average once you've logged more than one day.

From then on it updates by itself each morning with the previous day.
