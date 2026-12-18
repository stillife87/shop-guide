/* Chapter 3: The Bandsaw. Built from the book; edit freely. */
(window.CHAPTERS = window.CHAPTERS || []).push({
    num: 3,
    title: 'The Bandsaw',
    machine: 'Bandsaw',
    checklist: [
      {
        title: 'Before you start',
        items: [
          { text: 'Upper and lower doors closed, all guards in place', ref: '§3.1' },
          { text: 'Installed blade checked: wide enough for the cut, narrow enough for the tightest curve, and in good condition', ref: '§3.4' },
          { text: 'Blade guard set about 1/4" above the stock, with the machine stopped', ref: '§3.1' },
          { text: 'Cut planned, with relief cuts and turning holes marked', ref: '§3.3' },
          { text: 'Push stick within reach', ref: '§3.1' },
          { text: 'Resaw or special setup approved by an instructor/monitor', ref: '§3.5', optional: true }
        ]
      },
      {
        title: 'While cutting',
        items: [
          { text: 'Saw at full speed before the stock touches the blade', ref: '§3.1' },
          { text: 'Fingers at least 3" from the blade throughout the cut', ref: '§3.2.1' }
        ]
      },
      {
        title: 'When you finish',
        items: [
          { text: 'Power off and blade fully stopped before leaving the machine', ref: '§3.2.5' }
        ]
      }
    ],
    stopNote: 'Stock binds, a clicking sound, or a broken blade: shut off the power, stand clear and tell an instructor/monitor. See §3.7.',
    terms: [
      { term: 'Blade guard', def: 'The adjustable guard above the table that covers the exposed blade. It is set about 1/4" above the stock.' },
      { term: 'Blade width', def: 'The distance from the tip of the teeth to the back edge of the blade.' },
      { term: 'Kerf', def: 'The slot of material removed by the blade as it cuts.' },
      { term: 'Margin of safety', def: 'The minimum distance between the operator’s hands and fingers and the blade. It is 3" for the bandsaw.' },
      { term: 'Minimum turning radius', def: 'The radius of the smallest curve a blade can cut without twisting or binding.' },
      { term: 'Push stick', def: 'A tool used to guide stock or clear scrap so your hands stay away from the blade.' },
      { term: 'Relief cut', def: 'A straight cut made into the waste area so a curve can be cut without twisting the blade.' },
      { term: 'Resaw jig', def: 'A fence clamped to the table that supports the board on edge during resawing.' },
      { term: 'Resawing', def: 'Cutting a board through its thickness to make thinner boards.' },
      { term: 'Turning hole', def: 'A hole drilled at a tight inside corner so the blade has room to turn.' },
      { term: 'V-block', def: 'A jig with a V-shaped groove that holds round or irregular stock steady during a cut.' }
    ],
    quiz: [
      {
        q: 'How should the bandsaw blade guard be set before a cut?',
        options: [
          'About 1/4" above the stock, with the machine stopped',
          'About 1/4" above the stock, with the saw running so you can see the blade',
          'As high as it goes, so the stock fits easily',
          'Touching the top of the stock'
        ],
        answer: 0,
        why: 'A low guard leaves very little blade exposed, and you set it only when the saw is stopped.',
        ref: '§3.1'
      },
      {
        q: 'What is the margin of safety on the bandsaw?',
        options: ['1"', '2"', '3"', '6"'],
        answer: 2,
        why: 'Fingers stay at least 3" from the blade for the whole cut.',
        ref: '§3.2.1'
      },
      {
        q: 'A cut will bring your fingers closer than the margin of safety. What do you do?',
        options: [
          'Slow the feed and keep going carefully',
          'Switch to a push stick or a guide',
          'Finish the cut while the blade coasts to a stop',
          'Hold the stock by its far end'
        ],
        answer: 1,
        why: 'A push stick or guide does the work inside the margin so your fingers don’t have to.',
        ref: '§3.2.1'
      },
      {
        q: 'What is the most common cause of a broken bandsaw blade?',
        options: [
          'Cutting too slowly',
          'Running the saw too long',
          'Twisting or binding the blade',
          'Cutting softwood'
        ],
        answer: 2,
        why: 'Forcing the blade into a curve tighter than it can follow twists and binds it. Plan the cut instead.',
        ref: '§3.2.4'
      },
      {
        q: 'Why should you never cut while the blade is coasting to a stop?',
        options: [
          'It dulls the blade faster',
          'The blade slows unevenly and can grab or twist in the work',
          'It leaves a rough edge that needs sanding',
          'The motor can overheat'
        ],
        answer: 1,
        why: 'Every cut is made at full speed under power.',
        ref: '§3.2.2'
      },
      {
        q: 'Your design’s tightest curve has a 3" radius. Which blade should you use?',
        options: ['1/2" blade', '3/8" blade', '1/4" blade', 'None of the shop’s blades can cut it'],
        answer: 1,
        why: 'Both the 3/8" (2" minimum radius) and 1/4" (1") can cut it. The 1/2" can’t (5"). Pick the widest blade that works: 3/8".',
        ref: '§3.4'
      },
      {
        q: 'What is the smallest full circle the 1/4" blade can cut?',
        options: ['1" diameter', '2" diameter', '4" diameter', '1/2" diameter'],
        answer: 1,
        why: 'The smallest circle is twice the turning radius. The 1/4" blade’s radius is 1", so 2" across.',
        ref: '§3.4.1'
      },
      {
        q: 'Your stock binds on the blade partway through a cut. What should you do?',
        options: [
          'Back the stock out slowly while the saw runs',
          'Push harder to finish the cut',
          'Shut off the power and wait until the blade stops; don’t back the stock out',
          'Twist the stock to free the blade'
        ],
        answer: 2,
        why: 'Backing out under power can twist the blade or pull it off its guides.',
        ref: '§3.7'
      },
      {
        q: 'You hear a clicking sound while cutting. What does it likely mean?',
        options: [
          'The blade may be cracked. Turn the machine off at once and tell an instructor/monitor',
          'The blade needs oil. Finish the cut, then report it',
          'The stock has a knot. Keep cutting',
          'Normal blade noise. No action needed'
        ],
        answer: 0,
        why: 'A cracked blade can snap without more warning. Treat clicking as a reason to stop right away.',
        ref: '§3.7'
      },
      {
        q: 'When resawing, how is the board placed?',
        options: [
          'Jointed edge against the jig, planed face down',
          'Planed face against the jig, jointed edge down on the table',
          'Either way, as long as the jig is clamped',
          'Flat on the table with no jig'
        ],
        answer: 1,
        why: 'The planed face and jointed edge are the flat reference surfaces that keep a tall board stable.',
        ref: '§3.5.1'
      },
      {
        q: 'Who must approve a resaw setup, and when?',
        options: [
          'Nobody, if you’ve resawed before',
          'Another student, before you cut',
          'An instructor/monitor, before the machine is turned on',
          'An instructor/monitor, after the first cut'
        ],
        answer: 2,
        why: 'Every resaw setup is checked before the saw starts.',
        ref: '§3.5'
      },
      {
        q: 'You need to cut a dowel on the bandsaw. What is required?',
        options: [
          'A firm grip with both hands',
          'A V-block or another approved jig',
          'The 1/4" blade',
          'A slower blade speed'
        ],
        answer: 1,
        why: 'Round stock can roll and pull your hand toward the blade. The V-block cradles it.',
        ref: '§3.6'
      },
      {
        q: 'How do you clear scrap from the bandsaw table?',
        options: [
          'Brush it away with your hand while the saw runs',
          'Blow it off with compressed air',
          'Use a push stick, never your hands',
          'Leave it until the end of class'
        ],
        answer: 2,
        why: 'Scrap tends to rest right next to the blade.',
        ref: '§3.2.3'
      },
      {
        q: 'A curve is tighter than a 1" radius. Which of these is NOT an acceptable option?',
        options: [
          'Make relief cuts to the layout line',
          'Drill turning holes at tight inside corners',
          'Use the scroll saw instead',
          'Force the 1/4" blade around the curve slowly'
        ],
        answer: 3,
        why: 'Forcing a blade past its minimum radius makes it twist, bind, overheat and possibly break.',
        ref: '§3.4.3'
      },
      {
        q: 'Who may change a bandsaw blade?',
        options: [
          'Any student who has passed the safety test',
          'Shop technicians, or others with instructor/monitor approval',
          'Whoever is using the saw next',
          'Anyone, as long as the saw is switched off'
        ],
        answer: 1,
        why: 'Power is disconnected first, and the tension, tracking and guides are reset for the new width.',
        ref: '§3.4.5'
      }
    ]
  });
