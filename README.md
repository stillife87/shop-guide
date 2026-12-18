# Shop Guide: companion app for *Form in the Making*

A free web app that students install on their phone's home screen. It works on iPhone and Android, works without a signal once it has been opened, and needs no app store.

What's inside:

- **Checklists:** a dress check plus a pre-use checklist for every machine and material chapter (2 to 26)
- **Quizzes:** chapter quizzes with feedback, and safety-test practice (mixed questions, answers shown at the end)
- **Flashcards:** Key Terms from each chapter
- **Tools:** bandsaw blade picker, drill press speeds, mill speeds, metal lathe speeds and lever settings, wood lathe speed dial

Quiz scores and flashcard progress are saved only on each student's phone.

---

## Put it online with GitHub Pages (free, about 10 minutes)

1. **Create a free account** at github.com.
2. **Create a repository.** Click **+** (top right) → **New repository**. Name it `shop-guide`, choose **Public**, and click **Create repository**.
3. **Upload the files.** On the new repository page, click **uploading an existing file**. Open the unzipped `shop-guide` folder and drag **everything inside it** into the browser window: `index.html` must be at the top level, and the `data` and `icons` folders go in as folders. Click **Commit changes**.
4. **Turn on Pages.** Go to **Settings** → **Pages**. Under **Build and deployment**, set **Source** to **Deploy from a branch**, choose **main** and **/ (root)**, and click **Save**.
5. **Wait a minute or two**, then refresh the Pages settings. Your address appears at the top:
   `https://YOUR-USERNAME.github.io/shop-guide/`
6. **Test it on your phone** and install it:
   - **iPhone (Safari):** tap **Share** → **Add to Home Screen**.
   - **Android (Chrome):** tap **Install** when it's offered, or open the **⋮** menu → **Install app** / **Add to Home screen**.

### Getting it to students

- Make a QR code for the address and put it in the book, the syllabus and on the shop wall.
- Post the link in Blackboard.
- Students open it once with a signal. After that it works offline.

### Good to know

- On the free plan the repository is **public**, so anyone can see the files, including the quiz answers. That's fine for practice questions. Keep your real class safety test out of the app.
- GitHub Pages is free for non-commercial sites like this one.

---

## Updating the app

1. Edit the file on GitHub (open it, click the pencil icon, then **Commit changes**).
2. **Every time you change any file, also open `sw.js` and raise the version number** on the line `var VERSION = 'shop-guide-v1';` (to `v2`, `v3`, and so on). That tells phones to download the new files. Students see the update the next time they open the app with a signal, sometimes on the second open.

## Machines that need IDUS 331

Some machines can only be used by students who have finished IDUS 331. Before their checklist or speed tool opens, students see a check screen saying the app does not certify them. Their quizzes also carry a reminder. To change which machines this applies to, edit `window.CERTIFICATION` at the top of `data/chapters.js`:

- `chapters`: chapter numbers (now 8, 14, 15, 16, 17, 18 and 25)
- `tools`: speed tool pages (now `mill`, `metal-lathe` and `wood-lathe`)

Remember to raise the version number in `sw.js` afterward.

## Adding a chapter

Each chapter has its own file in `data/chapters/` (`ch01.js` to `ch26.js`). To change a chapter, edit its file. To add a new one, copy a chapter file, rename it, change the fields, then add a `<script>` line for it in `index.html` and its path to the file list in `sw.js`:

- `num`, `title`, `machine`
- `checklist`: groups of items, each with `text` and an optional `ref` (section number). Add `optional: true` for items students may mark N/A.
- `stopNote`: what to do if something goes wrong
- `terms`: the chapter's Key Terms
- `quiz`: each question has `q`, four `options`, `answer` (the position of the correct option, counting from 0), `why` (a short explanation), and `ref` (the section to read)

Keep chapter text out of the app. Explanations point students to a section instead, so the book stays necessary.

## Files

| File | What it is |
| --- | --- |
| `index.html` | The page shell and bottom tabs |
| `app.js` | All screens and calculators |
| `app.css` | Styles, including dark mode |
| `data/chapters.js` | The dress check shown on every machine checklist |
| `data/chapters/` | One file per chapter: checklist, key terms and quiz questions |
| `data/tools.js` | Blade and speed data from Chapters 2, 3, 15, 16 and 17 |
| `sw.js` | Offline support (raise the version after every change) |
| `manifest.webmanifest` | App name, colors and icons for the home screen |
| `icons/` | Home-screen icons |
| `drawings/` | Machine drawings from the book, shown at the top of each chapter's checklist, quiz and flashcards |
| `data/drawings.js` | Which drawing goes with which chapter, with its caption |
| `fonts/` | ShopDraft Bold and ShopDraft Hatched Bold, the cover lettering (used for titles and big numbers only) |
