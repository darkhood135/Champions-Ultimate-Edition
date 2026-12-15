/* =====================================================================
   DOMAINS — named domains that Champions create (see the Catechism's
   Domain section, catechism.html#domain). Used for the tooltip on a
   quoted domain name in ability text.
   source: roster slug of the Champion; abilities: the abilities that
   create it; size: its area; desc: one line on what it does.
   Written 2026-12-14 from the abilities below.
   ===================================================================== */
window.DOMAINS = {
  'Dark Influence': { source: 'lord-voldemort', abilities: ['Enveloped in Darkness'], size: '5x5', desc: 'Moves with Voldemort. Enemies inside get -15% SPD, DEF and RES and lose 50 EN and 5 STA per turn. Ends early once no one has "Horcrux".' },
  'Darkforce Dimension': { source: 'cloak', abilities: ['Darkness Unleashed', 'Light in the Darkness'], size: '7x7', desc: 'Cloak\'s darkness: depending on the ability, enemies inside take more damage or allies inside are empowered. Merges with Dagger\'s "Lightforce Dimension" where they overlap.' },
  'Lightforce Dimension': { source: 'dagger', abilities: ['Light Unleashed', 'Darkness in the Light'], size: '7x7', desc: 'Dagger\'s light: depending on the ability, allies inside take less damage or enemies inside lose ATK and MAG. Merges with Cloak\'s "Darkforce Dimension" where they overlap.' },
  'Raging Thunderstorm': { source: 'thor', abilities: ['Wrath of Thunder'], size: '5x5', desc: 'Forms one turn after casting. Strikes a random enemy inside twice per turn and inflicts "Shock".' },
  'WARNING': { source: 'curly', abilities: ['Blazing Omen'], size: '9x9', desc: 'Allies inside take 15% less damage; enemies inside take 15% more.' }
};
