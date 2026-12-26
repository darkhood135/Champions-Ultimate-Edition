# Catechism Digest — statuses & mechanics quick-reference

Fast lookup for the Critique lane. Read this instead of grepping/reading `catechism.html` (1,500+ lines). Format: `Name (Tier) — effect`.

**Maintenance:** add a line here whenever a new status or mechanic is added to the Catechism.

## Buffs (positive)
- **Indestructible** (Mythic) — cannot die.
- **Impenetrable** (Mythic) — cannot receive damage.
- **Overdrive** (Mythic) — ignores cooldowns (cooldowns still reset on use).
- **Last Call** (Legendary) — cannot die unless an attack dealt (or would have dealt) more than 18% of MAX HP. Uses current MAX HP, so Intoxication lowers the threshold. Femme Soule (Last Call ULT).
- **Invisible** (Legendary) — untargetable AND unseen by enemies (does NOT break on attacking — the upgraded Stealth).
- **Stealth** (Epic) — untargetable by enemies; expires one stack at a time on attacking.
- **Rule Reinforcement** (Epic) — strengthens a certain Champion's unique Basic; consumed when that Basic is used (only the Basic consumes it). Femme Soule.
- **Bloodlust** (Epic) — attacks inflict Bleed 2t; Bleed damage lifesteals 20%.
- **Confidence** (Rare) — +20% ACC, +10% ATK & MAG.
- **Determination** (Rare, stackable) — +2 MAX STA; excess STA kept after expiry.
- **Pinpoint** (Rare) — next ability guaranteed crit; expires on use (one stack).
- **Excitement** (Rare) — the unique Basic can be used a second time this turn; expires on that second use. Femme Soule.
- **Efficiency** (Rare) — moving costs half the STA (1 STA per 2 panels). Black Panther (On The Prowl).
- **Overflow** (Rare) — +30 MAX EN; excess EN kept after expiry.
- **Dark Vessel** (Rare) — next attack inflicts Darkness 2t; expires on use.
- **Energy Barrier** / **Shield Charm** (Rare) — negates next received attack; expires on negating.
- **Light** (Rare) — receives +20% healing (incl. REGEN).
- **Anger** (Uncommon) — +10% ATK & MAG.
- **Might** (Uncommon) — +15% ATK.
- **Technique** (Uncommon) — +15% MAG.
- **Focus** (Uncommon) — +20% ACC.
- **Armor** (Uncommon) — +15% DEF.
- **Shield** (Uncommon) — +15% RES.
- **Focused Power** (Rare, stackable) — next special deals +20% damage per stack (not basics); all stacks expire on activation. Shadow (Chaos Boost / Chaos Surge).
- **Acceleration** (Uncommon) — +8% SPD. Sonic (Gotta Go Fast).
- **Regeneration** (Uncommon) — restores 4% HP/turn.
- **Kinetic Energy** (Uncommon, stackable) — next Melee special or Melee ULTIMATUM deals +3% damage per stack (not basics); all stacks expire on activation, even on a miss. Each stack keeps its own timer, no cap. Removing or stealing it takes 10 stacks at a time as 1 buff (Black Cat, Cloak, Cyborg, Vibranium Spear). Black Panther.
- **Mounting Rage** (Common, stackable) — +3% ATK & MAG per stack; each stack keeps its own timer (standard for stackable statuses). The Hulk's Core adds +3% DR per stack (cap 45%) — that DR is on the Core, not the status, so stealing stacks grants only ATK/MAG.
- **Overhealth** (mechanic) — temporary bonus HP above max; time-limited; not healable once depleted.

