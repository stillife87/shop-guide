/*
  Chapter content for the app.
  Each chapter lives in its own file in data/chapters/ (ch01.js ... ch26.js).
  To add or change a chapter, edit that file. To add a new one, copy a chapter file,
  change the fields, and add a <script> line for it in index.html and its path in sw.js.
  - checklist: groups of items. Mark an item optional: true if students can mark it N/A.
  - terms: Key Terms from the chapter.
  - quiz: answer is the index (0-based) of the correct option. ref points students back to the book.
  Keep chapter text out of the app: questions and explanations point to sections instead.
*/
window.GENERAL_CHECK = {
  title: 'Dress check (every machine)',
  ref: 'Ch. 1',
  items: [
    'Approved safety glasses on',
    'Closed-toe shoes',
    'No gloves on power-driven machinery',
    'Long hair tied back',
    'Sleeves rolled above the elbows, loose clothing fastened, hoodie strings tucked in or removed',
    'Hazardous jewelry and accessories removed'
  ]
};

/*
  Machines that need the advanced course. Students see a certification check
  before these checklists and speed tools. Edit the lists to add or remove machines.
  chapters: chapter numbers. tools: tool pages (bandsaw, drill, mill, metal-lathe, wood-lathe).
*/
window.CERTIFICATION = {
  course: 'IDUS 331',
  chapters: [8, 14, 15, 16, 17, 18, 25],
  tools: ['mill', 'metal-lathe', 'wood-lathe']
};

window.CHAPTERS = window.CHAPTERS || [];
