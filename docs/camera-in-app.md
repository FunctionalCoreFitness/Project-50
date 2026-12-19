# Camera and mic in the app

Lets Letters to Fifty record video inside the Project 50 app, the same way it
does in Safari. Expect about 10 minutes. Same routine as your other rebuilds:
phone plugged in, Xcode open.

---

## 1. Get the new code onto the Mac

```
git pull origin main
```

## 2. Add two lines to Info.plist

1. In Xcode, click the app target, then the **Info** tab.
2. Hover over any row and click the **+**.
3. Type **Privacy - Camera Usage Description**. For the value, paste:
   `Project 50 uses the camera to record your Letters to Fifty.`
4. Click **+** again. Type **Privacy - Microphone Usage Description**. Value:
   `Project 50 uses the microphone for your Letters to Fifty and journal updates.`

These two lines are the text iOS shows when it asks permission the first time.
Without them, iOS won't let the app touch the camera at all.

## 3. Replace one file

`Sources/DashboardView.swift`, same copy-paste as before:

1. Open it in Xcode (⌘⇧O, type the name)
2. Open the same file from the pulled repo in any text editor
3. Select all in Xcode (⌘A), paste the repo version over it (⌘V)
4. Save (⌘S)

**Sanity check:** the file should contain `requestMediaCapturePermissionFor`.

## 4. Build to the phone

⌘R, same as always.

---

## Check it worked

1. Open the app → Journal → **Write a letter to Fifty**.
2. Tap **Turn on camera**. iOS asks once for camera and microphone: Allow both.
3. You should see yourself, and the red record button underneath.

If it opens the phone's own camera instead, step 2 or 3 didn't take. That
still works, it just makes bigger files, so keep those letters under about
a minute and a half.
