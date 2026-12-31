/* THE NINTH LAYER: SENSES. A close view of the head: brain, eyes, nose passage, tongue and the left inner ear. The ear parts and their texts are used by hear.js and dizzy.js too.
   Facts and sources: notes/hear.md and notes/dizzy.md */
(function () {
  'use strict';
  const both = c => ({ m: c, f: Object.assign({}, c, { at: [c.at[0], c.at[1] - 54, c.at[2] + 13] }) });
  BX.layer({
    id: 'senses', name: 'Senses', sub: 'See, hear, smell, taste', sw: 'radial-gradient(circle at 50% 50%, #14110f 0 18%, #7a4b28 19% 42%, #fdfbf7 44% 100%)',
    intro: 'Your eyes, ears, nose, tongue and skin find out about the world and tell your brain.',
    files: ['brain', 'lungs', 'digestion', 'ear'],
    only: /^brain\/(brainL|brainR|cerebellum|stem|optic|eye_white|iris|pupil|cornea)$|^lungs\/nasal$|^digestion\/tongue$|^ear\/(eardrum|drumrim|hammer|anvil|stirrup|cochlea|canals|levelloop|earnerve)$/,
    home: both({ at: [0, 1598, 0], tall: 270, wide: 230, from: [.62, .1, 1] }),
    parts: {
      outerear: ['Outer ear', 'Your outer ear catches sounds and leads them into your ear canal.', 'It is made of bendy cartilage, so you can fold it and it springs back.'],
      earcanal: ['Ear canal', 'This short tunnel leads sounds to your eardrum.', 'It makes ear wax, which helps to keep dirt out. Never poke anything into it!'],
      eardrum: ['Eardrum', 'Your eardrum is a thin sheet, stretched tight like a drum. It wobbles when a sound hits it.', 'It is only about one centimetre across.'],
      hammer: ['Hammer', 'The hammer is the first of three tiny bones. It is joined to your eardrum and wobbles with it.', 'Its other name is the malleus.'],
      anvil: ['Anvil', 'The anvil is the middle one of the three tiny bones. It passes the wobble from the hammer to the stirrup.', 'Its other name is the incus.'],
      stirrup: ['Stirrup', 'The stirrup passes the wobble on to the liquid in your inner ear.', 'It is the smallest bone in your whole body, only about 3 millimetres tall.'],
      cochlea: ['Cochlea', 'This curly tube is full of liquid and lined with tiny hair cells. They turn sounds into signals for your brain.', 'Its name comes from an old word for snail shell.'],
      canals: ['Balance loops', 'These three tiny loops are full of liquid. They tell your brain when your head turns, nods or tilts.', 'They help you keep your balance.'],
      flap: ['Soft flap', 'When you turn, the liquid in the loop pushes this soft flap over. That tells your brain that you are turning.', 'Its proper name is the cupula.'],
      earnerve: ['Hearing and balance nerve', 'This nerve carries signals from your ear to your brain. One part is for hearing and one part is for balance.', 'You have one on each side.']
    },
    same: [[/^drumrim$/, 'eardrum'], [/^levelloop$/, 'canals']]
  });
})();
