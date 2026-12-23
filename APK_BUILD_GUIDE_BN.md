# ফোন থেকেই MISKAT WIRE Android APK বিল্ড করার গাইড

AI Studio থেকে GitHub-এ সহজেই Push করার জন্য ওয়ার্কফ্লো ফাইলটি `apk-build/build-android-apk.yml` ফোল্ডারে রাখা হয়েছে (কারণ `.github/workflows/` ফোল্ডার থাকলে GitHub OAuth পুশ আটকে দেয়)।

## ধাপ ১: GitHub-এ Push করুন
1. চ্যাটের **GitHub** বাটনে চাপ দিন এবং **`Push changes to GitHub`** চাপুন।

## ধাপ ২: GitHub-এ ওয়ার্কফ্লো চালু করুন (একবারই করতে হবে)
1. ফোনের Chrome-এ আপনার GitHub রিপোজিটরি (`Mishkat-wire-`) খুলুন।
2. **`apk-build/build-android-apk.yml`** ফাইলটি ওপেন করে পুরো লেখাটি **Copy** করুন।
3. রিপোজিটরির মেইন পেজে ফিরে গিয়ে **Add file → Create new file** চাপুন।
4. ফাইলের নাম লিখুন: **`.github/workflows/build-android-apk.yml`**
5. কপি করা লেখাটি পেস্ট করে সবুজ **Commit changes** বাটনে চাপুন।

## ধাপ ৩: APK বিল্ড ও ডাউনলোড করুন
1. GitHub রিপোজিটরিতে **Actions** ট্যাবে যান। *(মোবাইলে না দেখালে `⋮` → `Desktop site` অন করুন।)*
2. **`Build MISKAT WIRE Android APK`** → **`Run workflow`** চাপুন।
3. `server_url` বক্সে আপনার **Publish করা লাইভ URL** পেস্ট করে রান করুন।
4. ৪–৮ মিনিট পর বিল্ড শেষ হলে **Artifacts** থেকে **`MISKAT-WIRE-APK`** ডাউনলোড করুন, Extract করুন এবং **`MISKAT-WIRE.apk`** ইনস্টল করুন।
