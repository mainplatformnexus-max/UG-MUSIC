# Firebase Setup Instructions

## Step 1: Add Admin Users

You need to manually add admin user IDs to Firebase Realtime Database:

1. Go to Firebase Console → Authentication
2. Find the UID for these email addresses:
   - lightstarrecord@gmail.com
   - mainplatform.nexus@gmail.com

3. Go to Firebase Console → Realtime Database
4. Add a new node called "admins" at the root level
5. Under "admins", add child nodes with the UIDs as keys and set value to `true`

Example structure:
\`\`\`json
{
  "admins": {
    "USER_UID_1": true,
    "USER_UID_2": true
  }
}
\`\`\`

## Step 2: Configure Firebase Storage

1. Go to Firebase Console → Storage
2. Click "Get Started"
3. Choose production mode or test mode
4. Set up Storage rules in the Rules tab

## Step 3: Apply Database Rules

1. Go to Firebase Console → Realtime Database → Rules
2. Copy the contents of `database.rules.json`
3. Paste into the Rules editor
4. Click "Publish"

## Step 4: Firebase Storage Rules

Add these rules to Firebase Storage:

\`\`\`
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /{allPaths=**} {
      allow read: if true;
      allow write: if request.auth != null && 
                     exists(/databases/$(database)/documents/admins/$(request.auth.uid));
    }
  }
}
\`\`\`

## Admin Features

Admins can access the admin panel at `/admin` which includes:
- Upload songs with audio files and thumbnails
- Manage artists with images and bios
- Manage albums with cover art
- Create carousel slides for homepage
- Upload "Best Artist" featured image
- Manage user accounts
- Categorize songs (Trending, New, Top 10)
