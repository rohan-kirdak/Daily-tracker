# 🚀 How to Deploy Your Daily Tracker Using GitHub & Vercel

Follow this step-by-step guide to host your premium Daily Tracker dashboard online for free. We use **Vercel** because it is created by Next.js creators, supports continuous integration (push-to-deploy), and takes less than 2 minutes to configure.

---

## 📦 Step 1: Initialize Git and Commit Your Code

If you haven't initialized a Git repository in this folder yet, run the following commands in your terminal (PowerShell or Command Prompt):

1. **Initialize Git repository:**
   ```bash
   git init
   ```

2. **Add all files to stage:**
   ```bash
   git add .
   ```

3. **Create the initial commit:**
   ```bash
   git commit -m "feat: Apple-style dashboard redesign & responsive optimizations"
   ```

---

## 🐙 Step 2: Push Your Code to GitHub

1. Open your browser and go to [GitHub](https://github.com). Sign in or sign up.
2. In the top-right corner, click the **`+`** icon and select **New repository**.
3. Configure your repository:
   - **Repository name:** `daily-tracker`
   - **Public/Private:** Choose **Private** (if you want to keep your tracker code private) or **Public** (anyone can see it).
   - Leave "Add a README", "Add .gitignore", and "Choose a license" **unchecked** (we already have these files).
   - Click **Create repository**.
4. GitHub will show you a page with setup instructions. Under the section **"…or push an existing repository from the command line"**, copy and run these commands in your project directory:
   ```bash
   # Rename the default branch to 'main'
   git branch -M main

   # Link your local project to your new GitHub repository (replace with your URL)
   git remote add origin https://github.com/YOUR_GITHUB_USERNAME/daily-tracker.git

   # Push your code to GitHub
   git push -u origin main
   ```

---

## ⚡ Step 3: Connect and Deploy on Vercel

Once your code is on GitHub, Vercel will automatically build and serve it.

1. Go to [Vercel](https://vercel.com) and click **Sign Up** (or Log In).
2. Choose **Continue with GitHub** to authenticate.
3. Once logged in to the Vercel Dashboard, click **Add New...** in the top-right, then select **Project**.
4. You will see a list of your GitHub repositories under **"Import Git Repository"**. Find `daily-tracker` and click **Import**.
5. In the configuration settings page:
   - **Project Name:** Keep it as `daily-tracker` (or customize it).
   - **Framework Preset:** Vercel automatically detects **Next.js** and configures everything.
   - **Root Directory:** Keep `./` (default).
   - **Environment Variables:** No variables are needed for this project.
6. Click the blue **Deploy** button.
7. Vercel will build your application (takes about 30–60 seconds). Once complete, you'll see a confetti celebration and a screenshot of your app!
8. Click on the preview image or the generated URL (e.g. `https://daily-tracker-three.vercel.app`) to open your live dashboard on your phone, tablet, or PC.

---

## 🔄 Step 4: Automatic Continuous Deployment (Push-to-Deploy)

Now that GitHub is linked to Vercel, every time you make changes locally and push them:
```bash
git add .
git commit -m "updated tasks list details"
git push origin main
```
Vercel will detect the push, build the new code in the background, and update your live site automatically in seconds. There's no need to deploy manually ever again!
