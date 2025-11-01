
// Paste into script.js
(() => {
// Utils
const $ = sel => document.querySelector(sel);
const formatDate = d => d.toLocaleDateString(undefined, { day:'numeric', month:'short', year:'numeric' });


// Initial default - last period 27 Oct 2025
const defaultLast = new Date(2025, 9, 27); // months 0-indexed => 9 = October


const lastDateEl = $('#lastDate');
const nextDateEl = $('#nextDate');
const countdownEl = $('#countdown');
const cycleInput = $('#cycleInput');
const startBtn = $('#startPeriodBtn');
const waterBtn = $('#waterBtn');
const storyBtn = $('#storyBtn');
const jokeBtn = $('#jokeBtn');
const giftBtn = $('#giftBtn');
const moodRange = $('#moodRange');
const moodVal = $('#moodVal');
const moodNote = $('#moodNote');
const saveNote = $('#saveNote');
const historyList = $('#historyList');
const heartPop = $('#heartPop');


// Load state from localStorage
const loadState = () => JSON.parse(localStorage.getItem('myPeriodState') || '{}');
const saveState = s => localStorage.setItem('myPeriodState', JSON.stringify(s));
let state = loadState();


// initialize last date
state.lastStart = state.lastStart ? new Date(state.lastStart) : defaultLast;
state.cycle = state.cycle || parseInt(cycleInput.value, 10);
state.history = state.history || [];


function renderLast() {
lastDateEl.textContent = formatDate(new Date(state.lastStart));
}


function predictNext() {
const last = new Date(state.lastStart);
const next = new Date(last);
next.setDate(next.getDate() + state.cycle);
return next;
}


function updatePrediction() {
const next = predictNext();
nextDateEl.textContent = formatDate(next);


const today = new Date();
const diff = Math.ceil((next - today) / (1000*60*60*24));
if (diff > 0) countdownEl.textContent = `${diff} days to go`;
else if (diff === 0) countdownEl.textContent = `Starts today`;
else countdownEl.textContent = `overdue by ${Math.abs(diff)} day(s)`;
}


function renderHistory() {
historyList.innerHTML = '';
(state.history || []).slice().reverse().forEach(item => {
const li = document.createElement('li');
li.innerHTML = `<strong>${formatDate(new Date(item.date))}</strong> — note: ${item.note || '—'} `;
historyList.appendChild(li);
});
}


// initial render
renderLast();
updatePrediction();
renderHistory();
moodRange.value = state.mood || 5;
moodVal.textContent = moodRange.value;
moodNote.value = state.moodNote || '';


// cycle change
cycleInput.addEventListener('change', e => {
const v = parseInt(e.target.value, 10) || 28;
state.cycle = v; saveState(state); updatePrediction();
});


// log a new start
startBtn.addEventListener('click', () => {
const now = new Date();
state.lastStart = now;
state.history = state.history || [];
state.history.push({date: now.toISOString(), note: moodNote.value || ''});
saveState(state);
renderLast(); updatePrediction(); renderHistory();
showToast('Recorded — I love you, Sathi ❤️');
});
// water reminder (simple immediate encouragement and a gentle loop while app is open)
let waterTimer = null;
waterBtn.addEventListener('click', () => {
if (!waterTimer) {
showToast('Water reminder on — a glass every hour while this tab is open');
let count = 0;
waterBtn.textContent = '💧 Watering...';
waterTimer = setInterval(() => {
count++;
showToast(`Time for a sip 💧 — ${count}`);
}, 1000 * 60 * 60); // every hour
state.waterOn = true; saveState(state);
} else {
clearInterval(waterTimer); waterTimer = null; waterBtn.textContent = '💧 Water reminder';
showToast('Water reminder paused');
state.waterOn = false; saveState(state);
}
});
// simple tiny story generator (lovable micro-stories)
const stories = [
'A moonlit walk. You held hands, and the world felt exactly right. ❤',
'A secret note tucked in a pocket: "I love you" — she smiled all day.',
'A cup of tea, a warm blanket, and a silly movie — perfect cozy night.',
'He handed her his coffee without asking — he already knew how she liked it.',
  "They laughed over burnt toast and decided breakfast was perfect anyway.",
  "She tucked a note in his bag that simply said, 'You make today better.'",
  "They watched the sunset in silence, sharing warmth without words.",
  "He texted her, 'Get home safe.' She smiled at her screen the whole ride.",
  "They fought over the last cookie, then split it right down the middle.",
  "She wore his hoodie; he pretended not to notice, but he loved it.",
  "He held her hand tighter crossing the street, even though no cars were near.",
  "They made a playlist together called 'Us.' It played on repeat for weeks.",
  "A rainy evening, one umbrella, two happy hearts.",
  "He remembered her favorite song and played it just when she needed it most.",
  "They danced in the kitchen at midnight with no music playing.",
  "She forgot her umbrella, so he showed up with two — just in case.",
  "He brought her hot chocolate after a long day without her asking.",
  "They stayed up talking until the sky turned pink.",
  "He messaged her 'good morning' before the alarm went off.",
  "They took a walk in silence, but their hands never let go.",
  "She fell asleep mid-movie; he watched her instead.",
  "He sent her a meme just to see her laugh.",
  "They said the same thing at the same time and laughed like kids.",
  "He smiled every time her name lit up his phone.",
  "She hugged him longer than usual, and that was all he needed.",
  "They shared a single headphone and an entire world of music.",
  "He stayed up late helping her study just so she wouldn’t stress.",
  "They forgot the dinner reservation and ate ice cream instead.",
  "She surprised him with coffee on a rainy morning.",
  "He left a sticky note: 'Don’t forget — you’re amazing.'",
  "They exchanged glances across the room and both blushed.",
  "He sent her a picture of the sky because it looked like her eyes.",
  "They made pancakes shaped like hearts and laughed at the mess.",
  "He took a picture of her laughing because that was his favorite view.",
  "They shared a blanket and a thousand small stories.",
  "She caught him staring; he just smiled and said, 'What?'",
  "They planted a tiny tree together and promised to see it grow.",
  "He sent her flowers 'just because'.",
  "They sat by the window watching raindrops race down the glass.",
  "He taught her his favorite song; now it’s theirs.",
  "They baked cookies and forgot half the recipe — still tasted perfect.",
  "She teased him until he laughed so hard he cried.",
  "They spent an afternoon doing nothing and loved every second.",
  "He whispered, 'You’ve got this,' before her big day.",
  "They wrote each other letters even though they saw each other daily.",
  "He drew a little heart on her coffee cup.",
  "They shared fries and stories until the place closed.",
  "She saved every message he ever sent.",
  "He waited outside just to walk her home.",
  "They took selfies that were all blurry but full of smiles.",
  "She called him just to say goodnight, even when tired.",
  "They promised to always dance in the kitchen, no matter how old.",
  "He remembered her favorite candy from months ago.",
  "They laughed at the same bad joke and couldn’t stop.",
  "She sent him a voice note saying, 'I just miss you.'",
  "They painted together — her art looked great; his, not so much.",
  "He tied her shoelace when it came undone.",
  "They made wishes on the same shooting star.",
  "He showed up when she didn’t expect it, with her favorite snack.",
  "They built a fort from blankets and dreams.",
  "She borrowed his jacket and never gave it back.",
  "They found love in little routines — morning texts and evening calls.",
  "He carried her bag even when she said she didn’t need help.",
  "They shared a secret that made them giggle for days.",
  "She watched his favorite movie just to talk about it later.",
  "They took a detour and found their favorite spot by accident.",
  "He practiced her favorite song on guitar for weeks.",
  "They looked at old photos and laughed at their haircuts.",
  "She bought him socks with hearts because 'you always lose yours.'",
  "They raced each other to finish ice cream before it melted.",
  "He fixed her playlist and renamed it 'Smiles Only.'",
  "They slow-danced under fairy lights in their living room.",
  "She wrote his name in sand and watched the waves carry it away softly.",
  "They made a list of things to do together and lost the list — but kept doing them anyway.",
  "He called her 'my favorite reason to rush home.'",
  "They stayed up stargazing until dawn painted the sky.",
  "She baked him cookies that spelled 'thank you for being you.'",
  "They spent Sunday morning talking about everything and nothing.",
  "He saved her favorite quote as his phone wallpaper.",
  "They made breakfast together — she cooked, he burned toast.",
  "She sang his favorite song off-key; he joined anyway.",
  "They found beauty in the quiet moments.",
  "He left her a note that said, 'You are my calm.'",
  "They turned errands into adventures.",
  "She showed him her childhood photo album; he loved every story.",
  "They bought matching mugs — his said 'sun', hers said 'moon'.",
  "He texted her 'I believe in you' before her interview.",
  "They spent a rainy afternoon making paper boats.",
  "She surprised him with a homemade playlist called 'For You Only.'",
  "They walked through old streets holding hands and memories.",
  "He whispered, 'Thank you for being my favorite person.'",
  "They built a puzzle and framed it when they finished.",
  "She laughed so hard she cried; he handed her tissues and smiled.",
  "They made a deal to never go to bed angry — and kept it.",
  "He sent her sunrise pictures because she loved mornings.",
  "They cuddled under a blanket and watched cartoons.",
  "She gifted him a keychain shaped like a heart — 'so you don’t forget me.'",
  "They shared a milkshake with two straws and endless laughter.",
  "He told her, 'You’re my best decision.'",
  "They turned every small moment into a memory worth keeping.",
  "She told him, 'You make ordinary days feel like holidays.'",
  "They promised to keep choosing each other, every single day."
];


storyBtn.addEventListener('click', () => showModal('Tiny story', sampleFrom(stories)));


// jokes to lift mood
const jokes = [
  "You’re the reason I look down at my phone and smile. Then walk into a pole.",
  "Are you French? Because Eiffel for you.",
  "If kisses were snowflakes, I’d send you a blizzard.",
  "Do you have a map? I just got lost in your eyes.",
  "You’re like Wi-Fi — I feel a connection.",
  "I told my heart about you — it skipped a beat.",
  "Even Google doesn’t have what I feel for you.",
  "You must be made of copper and tellurium — because you’re Cu-Te.",
  "If loving you is a crime, I’m ready for a life sentence.",
  "You’re the peanut butter to my jelly.",
  "You must be tired — you’ve been running through my mind all day.",
  "You light up my world like nobody else.",
  "Are you a magician? Because whenever you’re around, everything else disappears.",
  "You’re my favorite place to be.",
  "If I could rearrange the alphabet, I’d put U and I together.",
  "Do you believe in love at first sight — or should I walk by again?",
  "I must be a snowflake, because I’ve fallen for you.",
  "You’re so sweet you give me cavities.",
  "You must be coffee, because you keep me up all night thinking about you.",
  "I’d never play hide and seek with you, because someone like you is impossible to find.",
  "Are you made of chocolate? Because you’re irresistible.",
  "I love you more than pizza… and that’s saying a lot.",
  "Every time I see you, I smile like an idiot.",
  "You make my heart do cartwheels.",
  "You must be a time traveler, because every moment with you feels timeless.",
  "You’re like sunshine on a rainy day.",
  "I’d share my fries with you. That’s real love.",
  "If you were a vegetable, you’d be a cute-cumber.",
  "I’m not a photographer, but I can picture us together forever.",
  "You make my heart skip more beats than my alarm clock.",
  "If I had a star for every time you made me smile, I’d have a galaxy.",
  "Are you a campfire? Because you’re hot and I want s’more.",
  "You must be a keyboard, because you’re just my type.",
  "You’re the reason I believe in good mornings.",
  "Are you Netflix? Because I could watch you for hours.",
  "You make my heart go brrr like a phone on vibrate.",
  "You’re the reason my cheeks hurt from smiling.",
  "If beauty were time, you’d be eternity.",
  "You and I are like copy and paste.",
  "You make my heart do the cha-cha.",
  "If you were a triangle, you’d be acute one.",
  "You must be a high test score, because I want to take you home and show my mom.",
  "Your hand looks heavy — can I hold it for you?",
  "Are you a charger? Because without you, I’d die.",
  "You’re the marshmallow to my hot chocolate.",
  "If you were a cat, you’d purr-fect my life.",
  "You’re like a cloud — soft, beautiful, and always making my day better.",
  "You’re the reason I check my phone every two minutes.",
  "You’re the spark that lights my everyday fireworks.",
  "You make my heart sing karaoke off-key.",
  "You’re the apple of my phone and the heart of my home screen.",
  "You’re my favorite notification.",
  "Even autocorrect knows I meant to type your name.",
  "You must be a candle, because you light up every room.",
  "You’re proof that dreams do come true.",
  "You had me at ‘Hi’ — and every word since.",
  "You’re the reason I can’t stop smiling during serious meetings.",
  "You’re like the perfect playlist — I never get tired of you.",
  "You’re the extra fries I didn’t know I needed.",
  "You’re the spark in my socket.",
  "You must be a diamond — because you shine under pressure.",
  "You’re like my morning coffee — I can’t start my day without you.",
  "You’re the calm to my chaos.",
  "You’re the melody to my Monday.",
  "You make my heart do jumping jacks.",
  "You’re the Wi-Fi signal I never want to lose.",
  "You make even traffic jams feel okay.",
  "You’re the reason my heart needs more storage.",
  "You’re like sunshine filtered through a hug.",
  "You’re the punctuation that makes my life complete.",
  "If love were a software, you’d be the premium version.",
  "You make my world spin faster than a fidget spinner.",
  "You’re the page I never want to turn.",
  "You’re the dream my alarm can’t wake me from.",
  "If kisses were code, I’d be debugging you all day.",
  "You’re the sparkle in my everyday text bubble.",
  "You make my stomach do Wi-Fi drops and reconnects.",
  "You’re the playlist that never gets old.",
  "You’re the favorite tab in my browser of life.",
  "You’re the emoji I use the most ❤️.",
  "You make my heart buffer with excitement.",
  "You’re the smooth scroll in my clunky day.",
  "You’re the password to my happiness.",
  "You’re the update I actually look forward to.",
  "You’re the cookie my browser never wants to delete.",
  "You’re the reason I never hit ‘airplane mode’.",
  "You’re the spark in my charging cable.",
  "You’re the app I open first and never close.",
  "You’re my daily dose of dopamine.",
  "You’re the reason I wear this silly grin.",
  "You’re the one I’d share my last bite with.",
  "You’re like sunshine that smells like coffee.",
  "You’re the whisper in my favorite song.",
  "You make every second feel like golden hour.",
  "You’re the only algorithm I’ll never change.",
  "You’re my favorite line of code.",
  "You’re the giggle in my Google search history.",
  "You’re the heart emoji that never fades.",
  "You make my world load faster.",
  "You’re the warmth in my Wi-Fi zone.",
  "You’re my favorite reason to procrastinate.",
  "You’re the punchline to every joke my heart tells."
];


jokeBtn.addEventListener('click', () => showModal('Cheer up 😊', sampleFrom(jokes)));


// gift ideas
const gifts = [
'A cozy robe and hot water bottle',
'A handwritten love note + chocolate',
'A small bouquet of her favorite flowers',
"A handwritten love letter sealed with a kiss 💌",
  "A box of her favorite chocolates 🍫",
  "A soft pink blanket for cozy evenings 🩷",
  "A tiny bottle with a paper note saying 'I love you' 💖",
  "A handmade bracelet with both your initials 💕",
  "A cute mug that says 'My Chonaa’s Coffee' ☕",
  "A photo frame with your favorite memory together 🖼️",
  "A scented candle with her favorite fragrance 🕯️",
  "A journal to write happy thoughts 📖",
  "A rose that never wilts (preserved or wooden) 🌹",
  "A custom phone wallpaper with both your names 💞",
  "A cute teddy bear holding a heart 🧸",
  "A surprise breakfast in bed 🍳",
  "A jar filled with 50 little notes saying 'reasons I love you' 💌",
  "A cozy pair of fluffy socks 🧦",
  "A care package with snacks and comfort items 📦",
  "A personalized necklace with her name 💎",
  "A pink scrunchie set 🩷",
  "A candle that smells like vanilla and peace 🌼",
  "A photo collage of your favorite selfies together 🖼️",
  "A handwritten poem about her 🖋️",
  "A heart-shaped keychain 🔑",
  "A basket of her favorite snacks 🍿",
  "A small succulent plant in a cute pot 🌱",
  "A box of self-care essentials (face mask, lotion, etc.) 💅",
  "A surprise delivery of flowers to her door 💐",
  "A memory scrapbook of your love story 📘",
  "A heart-shaped chocolate cake 🎂",
  "A pair of matching couple bracelets ⛓️",
  "A personalized Spotify playlist cover ❤️",
  "A ‘coupon book’ of hugs, kisses, and dates 🎟️",
  "A small bottle of her favorite perfume 💨",
  "A cute love note hidden in her bag 💌",
  "A romantic handwritten letter for each mood 💕",
  "A night lamp shaped like a moon 🌙",
  "A pair of matching phone cases 📱",
  "A silk sleep mask with 'My Chonaa' embroidered 😴",
  "A message-in-a-bottle surprise 🫙",
  "A cute heart pillow 🩷",
  "A personalized bracelet with the date you met 📅",
  "A pink tumbler for her drinks 🩷",
  "A pair of cozy slippers 🥿",
  "A necklace with a tiny red heart ❤️",
  "A digital drawing of both of you 🖌️",
  "A box filled with your printed chats and screenshots 💬",
  "A keychain with both your zodiac signs ♋♎",
  "A coffee date at her favorite café ☕",
  "A scented soap set 🫧",
  "A playlist called 'For My Chonaa' 🎧",
  "A surprise Polaroid photo moment 📸",
  "A heart-shaped pendant 💞",
  "A mini love note hidden inside a chocolate wrapper 🍫",
  "A gift card to her favorite online store 🛍️",
  "A pink hoodie that smells like you 🩷",
  "A teddy bear wearing your perfume 🧸",
  "A rose petal surprise on her desk 🌹",
  "A personalized 'open when you miss me' letter set 💌",
  "A pink tote bag with her nickname on it 👜",
  "A cute phone charm 💫",
  "A jar labeled 'Hugs in Paper Form' 🤗",
  "A framed quote saying 'You are my calm' 🖋️",
  "A small handmade friendship bracelet 🧶",
  "A cozy movie night box with popcorn and candy 🍿",
  "A candle that says 'Love You More' 🕯️",
  "A little book of inside jokes 📓",
  "A necklace with your initials engraved 🔠",
  "A DIY 'comfort kit' for her period days 💖",
  "A love coupon that says 'Redeem for one forehead kiss' 😘",
  "A heart-shaped lock with your initials 🔒",
  "A pink rose bouquet 🌷",
  "A surprise note inside her lunchbox 💌",
  "A small pouch filled with her favorite candies 🍬",
  "A cute journal titled 'My Thoughts and Dreams' ✨",
  "A soft towel robe 🧺",
  "A couple’s name bracelet set 💞",
  "A candlelight dinner at home 🍽️",
  "A calendar marked with all your special dates 📅",
  "A playlist called 'Her Smile Playlist' 🎵",
  "A box of tea with a note: 'For peaceful days' ☕",
  "A custom lock screen that says 'Trishik ❤️ Sathi' 📱",
  "A personalized love map of where you first met 🗺️",
  "A framed photo of both of you laughing 🖼️",
  "A bath bomb set for relaxation 🛁",
  "A small silver ring 💍",
  "A heartfelt note that says 'You mean the world to me' 🌍",
  "A pink beanie with a heart patch 🩷",
  "A little jar labeled 'Kisses for My Chonaa' 💋",
  "A love jar with mini origami hearts 💌",
  "A surprise video montage of your memories 🎥",
  "A custom 'Good Morning' message alarm sound 🌞",
  "A warm scarf with your scent 🧣",
  "A rose-shaped candle 🌹",
  "A personalized iPhone wallpaper with her name ✨",
  "A bracelet that says 'Forever Yours' 💕",
  "A basket of skincare and self-care goodies 🧴",
  "A letter that starts with 'To my love, Sathi...' 💖",
  "A 'Chonaa’s Happy Box' full of snacks and small gifts 🎁",
  "A soft toy that plays your voice note 🧸",
  "A surprise handwritten note under her pillow 🛏️",
  "A pink notebook that says 'Her Heart' 🩷",
  "A jar full of folded hearts with love quotes 💌",
  "A message card that says 'You’re my home' 🏡",
  "A framed print that says 'Love, Always — Trishik' 💕"
];


giftBtn.addEventListener('click', () => showModal('Sweet gift idea', sampleFrom(gifts)));


// mood range
moodRange.addEventListener('input', () => {
moodVal.textContent = moodRange.value;
});


saveNote.addEventListener('click', () => {
state.mood = parseInt(moodRange.value, 10);
state.moodNote = moodNote.value;
saveState(state);
showToast('Saved your note ❤');
});


// helper UI modals and toasts
function sampleFrom(arr){return arr[Math.floor(Math.random()*arr.length)];}


function showModal(title, text){
alert(title + '\n\n' + text);
}


function showToast(msg){
heartPop.classList.add('pop');
heartPop.textContent = '❤';
setTimeout(()=> heartPop.classList.remove('pop'), 300);
// short browser notification if permission granted
if (window.Notification && Notification.permission === 'granted'){
new Notification('My Period', {body: msg, icon: ''});
}
}
// request notification permission on first user interaction
document.addEventListener('click', function onFirst(){
if (window.Notification && Notification.permission === 'default'){
Notification.requestPermission();
}
document.removeEventListener('click', onFirst);
});


// simple fertile window info
$('#markFertile').addEventListener('click', ()=>{
const last = new Date(state.lastStart);
const fertileStart = new Date(last); fertileStart.setDate(fertileStart.getDate() + state.cycle - 14);
const fertileEnd = new Date(fertileStart); fertileEnd.setDate(fertileEnd.getDate() + 5);
showModal('Fertile window', `Estimated: ${formatDate(fertileStart)} — ${formatDate(fertileEnd)} \n(estimated)`);
});


// heart pop surprise
heartPop.addEventListener('click', ()=>{
showModal('For Sathi ❤', 'You are loved. Today and always. - Trishik');
});


// update countdown every hour
setInterval(updatePrediction, 1000 * 60 * 60);


if ("serviceWorker" in navigator) {
  window.addEventListener("load", function() {
    navigator.serviceWorker.register("serviceworker.js").then(() => {
      console.log("Service Worker Registered");
    });
  });
}
// Splash fade-out
window.addEventListener("load", () => {
  const splash = document.getElementById("splash");
  setTimeout(() => {
    splash.classList.add("hide-splash");
  }, 1800); // show splash ~1.8s
});




})();