## Hard/soft CC & control (negative)
- **Brainwash** (Mythic) — all actions randomized (ability/target), within resource limits; can hit allies or enemies.
- **Thirst for Alcohol** (Mythic) — on its first active turn, consumes all STA and repositions the holder within 1 panel of a Bar Counter (the inflictor's takes priority); then cannot move. Expires if no Bar Counter is on the battlefield. Femme Soule (New Round).
- **Stolen Soul** (Mythic) — +10% ATK & MAG for the inflictor; cannot be resurrected while it lasts (Deathbound rules; Deathbound-immune units can't get it). Femme Soule (Drunk core, on final blows, 5t).
- **Deathbound** (Mythic) — cannot be resurrected; stays on defeated units; a resurrection attempt is cancelled but still spends its resources. Units immune to Deathbound (The Shape) can't be inflicted with it.
- **Imperius Curse** (Mythic) — target joins inflictor's team for the duration (full control of its resources/abilities).
- **Horcrux** (Legendary, non-stackable) — NEGATIVE status (inflicted). While active, the INFLICTOR cannot be defeated by any means (incl. Instant Defeat and HP costs) but still takes damage; the carrier is unaffected. Ends when its carrier is defeated. Removed by any cleanse, incl. from the carrier's own allies (Dark Seal absorbs a cleanse first). One per unit, but several carriers can exist at once; carriers can be Champions or summons (Nagini). Voldemort only.
- **Stun** (Legendary) — cannot move or act.
- **Timebound** (Legendary) — cannot move or act (tag: Stun). Shadow (Unbound Chaos Control).
- **Chaos Control** (Legendary) — −50% SPD, −25% ACC, movement costs 2 STA per panel. Shadow.
- **Predator's Prey** (Legendary) — the INFLICTOR deals +30% damage to the carrier (only the inflictor benefits). The Shape.
- **Constraint** (Legendary) — cannot move or act.
- **Duel** (Legendary) — can only target others inflicted with Duel. Self-only abilities stay usable, but the holder cannot buff allies (ruled 2026-12-11, Femme Soule critique).
- **Intoxication** (Legendary, stackable to 80) — −1% ACC and −200 MAX HP per stack (current HP trimmed to fit; MAX HP floor 200). The MAX HP loss is not damage: it can't defeat the holder and triggers nothing that reacts to damage/attacks (ruled 2026-12-11). Femme Soule's fuel (transforms at 35, or 30) and her main affliction. Tag: **MAX HP Down** (Affliction; coined 2026-12-11).
- **Frozen** (Legendary) — cannot act until hit (that hit is a guaranteed crit; ends the effect).
- **Cruciatus Curse** (Legendary) — 50%/turn unable to act; −8% MAX HP per turn active.
- **Spider's Web** (Epic) — cannot act until an attack is received (ends it).
- **Dark Seal** (Epic, stackable) — does nothing until the holder's negative statuses are cleansed; then one Dark Seal stack is removed instead and the others are kept (cleanse-shield, e.g. protects Horcrux).
- **Coercion** (Epic) — transforms into Brainwash 2t on natural expiry unless cleansed.
- **Paralyze** (Rare) — 50%/turn unable to act.
- **Retribution** (Rare) — the afflicted can only target the inflictor; nullified if the carrier has no ability it can use on the inflictor at all (e.g. only melee vs an airborne inflictor; added 2026-11-14).
- **Vibranium Mark** (Rare) — −10% EVA; disables Stealth & Invisible, but does NOT count as Tracker (Batgirl's Tracker bonuses ignore it). Tag: EVA Down. Black Panther (Vibranium Spear), The Winter Soldier (Wolf's Pounce).
- **Predictable** (Epic) — the INFLICTOR gains +30% EVA against every ability the carrier uses on them (incl. area/line abilities that include them). Sonic (Finger Wag).
- **Impediment Jinx** (Rare) — next ability nullified (still costs resources); expires on use.
- **Taunt** (Common) — redirects enemy attacks within 6 panels to self.
- **Tracker** (Uncommon) — disables Stealth & Invisible.

## Debuffs (stat/damage)
- **Vulnerable** (Epic) — −40% DEF & RES.
- **Terrify** (Epic) — −20% DEF, RES & EVA.
- **Darkness** (Epic) — +10% damage taken (after defenses); −2 range (min 1).
- **Deep Wound** (Epic) — cannot receive healing (incl. REGEN).
- **Blindness** (Rare) — −30% ACC; −4 range (min 1).
- **Deep Bruise** (Rare) — −30% DEF.
- **Sharp Sting** (Rare) — −30% RES.
- **Disorient** (Rare) — −25% ACC.
- **Bruise** (Uncommon) — −15% DEF.
- **Anxiety** (Uncommon, stackable) — −10% ACC & DEF.
- **Sting** (Uncommon) — −15% RES.

## Damage-over-time
- **Bleed** (Uncommon) — 40% ATK/turn, +10%/turn up to +100% (inflictor's stat).
- **Shock** (Uncommon) — 50% MAG/turn; 10%/turn to become Paralyze 1t.
- **Burn** (Uncommon) — 80% MAG/turn; ends if hit by Frozen (+80% MAG burst).
- **Whiplash** (Uncommon, stackable) — 60% ATK/turn (inflictor's stat). The Flash (Accelerate, Exposing Relocation).
- **Frost** (Uncommon) — 80% MAG/turn; ends if hit by Burn/Incinerate (+50% MAG burst).
- **Poison** (Uncommon) — 40% MAG + 40% ATK/turn.
- **Web** (Uncommon) — converts to Spider's Web at 50+ stacks.
- **Webification** (Rare) — attacks inflict 5 Web/4t.
> Note: "Incinerate" is referenced (Frost/Burn interactions, Curly's core) but has no own row in the main status table — treat as a stronger Burn variant; confirm if it needs its own entry.

## Core mechanics (one-liners)
- **One of each character per team** (Catechism `#team-building`; ruled 2026-10-25) — Champions sharing a real name (`data-realname`) can't be on the same team (one Goku of any form, one Vegeta); same base name + different real name is fine (Peter & Miles). Team building only — in-battle copies (Champion Mimic, Stolen Power) are exempt.
- **Turn structure reminder** — in Standard Battles a Champion can use as many abilities per turn as resources/cooldowns allow (not one action per turn); abilities start battle at normal CD −2 (min 0).
- **Active / Inert** — a status is active (working, timer ticks) or inert (frozen, does nothing, timer paused until made active). Cyborg is the reference.
- **Precise** — vs a *blocking* target: breaks the block, auto-crit, ignores the block's 1.5× multiplier. Vs a non-blocking target: resolves as a normal hit (no guaranteed crit).
- **Piercing** — passes through obstacles and enemies in a line (can hit multiple targets).
- **Auto-Block** (Catechism, Blocking; added 2026-11-14; tag Auto-Block, Mitigation) — passive chance to block one received ability: DEF/RES ×1.5 vs that ability only, no inactivity, turn not ended; each ability rolls separately; Precise breaks it (no multiplier, auto-crit). Ref: Super Sonic's Golden Guardian of Nature (50%).
- **Chaos Emerald** (item, Trinket) — Sonic generates 1 per 3 turns (not while transformed); stacks to 7 per inventory (default item cap is 3); team cap 7; can't be stolen into a team already at 7; returns to the first owner if he damages the thief. Super Sonic needs 7 team-wide and destroys them all. Item tag **Ability Fuel** (items.html Utility; coined 2026-11-14) = an item that does nothing alone and is consumed or counted by certain Champions' kits.
- **Block** — inactive until next turn; DEF/RES ×1.5 vs incoming; first-action-only; ends the turn. Precise attacks break it.
- **Standby** — reactionary state ("stands by for the remainder of the turn") holding a triggered effect (intercept / ally-save / counter); exit condition set by the granting ability.
- **Endurance** (formerly "Last Stand"; Catechism `#endurance`) — survive an otherwise-fatal blow at 1 HP (or stated value); per-source activation condition + usage limit; NOT roster-wide (only units whose kit grants it). "Ignores endurance" = bypasses it. ≠ Indestructible/Horcrux (cannot die for a duration / while active) ≠ Revival (returns after defeat).
- **Death Prevention** (tag) — unit cannot die/be defeated for a duration or while a condition holds (Indestructible; Horcrux for its inflictor). Beats Instant Defeat outright. ≠ Endurance (one survived fatal blow at 1 HP), ≠ Revival, ≠ Impenetrable (cannot be damaged → Damage Reduction, though it also blocks Instant Defeat). Holders: Anya, Captain America, Deadpool, Lord Voldemort, Wolverine.
- **Instant Defeat** (Catechism `#instant-defeat`) — "Defeats the target" = defeated regardless of HP. FAILS vs Impenetrable (can't be damaged → can't be defeated), Indestructible, or a Horcrux-protected inflictor. Endurance still triggers unless the ability says "Ignores endurance". Revival still works unless Deathbound. On-defeat triggers fire normally. Ref: Voldemort's Avada Kedavra (its "Horcrux carrier survives at 1 HP and loses the status" clause is kit-specific). Also FAILS vs a Boss or a Mini-Boss (ruled 2026-12-25; see Enemies).
- **Stat boosts are additive** unless stated otherwise (e.g. +15% REGEN on 5% REGEN = 20%). Catechism: Stat Calculations.
- **Guaranteed to land** (Catechism `#guaranteed-to-land`) — cannot miss or be evaded (ignores ACC/EVA and evasion effects); NOT stopped by attack negation (Energy Barrier, Shield Charm, block negation). Only an effect that explicitly works against guaranteed hits still works (Frieza's Hurt for the First Time, 20% below 50% HP; The Hulk's Immeasurable Resistance nullifies the first ULTIMATUM received even if guaranteed). **Hit priority** (ruled 2026-11-11): evasion < guaranteed to land < explicit guaranteed-hit evasion/nullify (Frieza, The Flash's Scarlet Speedster 35%, Hulk) < Standby rescues (a Standby that saves an ally, e.g. Soaring Save, Respond and Rescue), which stop guaranteed hits even if unstated. ≠ guaranteed crit (Pinpoint, Precise vs block). Tag: **Guaranteed Hit** (Offense; coined 2026-11-11) — holders The Flash (Speed Blitz), Iron Man (Self-Destructing Suit), Goku (Super Saiyan) (Immeasurable Impact), Lord Voldemort (Avada Kedavra). Defensive "evade guaranteed hits" effects are not tagged. Ref: Avada Kedavra.
- **Transformation** — MAX HP gains also raise current HP; on detransforming current HP is only lowered if it exceeds base MAX HP (ruled 2026-11-15). Transformed abilities don't inherit base cooldowns; every time the Champion transforms they start at normal CD −2 (min 0), like battle start, unless the kit says otherwise. Full parallel kit; abilities use the verb "Transforms"; base must be slotted; Leader & Synergies are shared and do NOT transform; passives DO transform (except synergy-granted ones); exactly one transformation per champion; trigger may be ability-activated or an automatic passive condition (e.g. Goku SS below 20% HP, Frieza below 10%).
- **Summoner Bonds** (added 2026-12-13) — The Summoner's Bond with a Champion runs Bond Rank 0–5, earned by story progression (main/event story), one Bond Story per rank; no types. The Summoner's synergies are the only Bond-locked synergies (exception to "synergies need no unlocking"): a whole synergy or single abilities in it unlock at a set rank, both halves together; shown as a light-green **Bond Rank #** badge beside the synergy or ability name (fixed colour, never palette-tinted). Ranked modes (Death Battle, Competitive Clash) treat every Bond as Rank 5. First lock: Pukey Kiss (My Darling, Femme Soule) at Bond Rank 5. Dynamic Stories = written synergy scenes, no battle effect.
- **Mounting** (Hover Pod ref) — summoner rides/dismounts at will; no melee while mounted; movement spends the mount's STA first; rider is airborne and can't be grounded; mount may redirect a % of damage aimed at the rider; mount can't be healed/buffed; has its own HP/STA/duration.
- **Domain** — an N×N area centered on a unit or panel applying ongoing effects to units inside for a duration. Every domain must state FIXED or MOVES WITH SOURCE: Voldemort's Dark Influence moves; Thor's Raging Thunderstorm fixed (centered where Thor stands when it forms, 1 turn after cast); Curly's WARNING fixed (centered on Curly at cast). Continuous modifiers apply while inside; recurring effects tick end of turn; domains stack by default (Cloak/Dagger merge). Invisible/Stealth do NOT protect.
- **Persistent** — a kit-declared amplifier; a persistent effect only leaves via duration elapse or removal BY ITS SOURCE; enemy cleanse/nullify/steal can't touch it. It still expires by its own text: a persistent Stealth is used up by attacking (Black Panther's Subtle Step).
- **Cooldown-ignore** (Deadpool) — spend 6% HP per remaining CD turn to use an on-CD ability; Overdrive bypasses the cost; cooldowns still reset on use.
- **Elevation Bypass** — ignores elevation for movement (full variant also for targeting: melee can reach other tiers / airborne).
- **Usable summons** (Catechism Use action; added 2026-12-11) — a summon whose kit says so can be Used like a battlefield interactable; the kit sets who, how often and the effect. Ref: Bar Counter (allies only, once per ally per 3 turns; Femme's Use removes it at no cost).
- **Guaranteed hits vs half obstacles** (ruled 2026-12-11) — guaranteed-to-land abilities ignore the half-obstacle ACC cut and similar cuts (Bar Counter).
- **Taunt + Retribution** — Retribution takes precedence at any range (overrides Taunt's 6-panel rule) for the afflicted enemy; Taunt still applies to all other enemies.
- **Stealth overrides taunting statuses** (Catechism `#stealth-overrides-taunts`; ruled 2026-12-26) — while a Champion cannot be targeted (Stealth, Invisible, Off-Field), their Taunt and any Retribution they inflicted pull nobody. The statuses stay, keep ticking, still count for effects that check for them (Wonder Woman's +10% ATK while Black Panther has Taunt) and work again once the Champion can be targeted. Only exception: enemies that can target through Stealth/Invisible (Cloak, Miles, Black Widow's Spy Optics, Iron Man w/ Batman for Stealth). Duel is not a taunting status.
- **Summon persistence on summoner death** — per-summon, defined by its own passives; NOT roster-wide (Loki Clone, Champion Mimic & both Patronuses end when their summoner is defeated; Nagini & Frieza Force Soldier persist until defeated). Always read the summon's passive.
- **Items** — up to 8 unique items, max 3 of each; consumables are used via the "Item" basic action. Four **item types** (`catechism.html#item-types`, with ids `consumable`, `throwable`, `deployable`, `trinket`; added 2026-12-24): **Consumable** — Item action on the holder; no range, no line of sight, no ACC or EVA; consumed on use. **Throwable** — Item action aimed at a panel within the item's range by line of sight; the throw always lands, what it then does follows normal ability rules; consumed on use. **Deployable** — Item action twice: the first use places it on a panel in range, the second sets it off and needs no range or line of sight; only the Champion who placed it can set it off, and if that Champion is defeated first the placed item is removed without going off; consumed on the second use (ruled 2026-12-24). **Trinket** — works by itself while held, never used with the Item action, not consumed by holding; its own text says what uses it up or destroys it.
- **Buffs: Stat Buffs vs Status Effects** (Catechism `#buffs`; ruled 2026-10-24) — "buffs" = named positive status effects + unnamed stat buffs ("+10% ATK for 2 turns"). Every positive status effect is a buff; a stat buff is NEVER a status effect. Wording decides scope: "buffs" hits both (Wonder Woman's Lasso of Truth strips both); "status effects" hits named statuses only (Black Widow's False Memories inerts Pinpoint/Stealth, not stat buffs).
- **Debuff Stacking & Stat Floor** — all debuffs stack, incl. identical effects from different sources (two Patronus −30% ATK/MAG auras = −60%); a stat can't be debuffed below 5% of its normal value; the floor doesn't apply to outright prohibitions (Patronus vs "Vast Darkness" damage, Stun). Named-status re-application still follows the Stackable? flag.
- **Ability Nullifying** (Impediment Jinx) — cancels the target's NEXT ability: specials, ULTIMATUM, unique Basic, Block, Wait and Item (item consumed, no effect); Move/Use/End Turn don't count; one stack per nullify; cost + cooldown still paid; nullified Block/Wait still ends the turn; burning a stack with a free Basic is intended counterplay. ≠ Interrupt (reactive cancel by the interrupter).
- **Disabling** — the status stays present but does nothing while disabled (keeps ticking; works again if disabling ends); beats Persistent (Tracker disables a persistent Invisible). Sources: Tracker, Vibranium Mark.
- **SIZE / Multi-Panel Units** (Catechism `#stats`, `#multi-panel-units`; added 2026-10-22) — SIZE = footprint, length x width, shown under EVA on every sheet. Everything is 1x1 except Boom Tube (2x2). Not a normal stat: never upgrades, unaffected by buffs/debuffs, changes only if an ability explicitly says so (and that ability must state how the new footprint is placed). Multi-panel rules: blocks all its panels (unless its kit says otherwise, e.g. Boom Tube teleports whoever enters); range measured to/from the closest footprint panel; hit by AoE/line/domain if any panel is covered but only ONCE per ability; its own "within N panels" area is measured from the footprint edge, excluding the footprint; moves as one piece at 1 STA/panel, every panel must be valid and on the same elevation tier unless airborne; Panel Occupancy HP rule checked against each unit under it (any ≥ HP → stops short, else each displaced to nearest valid panel outside the footprint); pushes stop if any panel is blocked; on an edge if any panel is. **Orientation** (ruled 2026-12-11): SIZE lists the long side first (3x1 = 3 long, 1 wide); a non-square unit's orientation is set by the ability that places it, then fixed (rotates only if an ability says so; keeps it when moving). Ref: Bar Counter (3x1), always horizontal in front of Femme Soule, centred on her, on empty panels only. **Line abilities from a multi-panel caster** start next to the footprint edge; a 2x2 unit's 2-wide line covers the 2 panels in front each step (cardinal) and, diagonally, uses the 3-wide staircase from its corner panel (= the footprint sliding diagonally); all 8 directions valid. The Hulk is the first 2x2 Champion.
- **Invisible/Stealth vs. untargeted** — they only block being *targeted*; panel-targeted, line and area abilities (incl. domains, thrown items) still hit the unit if they cover its panel.
- **Cooldown Increase** — "all cooldowns +N" hits every cooldown ability, incl. ready ones (put on cooldown for N turns); Basic abilities have no cooldown and are unaffected. Ref: Harry's Expelliarmus.
- **REGEN = healing received** — healing modifiers ("receives X% less healing", Deep Wound, Light) apply to REGEN.
- **Resource & healing tags** (ruled 2026-11-11) — **Healing** = explicitly restores HP (% MAX HP, flat HP, HEAL-based, the "Regeneration" status, lifesteal); REGEN stat changes never count. **Resource Refill** = explicitly restores EN or STA (own, or EN to allies; stealing EN/STA counts). **STA Support** = gives STA to allies (restores or regen). **Improved EN Gain / Improved STA Gain** (Utility, coined 2026-11-11) = raises the per-turn EN/STA regen rate (self or allies), e.g. The Flash, Batgirl's Night Patrol, Captain America's Assemble. Lower STA costs and higher MAX EN/STA are not tagged.
- **Displacement Immunity** (tag, Mitigation; coined 2026-10-23) — cannot be moved (pushed, pulled, launched, thrown) by enemy effects. Holder: The Hulk (Empowered by Anger; portals/teleportation still work).
- **"Attack received" vs. "once per ability"** — "when receiving an attack" triggers per hit (multi-hits trigger it multiple times) unless the effect adds "(once per ability)".
- **Healing Reduction** (tag, Affliction; coined 2026-10-22) — an ENEMY is made to receive less or no healing ("receives X% less healing", "Deep Wound"). Self-inflicted drawbacks (Voldemort's "Receives 30% less healing", Deadpool's "Cannot receive healing") are NOT tagged. Holder: The Winter Soldier (Hidden Blade). Synergy-only sources untagged: Curly (Monitoring Gaze w/ Spider-Man), The Punisher (Final Deliverance w/ Wolverine).
- **Revival** — "Resurrects self with X% HP after N turns": returns after N *complete* turns since death, on the panel where it fell (or nearest free standable panel); enemies can't prevent it unless an ability explicitly says so; on-defeat triggers fire on the original defeat only; summons that ended with the summoner don't return. Refs: Wolverine (Weapon X), Harry (The Boy Who Lived). A kit may chain revivals (The Shape: 25% after 1t, then 40% after 7t) and be immune to Deathbound, the only revival counter.
- **Off-Field** (Catechism `#off-field`; added 2026-11-11) — unit temporarily leaves the battlefield: untargetable and unaffected by anything (allies included), can't act/move, panel left empty, not "on the battlefield" for conditions, not defeated; status timers run but recurring effects (DoT, REGEN) don't tick; Leader stays active. Ability must state duration, return panel and return effect; the return action resolves normally (block, evade, Interrupt, Standby rescue). ≠ Standby (on the board, interruptible early). Ref: The Flash's Worldwide Fist (target revealed on leaving).
- **Honorary Member** (Catechism `#honorary-member`; added 2026-12-21) — doesn't carry the link but "can receive buffs granted to "X" allies" (Leader Abilities incl.), via a passive, synergy or costume effect, while that source is active. Buffs only: not hit by effects vs the link's enemies, not counted by effects that count its allies. Passes don't chain. Whole-link passes (Harry's House of Gryffindor: Figures of Prophecy → Gryffindor; Dracaena's House of Slytherin: Prideful Personalities → Slytherin) cover carriers only and persist even when the opener is defeated; without that clause a whole-link pass ends when its opener is defeated.
- **Enemies** (Catechism `#enemies`, its own section after Content Types; added 2026-12-25) — a unit no player commands; follows a Champion's rules unless its sheet says otherwise (SPD order, regen, ULT gain, STA to move, EN for abilities, statuses; stats grow as a Champion's). Role, stats, fixed kit; no Leader Ability, costumes or synergies; **no links, so an effect that names a link never counts it**. Its sheet is written from its own side (targets are Champions; tags say what it does to them). In a Champion's ability "enemies" = the opposing team AND any enemy on the field. **Disposition** (`#disposition`): **Hostile** (`#hostile`) = on the side opposing the player's team, targets only that team, other Hostile enemies are its allies; **Neutral Hostile** (`#neutral-hostile`) = on no side, every Champion is its enemy, no allies, not a team (a team wins when the opposing team is defeated, whether or not it is still on the field). **Rank** (`#enemy-rank`): **Boss** (`#boss`) = its battle's objective, the battle is won when every Boss in it is defeated whatever else is on the field; **Mini-Boss** (`#mini-boss`) = a single enemy built to take on a whole team but not the objective, defeating it never wins the battle by itself; either rank cannot be instantly defeated, mind controlled (actions taken over or randomized) or copied (ruled 2026-12-25). Boss and Mini-Boss are also the enemy-only tags (`data/enemy-tags.js`, Rank category). The Pirate: Neutral Hostile Mini-Boss.
- **Disguise** (Catechism `#disguise`; added 2026-10-25) — unit is shown to enemies as another unit: the disguise's stats, vitals and MAX HP, with current HP scaled to that MAX HP; information only (real values used in all calculations); Resource Reveal does not expose it. Refs: Loki Clone (Fading Mirage), Speedster Afterimage (as The Flash).
- **Line of Sight** (Catechism `#line-of-sight`; added 2026-10-29) — could the Champion "see" the unit/panel if it had infinite range. Full obstacles block it; half-obstacles don't; obscured or untargetable units (Stealth/Invisible) are never in LOS. Only matters when an ability names it. Ref: The Shape's Into the Shadows.
- **Obstacle categories on sheets** (ruled 2026-10-29) — Champion pages may name battlefield obstacle categories directly (e.g. "Impassable Wall"); no Catechism entry needed.
- **Resource Visibility** — enemy EN/STA/ULT hidden by default; "Resource Reveal" effects show them for the stated duration, sometimes only part of them (Harry's Lumos, Batgirl's Reading Every Move, Curly's Pilot Vision = ULT only, 1 turn).

## New-mechanic tags awaiting canonical taxonomy/filter entries (Curation queue)
Mind Control, Item Spawn, Interrupt, Cover, Precise, Piercing (surface as Term Definitions).
