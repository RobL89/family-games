/* BODY EXPLORER: all the words in the app, so they are easy to change.
   Written for children aged about 6 to 7: short, plain, one fact each.
   layers: name, second line, colour of the button, introduction, and whether the layer has a Play button.
   parts: for each layer, part: [name, what it does, did you know].
   play: the captions while Play is on, one for each step. playNames: what these are called in the menu under Play.
   The words of the newer animations are in stories, one file each. */
window.WORDS = {
  layers: [
    { id: "skin", name: "Skin", sub: "The outside", sw: "radial-gradient(circle at 35% 35%,#f6d3b8,#c98c66)",
      intro: "This is the outside of your body. Tap any part to find out what it is and what it does." },
    { id: "muscles", name: "Muscles", sub: "Muscular system", sw: "radial-gradient(circle at 35% 35%,#e0756b,#8e2f30)",
      intro: "Muscles move every part of you. They pull on your bones to help you walk, jump and smile.", anim: true },
    { id: "bones", name: "Bones", sub: "Skeleton", sw: "radial-gradient(circle at 35% 35%,#fffaf0,#cdbf9f)",
      intro: "Your skeleton holds you up and keeps the soft parts inside you safe. A grown-up has 206 bones.", anim: true },
    { id: "organs", name: "Organs", sub: "All the insides", sw: "radial-gradient(circle at 35% 35%,#d98a7a,#7a3a30)",
      intro: "Organs are body parts that each do a special job. Here they all are, packed neatly inside you." },
    { id: "blood", name: "Heart & blood", sub: "Circulatory system", sw: "linear-gradient(135deg,#d23a3a 50%,#3f6fd8 50%)",
      intro: "Your heart pumps blood through tubes to every part of you, and back again.", anim: true },
    { id: "lungs", name: "Lungs", sub: "Respiratory system", sw: "radial-gradient(circle at 35% 35%,#ffc9cf,#e07f8c)",
      intro: "You breathe in air. Your lungs take some of the oxygen out of it, and you breathe out the used air.", anim: true },
    { id: "digestion", name: "Digestion", sub: "Digestive system", sw: "radial-gradient(circle at 35% 35%,#f2b48f,#b4603f)",
      intro: "Your food goes on a long journey through your body. Along the way, your body takes out the goodness it needs.", anim: true },
    { id: "nerves", name: "Brain & nerves", sub: "Nervous system", sw: "radial-gradient(circle at 35% 35%,#ffe58a,#d9a520)",
      intro: "Your brain sends and gets messages along nerves, a bit like a telephone network all through your body.", anim: true }
  ],
  parts: {
    skin: {
      skin: ["Skin", "Skin covers your whole body like a stretchy, waterproof coat. It keeps germs out, and it lets you feel hot, cold, soft and tickly things.", "Skin is your biggest organ. It makes a brand-new outside layer about once a month."],
      hair: ["Hair", "Hair grows out of tiny pockets in your skin. The hair on your head keeps you warm and shades you from the sun.", "You have about 100,000 hairs on your head."],
      eyes: ["Eyes", "Your eyes let light in so you can see. The black circle in the middle is the pupil. It gets bigger in the dark to let more light in.", "Grown-ups blink about 15 times a minute. Each blink washes your eyes."],
      nose: ["Nose", "You breathe in and out through your nose, and you smell with it too. Little hairs and sticky snot inside catch dust and germs.", "Your nose can tell apart thousands of different smells."],
      ears: ["Ears", "The part of your ear you can see is shaped to catch sounds. It sends them deep inside your head, where your brain hears them.", "Your ears also help you keep your balance."],
      mouth: ["Mouth", "You use your mouth to eat, drink, talk and smile. Your tongue tastes sweet, salty, sour, bitter and savoury things.", "Your mouth makes about two big glasses of spit every day. It helps you swallow."],
      face: ["Face", "Your face shows how you feel. Lots of small muscles under the skin pull it into a smile, a frown or a surprised look.", "No two faces are exactly the same, not even twins."],
      neck: ["Neck", "Your neck holds up your heavy head and lets you nod and turn. Food, air and blood all pass through it.", "A giraffe has the same number of neck bones as you: seven!"],
      shoulder: ["Shoulder", "Your shoulder joins your arm to your body. It lets you swing your arm round in a big circle.", "Your shoulder can move in more directions than any other joint."],
      chest: ["Chest", "Your chest holds your heart and lungs safe inside a cage of ribs. Put your hand on it and feel it rise when you breathe in.", "Press gently on the left side of your chest and you might feel your heart beating."],
      back: ["Back", "Your back is strong and bendy. Your backbone runs all the way down the middle of it.", "You are a tiny bit taller in the morning than at bedtime!"],
      belly: ["Tummy", "Inside your tummy, food gets squished and broken down so your body can use it. Your belly button is where you got food from your mum before you were born.", "Everyone has a belly button. Some poke in and some poke out."],
      bottom: ["Bottom", "Your bottom has big, strong muscles. They help you stand up, climb and run. The soft padding over them makes a comfy cushion to sit on.", "Your biggest muscle is in your bottom. It is called the gluteus maximus."],
      arm: ["Arm", "Your arms help you reach, lift, throw, wave and hug.", "Stretch your arms out wide. From fingertip to fingertip is about as long as you are tall."],
      elbow: ["Elbow", "Your elbow is a joint. It bends like a door hinge so you can bring food to your mouth.", "The \"funny bone\" is not a bone. It is a nerve near your elbow that tingles when you bump it."],
      hand: ["Hand", "Your hands can grab, hold, draw and feel. Your thumb can touch each of your fingers, so you can pick up tiny things.", "Your fingerprints are different from everyone else’s in the world."],
      leg: ["Leg", "Your legs carry you around all day. They help you stand, walk, run, jump and kick.", "The bone in your thigh is the longest bone in your body."],
      knee: ["Knee", "Your knee bends so you can sit, climb and jump. A small bone called the kneecap protects the front of it.", "Babies’ kneecaps are soft. They turn into bone as children grow."],
      foot: ["Foot", "Your feet hold up your whole body. Your toes help you balance and push off when you walk.", "Each foot has 26 bones."]
    },
    muscles: {
      muscle: ["Muscles", "Muscles are strong, stretchy bundles that move your body. They work by pulling on your bones. They can pull, but they can’t push.", "You have more than 600 muscles!"],
      scm: ["Neck muscle", "This muscle runs from behind your ear to your collarbone. It helps you turn and nod your head.", "Its long name is sternocleidomastoid. Try saying that!"],
      traps: ["Trapezius", "This big diamond-shaped muscle on your upper back lets you shrug your shoulders and hold your head up.", "It is named after a shape with four sides, called a trapezium."],
      deltoid: ["Shoulder muscle", "This round muscle, the deltoid, covers your shoulder. It lifts your arm up and out to the side, like when you wave.", "Deltoid means \"shaped like a triangle\"."],
      pecs: ["Chest muscles", "These muscles, the pectorals, pull your arms across your body, like when you hug someone or push a door shut.", "Doing push-ups makes these muscles stronger."],
      biceps: ["Biceps", "Your biceps is on the front of your upper arm. When it squeezes, it bends your elbow.", "Make a fist and bend your arm. The bump you can feel is your biceps!"],
      triceps: ["Triceps", "Your triceps is on the back of your upper arm. It straightens your elbow again. Biceps and triceps take turns, like a team.", "Muscles work in pairs because they can only pull."],
      arm: ["Brachialis", "This muscle sits under your biceps and helps it bend your elbow.", "It does even more of the bending work than your biceps."],
      forearm: ["Forearm muscles", "These muscles move your wrist and fingers. Long strings called tendons join them to your fingers.", "Wiggle your fingers and feel the muscles move near your elbow!"],
      hand: ["Hand muscles", "Small muscles inside your hand help you pinch, grip and spread your fingers.", "Your thumb has its own set of muscles, so it can do lots of clever moves."],
      abs: ["Tummy muscles", "These muscles, the abdominals, hold your tummy in and help you sit up. They also help you cough, laugh and sneeze.", "Their stripes make the shape some people call a \"six-pack\"."],
      obliques: ["Side muscles", "These muscles, the obliques, help you twist and bend to the side.", "You use them every time you swing a bat or a racket."],
      lats: ["Wide back muscles", "These wide muscles, the lats, help you pull things towards you and climb.", "They are some of the widest muscles in your body."],
      serratus: ["Serratus", "This muscle has zig-zag edges, like a saw. It holds your shoulder blade flat and helps you punch and push.", "Serratus means \"saw-toothed\"."],
      back: ["Long back muscles", "Long muscles run all the way down your back. They keep you standing tall and help you bend and lift.", "They work all day to stop you flopping over!"],
      ribmuscles: ["Rib muscles", "Little muscles between your ribs lift your chest when you breathe in.", "They work as a team with your diaphragm, the big breathing muscle under your lungs."],
      shoulderblade: ["Shoulder blade muscles", "These muscles wrap around your shoulder joint and hold it steady, like a team of ropes.", "Doctors call them the rotator cuff."],
      glutes: ["Bottom muscles", "Your glutes help you stand up, climb stairs and run.", "Your gluteus maximus is the biggest muscle in your body."],
      quads: ["Quadriceps", "Four strong muscles on the front of your thigh. They straighten your knee, for kicking a ball or standing up.", "Quad means four, like the four muscles in this group."],
      hams: ["Hamstrings", "These muscles on the back of your thigh bend your knee.", "Stretching gently helps keep your hamstrings bendy."],
      inner: ["Inner thigh muscles", "These muscles pull your legs together, like when you squeeze a ball between your knees.", "They help you stay balanced on a bike or a horse."],
      sartorius: ["Sartorius", "This long, thin muscle crosses your thigh like a ribbon. It helps you sit cross-legged.", "It is the longest muscle in your body."],
      itband: ["Side thigh band", "A tough, strong band runs down the outside of your thigh. It helps keep your knee steady when you walk and run.", "It is made of strong tissue a bit like a tendon."],
      calf: ["Calf muscle", "Your calf lifts your heel off the ground so you can tiptoe, run and jump.", "Your calf joins your heel by the strongest tendon in your body, the Achilles tendon."],
      shin: ["Shin muscles", "These muscles lift the front of your foot so your toes don’t trip on the ground.", "You use them at every step you take."],
      foot: ["Foot muscles", "Small muscles in your feet help you balance and wiggle your toes.", "Your feet have about 20 muscles each."],
      jaw: ["Chewing muscles", "These strong muscles close your jaw so you can bite and chew.", "For its size, your jaw muscle is one of the strongest in your body."],
      face: ["Face muscles", "Tiny muscles under your skin pull your face into a smile, a frown or a wink.", "It takes lots of little muscles working together to make a big smile."],
      eye: ["Eye muscles", "Six little muscles move each eye up, down and side to side.", "They are some of the busiest muscles in your body. They move thousands of times a day."],
      eyes: ["Eyes", "Your eyes let light in so you can see. Muscles around them move them where you want to look.", "Your eyes are about the size of a grape."],
      bone: ["Bones", "You can see some bones peeping out between the muscles. Switch to the Bones layer to learn about them.", "Muscles are joined to bones by tough strings called tendons."],
      neck: ["Small neck muscles", "Thin muscles run down the front and sides of your neck. They help you swallow, talk and bend your head.", "Touch your throat gently and swallow. Can you feel it move up and down?"]
    },
    bones: {
      skull: ["Skull", "Your skull is a hard helmet made of bone. It protects your brain.", "A baby’s skull has soft spots that close up as the baby grows."],
      jaw: ["Jaw bone", "Your jaw is the only big bone in your head that can move. It opens and closes so you can chew and talk.", "Your jaw muscles are some of the strongest for their size."],
      teeth: ["Teeth", "Teeth bite and grind your food. Children have 20 baby teeth, which fall out to make room for 32 grown-up teeth.", "The outside of your teeth is the hardest thing in your body."],
      spine: ["Spine (backbone)", "Your spine is a stack of small bones called vertebrae. It holds you up and lets you bend and twist.", "Soft cushions between the bones stop them rubbing together."],
      ribs: ["Ribs", "Your ribs make a cage that keeps your heart and lungs safe. They move up and out when you breathe in.", "Most people have 12 pairs of ribs."],
      sternum: ["Breastbone", "The breastbone is a flat bone in the middle of your chest. Many of your ribs join on to it.", "Its proper name is the sternum."],
      cartilage: ["Cartilage", "Cartilage is bendy and rubbery. It joins your ribs to your breastbone so your chest can move when you breathe.", "The tip of your nose and your ears are made of cartilage too."],
      clavicle: ["Collarbone", "Your collarbones run across the top of your chest, from your neck to your shoulders. They hold your arms out to the sides.", "You can feel your collarbone just below your neck."],
      scapula: ["Shoulder blade", "These flat, triangle-shaped bones sit on your upper back. Lots of muscles hold on to them to move your arms.", "Its proper name is the scapula."],
      humerus: ["Humerus", "The humerus is the bone in your upper arm, from your shoulder to your elbow.", "Humerus sounds like \"humorous\", which is why people joke about the funny bone!"],
      forearm: ["Radius and ulna", "Two bones in your forearm. They can cross over each other so you can turn your hand palm up and palm down.", "The radius is on the thumb side."],
      hand: ["Hand bones", "Each hand has 27 bones. That is why your fingers can make so many different movements.", "More than half the bones in your body are in your hands and feet."],
      pelvis: ["Pelvis (hip bones)", "Your pelvis is a bowl of bone that joins your legs to your spine. It holds up the top half of your body.", "Pelvis means \"basin\" or bowl."],
      femur: ["Femur (thigh bone)", "The femur is the longest and strongest bone in your body.", "Your femur is about a quarter of your height."],
      patella: ["Kneecap", "Your kneecap is a small round bone that protects the front of your knee.", "Its proper name is the patella."],
      knee: ["Knee cushions", "Soft, rubbery pads in your knee stop your bones from bumping and rubbing.", "They are a bit like the cushions on the bottom of trainers."],
      shin: ["Tibia and fibula", "These two bones are in your lower leg. The thick one at the front, the tibia, is your shin bone.", "The fibula is one of the thinnest long bones in your body."],
      foot: ["Foot bones", "Each foot has 26 bones that work together like a springy bridge when you walk and run.", "Your heel bone is the biggest bone in your foot."],
      hyoid: ["Tongue bone", "This little bone is shaped like a horseshoe. Your tongue is joined to it, and it helps you swallow and talk.", "It does not touch any other bone. Muscles and tough bands hold it in place."],
      nosecart: ["Nose cartilage", "The tip of your nose is made of bendy cartilage, not bone. That is why you can bend it gently with a finger.", "Your ears are made of bendy cartilage too."],
      discs: ["Spine cushions", "Soft, springy cushions sit between the bones of your spine. They stop the bones rubbing and let you bend and twist.", "They squash a little during the day, so you are slightly taller in the morning!"]
    },
    blood: {
      heart: ["Heart", "Your heart is a strong muscle about the size of your fist. It squeezes again and again to pump blood all around your body.", "A grown-up’s heart beats about 100,000 times every day. Yours beats even faster!"],
      aorta: ["Aorta", "The aorta is the biggest blood tube in your body. Blood rushes into it each time your heart squeezes.", "It is about as wide as a garden hose."],
      arteries: ["Arteries", "Arteries carry blood away from your heart. This blood is full of oxygen, which every part of you needs. We show arteries in red.", "You can feel blood pumping in an artery on your wrist. That is your pulse."],
      carotid: ["Neck arteries", "The carotid arteries carry blood up your neck to your brain and face.", "Put two fingers gently on the side of your neck to feel your pulse."],
      veins: ["Veins", "Veins carry blood back to your heart after it has dropped off its oxygen. We show veins in blue, but real blood is always red.", "All your blood tubes laid end to end would stretch for thousands of kilometres!"],
      venacava: ["Vena cava", "These are the two biggest veins. They bring blood from your body back into your heart.", "One comes down from your head and arms. The other comes up from your legs and tummy."],
      pulmonary: ["Lung blood tubes", "These tubes carry blood from your heart to your lungs and back. In the lungs the blood picks up fresh oxygen.", "Blood goes to the lungs and back about once every minute."],
      jugular: ["Neck veins", "The jugular veins bring blood down from your head back towards your heart.", "Sometimes you can see them on someone’s neck when they sing loudly."],
      coronaries: ["Heart’s own blood tubes", "Your heart is a muscle, so it needs blood too. The red tubes bring it fresh blood, and the blue ones carry the used blood away.", "Doctors call them coronary, from an old word for crown, because they sit around the heart like a crown."],
      portal: ["Portal vein", "This vein carries blood from your stomach and intestines to your liver. The blood is full of goodness from your food.", "Your liver sorts and cleans the blood before it goes back to your heart."]
    },
    lungs: {
      nasal: ["Nose passage", "Air comes in through your nose. Inside, it gets warmed up and cleaned before it goes down to your lungs.", "Breathing through your nose is like having a built-in air filter."],
      throat: ["Throat", "Your throat is a tube at the back of your mouth and nose. Both air and food go through it.", "A little flap closes over your windpipe when you swallow, so food goes the right way."],
      larynx: ["Voice box", "When air passes through your voice box, little flaps inside wobble. That makes the sound of your voice!", "Hum and touch your throat. Can you feel it buzz?"],
      trachea: ["Windpipe", "The windpipe carries air down to your lungs. Firm, bendy rings keep it open, like the hose on a vacuum cleaner.", "Its proper name is the trachea."],
      bronchi: ["Bronchi", "The windpipe splits into two tubes called bronchi, one for each lung.", "One tube is called a bronchus. Two are called bronchi."],
      airways: ["Airway tree", "Inside your lungs, the tubes split again and again, like the branches of an upside-down tree. They end in tiny air sacs.", "There are hundreds of millions of tiny air sacs in your lungs."],
      lungL: ["Left lung", "Your lungs are like two soft sponges that fill up with air. The left lung is a bit smaller to make room for your heart.", "Your lungs are pink and squishy."],
      lungR: ["Right lung", "Your lungs take oxygen out of the air you breathe in and pass it into your blood. They also get rid of a waste gas called carbon dioxide.", "A grown-up breathes in and out about 20,000 times a day. You breathe even more often!"],
      diaphragm: ["Diaphragm", "This dome-shaped muscle under your lungs does most of the work of breathing. When it moves down, air rushes into your lungs.", "Hiccups happen when your diaphragm makes a sudden jump."],
      hyoid: ["Tongue bone", "This little bone is shaped like a horseshoe. Your tongue is joined to it, and it helps you swallow and talk.", "It does not touch any other bone. Muscles and tough bands hold it in place."]
    },
    digestion: {
      teeth: ["Teeth", "Your teeth bite food into pieces and grind it into mush, so it is easy to swallow.", "Chewing well makes the rest of digestion easier."],
      tongue: ["Tongue", "Your tongue moves food around your mouth and pushes it to the back when you swallow. It tastes your food too.", "Your tongue is made of muscles. That is why it can bend, wiggle and poke out!"],
      salivary: ["Spit glands", "These glands make spit, called saliva. It makes food wet and slippery and starts to break it down.", "The smell of tasty food can make your mouth water!"],
      esophagus: ["Food pipe", "The food pipe, or oesophagus, squeezes food down from your throat to your stomach, like squeezing toothpaste.", "It works even if you are upside down!"],
      stomach: ["Stomach", "Your stomach is a stretchy bag. It squishes food and mixes it with strong juices that break it down into a thick soup.", "A grown-up’s stomach can stretch to hold about a litre of food."],
      liver: ["Liver", "Your liver is a big, busy organ. It makes a juice called bile that helps break down fatty food, and it cleans your blood.", "Your liver can grow back if part of it is taken away."],
      gallbladder: ["Gallbladder", "This small bag stores green bile from your liver until your food needs it.", "It is about the size of a small pear."],
      pancreas: ["Pancreas", "The pancreas makes juices that help break down food. It also helps control how much sugar is in your blood.", "It sits tucked behind your stomach."],
      smallint: ["Small intestine", "This long, curly tube takes the goodness out of your food and passes it into your blood.", "Stretched out, it would be about as long as three grown-ups lying head to toe!"],
      appendix: ["Appendix", "The appendix is a small pouch, like a little finger, on the large intestine.", "Scientists think it may store helpful germs for your tummy."],
      largeint: ["Large intestine", "The large intestine soaks up water from what is left of your food. What is left over becomes poo.", "It is wider than the small intestine, but much shorter."],
      rectum: ["Rectum", "The rectum is the last part of the large intestine. It holds poo until you go to the toilet.", "Your body tells you when it is time to go."],
      anus: ["Anus", "The anus is a ring of muscle at the end of the tube. It opens to let poo out when you go to the toilet.", "It stays shut tight the rest of the time."],
      throat: ["Throat", "Your throat is a tube at the back of your mouth and nose. When you swallow, its muscles squeeze food down into your food pipe.", "A little flap closes over your windpipe when you swallow, so food goes the right way."]
    },
    nerves: {
      brain: ["Brain", "Your brain is the boss of your body. It thinks, remembers, dreams and tells your muscles what to do.", "A grown-up’s brain uses about a fifth of all their energy. A child’s brain uses an even bigger share!"],
      cerebellum: ["Cerebellum", "This part at the back of your brain helps you balance and move smoothly, like when you ride a bike.", "Cerebellum means \"little brain\"."],
      stem: ["Brain stem", "The brain stem joins your brain to your spinal cord. It controls your breathing and how fast your heart beats, even when you sleep.", "You never have to remember to breathe. Your brain stem does it for you."],
      cord: ["Spinal cord", "The spinal cord is a thick bundle of nerves inside your backbone. Messages zoom up and down it between your brain and your body.", "It is about as thick as your finger."],
      armnerves: ["Arm nerves", "These nerves carry messages to your arm and hand muscles. They also send feelings like touch, hot and cold back to your brain.", "Your fingertips have lots of nerves, which is why they are so good at feeling."],
      legnerves: ["Leg nerves", "The sciatic nerve is the biggest nerve in your body. It runs down the back of your leg and branches out to your toes.", "When your foot \"falls asleep\", a nerve has been squashed for a while."],
      nerves: ["Neck and chest nerves", "Nerves run down your neck, between your ribs and around your body. They help you breathe and feel things on your skin.", "Nerves reach every part of you, from your head to your toes."],
      facenerves: ["Face nerves", "These nerves let you feel your face and make faces: smiling, blinking and wiggling your nose.", "The nerve that lets you feel your face has three big branches."],
      optic: ["Optic nerves", "These nerves carry pictures from your eyes to the back of your brain.", "The picture inside your eye is upside down, but your brain still knows which way is up!"],
      eyes: ["Eyes", "Your eyes catch light and turn it into messages for your brain.", "Your eyes are connected straight to your brain."],
      headnerves: ["Head nerves", "These small nerves come straight out of your brain. They help you smell, hear, taste, swallow and move your eyes.", "You have 12 pairs of head nerves."],
      eye_muscles: ["Eye muscles", "Six little muscles move each eye up, down and side to side.", "They are some of the busiest muscles in your body. They move thousands of times a day."]
    },
    organs: {
      spleen: ["Spleen", "The spleen cleans your blood and helps fight germs.", "You can live without a spleen. Other organs take over most of its jobs."],
      kidneys: ["Kidneys", "You have two kidneys, shaped like beans. They clean your blood and turn the waste into wee.", "Your kidneys clean all of your blood many times every day."],
      ureters: ["Ureters", "These two thin tubes carry wee from your kidneys down to your bladder.", "Wee trickles down them all the time, a little at a time."],
      bladder: ["Bladder", "Your bladder is a stretchy bag that stores wee until you go to the toilet.", "When it is getting full, it sends a message to your brain."],
      urethra: ["Urethra", "The urethra is the tube that carries wee out of your body from your bladder.", "A ring of muscle keeps it closed until you are ready."],
      adrenal: ["Adrenal glands", "These small glands sit on top of your kidneys. They make adrenaline, which gets your body ready to move fast when you are scared or excited.", "Adrenaline makes your heart beat faster."],
      uterus: ["Uterus (womb)", "The uterus is a stretchy pouch. It is where a baby grows before it is born.", "A uterus is about the size of a pear, but it can stretch to hold a whole baby!"],
      ovaries: ["Ovaries", "Ovaries are two small organs that hold tiny egg cells. When a woman is grown up, an egg can help start a baby.", "Girls are born with all the egg cells they will ever have."],
      tubes: ["Fallopian tubes", "These thin tubes link the ovaries to the uterus. An egg travels along one to reach the uterus.", "They are named after Gabriele Falloppio, a doctor who lived nearly 500 years ago."],
      vagina: ["Vagina", "The vagina is a stretchy tube that goes from the uterus to the outside of the body. Many babies are born through it. Others are born with an operation called a caesarean.", "It can stretch a lot when a baby is born."],
      testes: ["Testes", "Testes make sperm. Sperm are tiny cells that, when a man is grown up, can join an egg to start a baby.", "Testes sit in a pouch called the scrotum, because sperm like to be a little cooler."],
      spermducts: ["Sperm tubes", "These tubes carry sperm from the testes up into the body.", "In a grown-up, each tube is a bit longer than a school ruler, but very thin."],
      prostate: ["Prostate", "The prostate is a small gland under the bladder. It makes a liquid that helps sperm swim.", "It is about the size of a walnut."],
      penis: ["Penis", "The penis is the part of a boy’s body that wee comes out of. A tube called the urethra runs through it.", "Wee comes from the bladder, through the urethra and out."],
      trachea: ["Windpipe", "The windpipe carries air down to your lungs.", "Firm, bendy rings keep it open."],
      bronchi: ["Bronchi", "The windpipe splits into two tubes, one for each lung.", "One tube is called a bronchus."]
    }
  },
  play: {
    muscles: ["Biceps squeeze to bend your elbow.", "Triceps squeeze to straighten it again.", "Hamstrings squeeze to bend your knee.", "Quadriceps squeeze to straighten your leg."],
    bones: ["Your jaw opens and closes so you can chew.", "Your elbow is a joint. It bends like a door hinge.", "Your knee is a hinge joint too."],
    blood: ["Lub-dub! Your heart squeezes. Red blood carries oxygen out to your body. Blue shows blood coming back."],
    lungs: ["Breathe in… the diaphragm moves down and air rushes in.", "Breathe out… the used air goes back out."],
    digestion: ["Chomp! Teeth and tongue mash your food. You swallow, and it slides down the food pipe.", "Your stomach squishes the food and mixes it with juices. It turns into a thick soup.", "In the small intestine, the goodness from your food passes into your blood.", "Blood carries the goodness everywhere. Your body uses it like fuel to make energy!", "The large intestine soaks up water. What is left over is waste, called poo.", "Poo leaves your body when you go to the toilet."],
    nerves: ["Your brain sends a message to your hand: \"Wave!\"", "Your toe touches something. The message zooms up to your brain.", "Your eyes send pictures to the back of your brain."]
  },
  playNames: { muscles: "Muscles at work", bones: "How joints bend", blood: "Blood going round", lungs: "Breathing in and out", digestion: "Where your food goes", nerves: "Messages in your nerves" }
};

