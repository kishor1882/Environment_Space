/**
 * Inner Monologue Engine:
 * Generates witty, context-aware, 4th-wall breaking thoughts for the character.
 * Reacts dynamically to:
 * - Current activity (Work, Sleep, Eat, Home, Walk, Play)
 * - Thoothukudi weather (Monsoon rain, humidity, sunshine)
 * - Special events (Whiskers the Cat, Drone delivery, Disco party, TV channel)
 * - Rapid player clicks (breaking the 4th wall!)
 */
export class InnerMonologueEngine {
  constructor() {
    this.thoughts = {
      Work: [
        'I wrote 3 lines of CSS and now the kitchen wall is floating in void space.',
        'StackOverflow says to restart my router... but I am the router.',
        'git push --force and let the universe sort out the consequences.',
        'Coffee level: 2%. Panic level: 98%.',
        'Tabs vs spaces? In this house, we use raw quantum indentation.',
        'Staring intently at the screen so I look busy.'
      ],
      Eat: [
        'This virtual meal has zero carbs and infinite emotional comfort.',
        'Contemplating the existential crunch of low-poly garlic bread.',
        'Is it truly dinner if nobody took a top-down photo for Instagram?',
        'The chef here is incredible (it was me opening the fridge door).',
        'Eating at 30°C in Thoothukudi... craving chilled tender coconut water.'
      ],
      Sleep: [
        'Zzz... dreaming in silky smooth 60 frames per second...',
        'If I don’t wake up on time, check if someone killed the Vite server.',
        'My mattress is made of pure box geometry, yet it is peak luxury.',
        'Counting low-poly sheep jumping over the perimeter fence...',
        'Zzz... zero merge conflicts in heaven...'
      ],
      Home: [
        'Channel 1 Pong tournament is getting intense. Player 2 has zero sportsmanship.',
        'Did the TV just blink at me or am I hallucinating in WebGL?',
        'Binge-watching retro pixel static. Honestly, peak cinema.',
        'The living room sofa cushion has 0.8 roughness. Immaculate ergonomics.',
        'Watching the rain outside while sinking into the sofa.'
      ],
      Walk: [
        'Thoothukudi humidity is at 74%... my hair will never recover.',
        'Northeast monsoon breeze feels amazing out here on the flagstones.',
        'Walking in circles on the lawn because my waypoint graph told me to.',
        'Smelling the virtual roses. They smell remarkably like fresh pixels.',
        'I should take the red bicycle out, but what if I clip through the fence?'
      ],
      Play: [
        'Tossed a coin into the stone fountain! Wish: faster compilation times.',
        'Sitting in the gazebo watching fireflies dance. Pure serenity.',
        'Practicing my victory cheer just in case I win at life today.',
        'Looking for Pikachu in the bushes... I know you are in public/test!'
      ],
      Rain: [
        'Northeast monsoon showers are here! Where is my hot filter coffee?',
        'Rain in Thoothukudi... perfect excuse to stay inside and refactor code.',
        'Catching rain droplets on my procedural tongue.',
        'The ground splash ripples look suspiciously like THREE.RingGeometry.'
      ],
      FourthWall: [
        'Who is rotating the camera? I feel like I am on The Truman Show.',
        'Hello human behind the screen! Have you drank water today?',
        'That giant white cursor arrow has been hovering over me for 10 minutes.',
        'Wait... did you just click on my bed while I was eating? Manners please!',
        'I see you watching me. I am also watching you (not really, I am a GLB).'
      ],
      Disco: [
        '🪩 UNCE UNCE UNCE! The living room has become an underground club!',
        'Throwing confetti everywhere! Who is cleaning this up tomorrow?!',
        'Dancing like nobody is watching (except the user in their browser).'
      ],
      Intruder: [
        'Whiskers the cat is stalking the kitchen again. Hide the fish!',
        'The cat stepped on my keyboard and committed to main.',
        'Did the cat just do a 360-backflip into the fountain?'
      ]
    };

    this.currentThought = 'Waking up in cozy Thoothukudi... what a day.';
    this.timer = 0;
    this.interval = 9.0; // rotate thought every 9s
    this.clickCount = 0;
    this.lastClickTime = 0;
  }

  onPlayerClick() {
    const now = Date.now();
    if (now - this.lastClickTime < 1500) {
      this.clickCount++;
    } else {
      this.clickCount = 1;
    }
    this.lastClickTime = now;

    // Trigger 4th wall break if user clicks repeatedly
    if (this.clickCount >= 3) {
      this.clickCount = 0;
      this.currentThought = this.pickRandom(this.thoughts.FourthWall);
      this.timer = 0;
      return this.currentThought;
    }
    return null;
  }

  triggerSpecialThought(category) {
    if (this.thoughts[category]) {
      this.currentThought = this.pickRandom(this.thoughts[category]);
      this.timer = 0;
      return this.currentThought;
    }
  }

  update(delta, activity, isRaining, isDisco) {
    this.timer += delta;
    if (this.timer >= this.interval) {
      this.timer = 0;
      this.interval = 8.0 + Math.random() * 5.0;

      if (isDisco) {
        this.currentThought = this.pickRandom(this.thoughts.Disco);
      } else if (Math.random() < 0.25 && isRaining) {
        this.currentThought = this.pickRandom(this.thoughts.Rain);
      } else if (Math.random() < 0.2) {
        this.currentThought = this.pickRandom(this.thoughts.FourthWall);
      } else if (this.thoughts[activity]) {
        this.currentThought = this.pickRandom(this.thoughts[activity]);
      } else {
        this.currentThought = this.pickRandom(this.thoughts.Home);
      }
    }
    return this.currentThought;
  }

  pickRandom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }
}
