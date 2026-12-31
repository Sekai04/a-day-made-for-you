# A Day Made for You — Birthday Website

A responsive, elegant birthday microsite built with React, Vite, Framer Motion and optional Firebase Firestore guestbook.

## Requirements
- Node.js 18.18+ (Node 20 LTS recommended)
- npm

## Run locally
```bash
npm install
npm run dev
```
Open the local URL printed by Vite (usually http://localhost:5173).

## Personalize
Edit `src/data.js`:
- `name`: replace `YOUR FRIEND` with the birthday celebrant's name or nickname.
- `date`: update the date if needed.
- `intro` and `letter`: write your own message.
- `memories`: add photos and captions. Put images in `public/images/memories/`, then use paths such as `/images/memories/our-day.jpg`.
- `awards` and `quiz`: customize the jokes, awards and questions.

The current birthday date is December 31, 2026.

## Add background music
Place an audio file you have permission to use at:
`public/music/birthday-song.mp3`

The Music button controls playback. Browsers require a visitor interaction before audio can start. If no audio file is present, the rest of the website still works.

## Guestbook: local demo vs public shared messages
Without Firebase environment variables, the guestbook uses browser localStorage. This is only a demo: messages are visible in that browser and are not shared with other visitors.

To make messages public across devices:
1. Create a Firebase project at https://console.firebase.google.com/.
2. Add a Web App and enable Cloud Firestore.
3. Copy the web app config values into `.env.local` using `.env.example` as a template.
4. Create a Firestore collection named `birthdayMessages` (it is created automatically on the first write).
5. Add the following Firestore rules as a starting point:

```text
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /birthdayMessages/{messageId} {
      allow read: if true;
      allow create: if request.resource.data.keys().hasOnly(['name', 'message', 'createdAt'])
        && request.resource.data.name is string
        && request.resource.data.name.size() > 0
        && request.resource.data.name.size() <= 45
        && request.resource.data.message is string
        && request.resource.data.message.size() > 0
        && request.resource.data.message.size() <= 500;
      allow update, delete: if false;
    }
  }
}
```

**Public guestbook safety:** These rules allow anyone to post, so spam is possible. Before sharing widely, add Firebase App Check and consider a moderation workflow or a trusted admin process. Never put Firebase service-account credentials in the frontend. Firebase web config is intended to be public; Firestore rules protect the database.

## Build and test production
```bash
npm run build
npm run preview
```

## Deploy to Vercel
1. Push the project to a GitHub repository.
2. Sign in to https://vercel.com/ and choose **Add New → Project**.
3. Import the repository.
4. Framework preset: Vite. Build command: `npm run build`. Output directory: `dist`.
5. If using Firebase, add each `VITE_FIREBASE_...` variable from `.env.local` in Vercel **Project Settings → Environment Variables**. Redeploy after adding them.
6. Deploy and open the public URL.

`vercel.json` includes an SPA rewrite so direct page loads resolve correctly.

## Notes
- Photos are intentionally placeholders until you provide them.
- The guestbook is a live shared guestbook only after Firebase is configured.
- Use music and photos that you own or have permission to publish.
- This project is a starting template, not a spam-proof public messaging service. Add moderation and abuse controls before promoting it broadly.