/* Changed on 31 December 2026, after every text was checked against anatomy books and health websites. New texts: muscles/neck, bones/hyoid, bones/nosecart, bones/discs, blood/coronaries, blood/portal, lungs/hyoid, digestion/throat, nerves/headnerves, nerves/eye_muscles.
   Sentences that were corrected, with the old words:
   - lungs, introduction. Was: You breathe in air. Your lungs take the oxygen out of it, and you breathe out the used air.
   - skin, mouth. Was: You use your mouth to eat, drink, talk and smile. Your tongue tastes sweet, salty, sour and bitter things.
   - skin, mouth, did you know. Was: Your mouth makes about a litre of spit every day. It helps you swallow.
   - skin, bottom. Was: Your bottom is made of big, strong muscles. They help you stand up, climb and run, and they make a comfy cushion to sit on.
   - skin, eyes, did you know. Was: You blink about 15 times a minute. Each blink washes your eyes.
   - muscles, itband, name. Was: Side of thigh
   - muscles, itband. Was: A tough, stretchy band runs down the outside of your thigh. It helps keep your knee steady when you walk and run.
   - muscles, ribmuscles, did you know. Was: They are what make your chest rise and fall.
   - muscles, face, did you know. Was: You use about 12 muscles to smile.
   - muscles, eye, did you know. Was: They are the busiest muscles in your body. They move thousands of times a day.
   - muscles, lats, name. Was: Back muscles
   - muscles, back, name. Was: Back muscles
   - bones, jaw. Was: Your jaw is the only bone in your head that can move. It opens and closes so you can chew and talk.
   - organs, spermducts, did you know. Was: Each tube is longer than your arm, but very thin.
   - organs, vagina. Was: The vagina is a stretchy tube that goes from the uterus to the outside of the body. Babies are usually born through it.
   - organs, spleen, did you know. Was: You can live without a spleen. Other organs take over its jobs.
   - organs, trachea, did you know. Was: Hard rings keep it open.
   - blood, veins, did you know. Was: All your blood tubes laid end to end would go around the world more than twice!
   - blood, heart, did you know. Was: Your heart beats about 100,000 times every day.
   - lungs, lungR. Was: Your lungs take oxygen out of the air you breathe in and pass it into your blood. They also get rid of a used-up gas called carbon dioxide.
   - lungs, lungR, did you know. Was: You breathe in and out about 20,000 times a day.
   - lungs, trachea. Was: The windpipe carries air down to your lungs. Hard rings keep it open, like the bendy hose on a vacuum cleaner.
   - digestion, smallint, did you know. Was: Stretched out, it would be longer than a bus!
   - digestion, tongue, did you know. Was: Your tongue is made of muscles, and it never gets tired.
   - digestion, gallbladder. Was: This small green bag stores bile from your liver until your food needs it.
   - digestion, stomach, did you know. Was: Your stomach can stretch to hold about a litre of food.
   - nerves, nerves, name. Was: Chest nerves
   - nerves, nerves. Was: Nerves run between your ribs and around your body. They help you breathe and feel things on your skin.
   - nerves, optic, did you know. Was: Your eyes see the world upside down. Your brain turns the picture the right way up.
   - nerves, stem. Was: The brain stem joins your brain to your spinal cord. It keeps your heart beating and your lungs breathing, even when you sleep.
   - nerves, brain, did you know. Was: Your brain uses about a fifth of all the energy your body makes.
*/
