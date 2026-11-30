# KenyaHub Android app

This is the native React Native/Expo Android application for KenyaHub. It includes the public tools, matatu route references, saved tools, and bundled offline data. The website remains the administration surface for Appwrite-backed blog and translation management.

## Development

```powershell
npm install
npm run sync-data
npx expo start
```

## Build an installable APK

Install and authenticate with EAS once:

```powershell
npm install -g eas-cli
eas login
eas build:configure
npm run build:apk
```

The `preview` profile produces an installable Android APK. The `production` profile produces an Android App Bundle for Google Play.

## Amazon Appstore production releases

Pushing a version tag such as `v1.2.3` starts `.github/workflows/publish-amazon-appstore.yml`. The workflow runs the strict mobile audit and typecheck, builds a production-signed APK with AdMob test ads explicitly disabled, and uploads it to the Amazon Appstore as a draft edit. Tag-triggered uploads are not submitted for review automatically; use the workflow's manual dispatch option when you intend to submit.

Configure these GitHub Actions secrets before tagging a release:

- `ANDROID_KEYSTORE_BASE64`
- `MYAPP_UPLOAD_STORE_PASSWORD`
- `MYAPP_UPLOAD_KEY_ALIAS`
- `MYAPP_UPLOAD_KEY_PASSWORD`
- `AMAZON_CLIENT_ID`
- `AMAZON_CLIENT_SECRET`

Set `AMAZON_APP_ID` as a repository secret or variable. The release job fails before building if Android signing secrets are incomplete, and only accepts `v`-prefixed tags that point to a commit on `main`.

## Android ads

The native Google Mobile Ads SDK is included in Android builds; it is not available in Expo Go. Google UMP consent is checked before ad requests. Development and EAS preview builds use Google test ads; production shows a labeled native ad at the end of the Tools list and, at most once every five minutes, an interstitial when returning from a tool after 90 seconds. The rewarded unit is configured but intentionally unused until a clear voluntary reward is defined.

The website's AdSense loader also blocks requests until a user explicitly allows advertising, and only enables ads on eligible content pages. The publisher authorization file is served from `https://kenyahub.me/app-ads.txt`. Keep the developer website in Google Play set to that domain so AdMob can verify it.
