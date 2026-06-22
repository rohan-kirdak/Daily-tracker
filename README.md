#  Daily Tracker — Premium Apple-Style Dashboard

A calm, minimal, and luxurious task tracker designed around Apple's Human Interface Guidelines (HIG) philosophy: **"Clarity, Deference, and Depth"**. Optimized for tracking learning progress, study goals, streaks, and achievements.

Designed to feel like Apple Fitness, Apple Health, and Apple Reminders integrated into a single premium web experience.

---

## ✨ Design Principles & Architecture

- **Clarity**: High-legibility typography using system font scales, vibrant interactive accents, and a clean OLED black background.
- **Deference**: Content is placed first. Cards are borderless and use glassmorphic layers (`backdrop-filter`) to integrate with the environment.
- **Depth**: Fluid micro-animations (Framer Motion) and three nested concentric progress rings create visual hierarchy and feedback.

---

## 🚀 Key Features

### 🔴 Concentric Activity Rings (Apple Fitness Style)
- **Outer Ring (Red/Pink)**: Today's daily task completion percentage.
- **Middle Ring (Lime Green)**: Weekly completion consistency (past 7 days tracking).
- **Inner Ring (Blue/Cyan)**: Monthly compilation consistency (past 30 days history).

### 🏆 Gamified Milestones & XP System
- **Level Progression**: Earn XP on task completions (20 XP), full-day streak completion bonuses (150 XP), and consecutive days (80 XP).
- **Unlocked Awards**: Dynamic Apple Fitness-style badges that unlock automatically based on your consistency, streak thresholds, and hours learned.

### 📝 Apple Reminders-Style Task Cards
- Fully responsive card structures that collapse and expand with smooth interactive transitions.
- **Tactile Touch Targets**: Minimum 44px height constraints on all interactive checkboxes and subtasks.
- **Inline Task Notes**: Collapse card elements to see a smart blue tag note preview, or expand to use a full 3-row notes editor.

### 📊 Performance Analytics & Heatmap
- Includes a clean 30-day activity completion heatmap.
- Tracks estimated learning hours and historical consistency scores.

### 📱 Adaptive Layouts (Responsive)
- **Desktop**: Segmented navigation controllers.
- **Mobile**: Sticky bottom navigation bar with Apple safe-area constraints for iOS.

---

## 🛠️ Tech Stack

- **Core**: [Next.js](https://nextjs.org/) (App Router) & [React](https://react.dev/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Animations**: [Framer Motion](https://www.framer.com/motion/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Audio Chime**: Web Audio API Synthesizer (custom Apple-style chime on goal completion)

---

## 📂 File Structure

```text
daily-tracker/
├── app/
│   ├── globals.css      # Custom font stacks, scrollbars, and Apple-glass styling
│   ├── layout.tsx       # Root layout, page metadata, and viewport parameters
│   └── page.tsx         # Page wrapper
├── components/
│   └── TrackerPage.tsx  # Redesigned Apple HIG tracker component (Rings, Checklist, Trends, Manage)
├── lib/
│   └── tasks.ts         # Pre-configured default tasks, helper classes, and streak calculations
├── public/
│   └── manifest.json    # Progressive Web App (PWA) configuration
├── deployment_guide.md  # Step-by-step deploy instructions
└── README.md            # Project documentation
```

---

## 💻 Local Setup & Development

1. **Clone the repository:**
   ```bash
   git clone https://github.com/rohan-kirdak/Daily-tracker.git
   cd daily-tracker
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Run local development server:**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your web browser.

4. **Run production compile check:**
   ```bash
   npm run build
   ```

---

## 🌐 Online Deployment

This project is configured for continuous deployment on **Vercel** via GitHub integrations.

For detailed steps, commands, and options on pushing commits and hosting online, refer to the [Deployment Guide](file:///c:/Users/rohan/Videos/Study/Coding/Project/daily-tracker/deployment_guide.md).
