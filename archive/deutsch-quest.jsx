import { useState, useEffect, useRef } from 'react';
import {
  Volume2, Check, X, Flame, ArrowRight, Home, Sparkles, Lock, Zap, ChevronLeft,
  Star, CheckCircle2, RotateCcw, PartyPopper, HelpCircle, CloudOff, Send,
  Lightbulb, GraduationCap, Mic, Headphones
} from 'lucide-react';

const C = {
  bg: '#FBF6EC', bgSoft: '#F4EDDD', ink: '#1F1A14', inkSoft: '#5C5246',
  red: '#C93F3A', redDeep: '#A52F2B', gold: '#D4A63C', goldSoft: '#E8C873',
  green: '#2F6B47', border: '#D9CFBA',
};

const Styles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,700;0,9..144,900&family=Manrope:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;600&display=swap');
    .font-display{font-family:'Fraunces',serif;font-optical-sizing:auto}
    .font-body{font-family:'Manrope',system-ui,sans-serif}
    .font-mono{font-family:'JetBrains Mono',monospace}
    .paper{background-color:${C.bg};background-image:radial-gradient(circle at 1px 1px,rgba(31,26,20,0.04) 1px,transparent 0);background-size:24px 24px}
    .grain::before{content:'';position:absolute;inset:0;pointer-events:none;opacity:.35;mix-blend-mode:multiply;background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.25'/%3E%3C/svg%3E")}
    @keyframes pop{0%{transform:scale(.8);opacity:0}50%{transform:scale(1.08)}100%{transform:scale(1);opacity:1}}
    .anim-pop{animation:pop .35s cubic-bezier(0.34,1.56,0.64,1)}
    @keyframes shake{0%,100%{transform:translateX(0)}25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}
    .anim-shake{animation:shake .35s ease-in-out}
    @keyframes rise{from{transform:translateY(12px);opacity:0}to{transform:translateY(0);opacity:1}}
    .anim-rise{animation:rise .4s ease-out both}
    @keyframes slide-up{from{transform:translateY(100%)}to{transform:translateY(0)}}
    .anim-slide-up{animation:slide-up .3s cubic-bezier(0.2,0.9,0.3,1)}
    @keyframes bounce-dot{0%,80%,100%{opacity:.3;transform:translateY(0)}40%{opacity:1;transform:translateY(-4px)}}
    .bounce-dot{animation:bounce-dot 1.2s infinite}
    .btn-tactile{transition:all .12s ease;box-shadow:0 3px 0 0 var(--sc,${C.ink})}
    .btn-tactile:active:not(:disabled){transform:translateY(3px);box-shadow:0 0 0 0 var(--sc,${C.ink})}
    .stamp{display:inline-block;transform:rotate(-3deg);border:2px solid currentColor;padding:2px 10px;font-family:'Fraunces',serif;font-weight:700;letter-spacing:.05em;text-transform:uppercase;font-size:11px}
    .dashed-box{background-image:repeating-linear-gradient(0deg,${C.border},${C.border} 6px,transparent 6px,transparent 12px),repeating-linear-gradient(90deg,${C.border},${C.border} 6px,transparent 6px,transparent 12px),repeating-linear-gradient(180deg,${C.border},${C.border} 6px,transparent 6px,transparent 12px),repeating-linear-gradient(270deg,${C.border},${C.border} 6px,transparent 6px,transparent 12px);background-size:2px 100%,100% 2px,2px 100%,100% 2px;background-position:0 0,0 0,100% 0,0 100%;background-repeat:no-repeat}
    input:focus,button:focus,textarea:focus{outline:none}
    input:focus-visible,textarea:focus-visible{outline:2px solid ${C.red};outline-offset:2px}
  `}</style>
);

// ============ CONCEPTS ============
const CONCEPTS = {
  'greetings': { label: 'German greetings', rule: 'Hallo works any time. Guten Morgen = morning, Guten Tag = daytime, Guten Abend = evening. Tschüss is casual bye; Auf Wiedersehen is formal.' },
  'heissen': { label: 'The verb heißen (to be called)', rule: 'In German you say "I am called", not "My name is". ich heiße, du heißt, er/sie/es heißt, wir heißen. Example: Ich heiße Anna.' },
  'sein': { label: 'The verb sein (to be)', rule: 'Irregular and most-used. ich bin, du bist, er/sie/es ist, wir sind, ihr seid, sie/Sie sind. Example: Du bist nett.' },
  'pronouns': { label: 'German pronouns', rule: 'ich (I), du (casual you), er/sie/es (he/she/it), wir (we), ihr (y\'all), sie/Sie (they / formal You). Capitalized Sie is always formal.' },
  'du-sie': { label: 'du vs. Sie (formality)', rule: 'du: friends, kids, family. Sie: adults you don\'t know, teachers, strangers. When in doubt with an adult, use Sie.' },
  'kommen-aus': { label: 'Saying where you are from', rule: '"Ich komme aus X" = "I come from X". kommen = to come, aus = from.' },
  'question-names': { label: 'Asking for a name', rule: '"Wie heißt du?" = "What are you called?" (casual). Formal: "Wie heißen Sie?".' },
  'numbers-0-20': { label: 'Numbers 0 to 20', rule: 'eins, zwei, drei, vier, fünf, sechs, sieben, acht, neun, zehn. Teens add -zehn: dreizehn=13. Special: elf(11), zwölf(12), sechzehn, siebzehn.' },
  'numbers-backward': { label: 'The backward pattern 21 to 99', rule: 'Ones digit FIRST, then "und", then tens. 21 = einundzwanzig (one-and-twenty). 56 = sechsundfünfzig.' },
  'age': { label: 'Talking about age', rule: 'Germans ARE an age, they don\'t HAVE one. "Ich bin 13 Jahre alt". Casual: just "Ich bin dreizehn".' },
  'age-question': { label: 'Asking someone\'s age', rule: '"Wie alt bist du?" (casual) or "Wie alt sind Sie?" (formal). bist with du, sind with Sie.' },
  'family-vocab': { label: 'Family vocabulary', rule: 'die Mutter, der Vater, die Schwester, der Bruder, die Oma, der Opa, die Eltern (plural), das Kind.' },
  'noun-genders': { label: 'Noun genders (der/die/das)', rule: 'Every noun has a gender: masculine (der), feminine (die), neuter (das). Memorize the article WITH the word.' },
  'mein-meine': { label: 'mein / meine (my)', rule: 'mein with masculine/neuter: mein Vater, mein Kind. meine with feminine/plural: meine Mutter, meine Eltern.' },
  'das-ist': { label: 'Introducing with "Das ist..."', rule: '"Das ist..." = "This is..." Use it to introduce people. Example: Das ist meine Schwester.' },
  'colors': { label: 'Colors in German', rule: 'rot, blau, gelb, grün, orange, lila, rosa, schwarz, weiß, braun, grau. They don\'t change form after "ist": Das Auto ist rot.' },
  'color-sentences': { label: 'Saying what color something is', rule: 'Pattern: [noun] + ist + [color]. Das Auto ist blau. Die Blume ist rot.' },
  'objects-vocab': { label: 'Everyday objects', rule: 'das Auto, das Haus, das Buch, der Ball, die Blume, der Apfel, der Himmel, der Baum. Always learn the article with the noun.' },
  'favorite-color': { label: 'My favorite color', rule: 'Lieblings- + noun = favorite X. Lieblingsfarbe = favorite color. Meine Lieblingsfarbe ist blau.' },
  'days-week': { label: 'Days of the week', rule: 'Montag, Dienstag, Mittwoch, Donnerstag, Freitag, Samstag, Sonntag. All masculine (der), but usually used without articles.' },
  'time-words': { label: 'Today, tomorrow, yesterday', rule: 'heute = today, morgen (lowercase) = tomorrow, gestern = yesterday. Capital "Morgen" means morning.' },
  'am-prep': { label: 'Saying "on Monday"', rule: 'Use "am" + day. Am Montag = on Monday. Am Wochenende = on the weekend.' },
  'haben': { label: 'The verb haben (to have)', rule: 'ich habe, du hast, er/sie/es hat, wir haben, ihr habt, sie/Sie haben. Second most-used verb after sein.' },
  'ein-eine': { label: 'ein / eine (a / an)', rule: 'ein with masculine and neuter (ein Bruder, ein Buch). eine with feminine (eine Schwester). After haben, masculine ein becomes einen: Ich habe einen Bruder.' },
  'haben-idioms': { label: 'Haben idioms', rule: 'Where English says "I am", German often says "I have": Ich habe Hunger (I\'m hungry), Ich habe Durst (I\'m thirsty), Ich habe Zeit (I have time).' },
  'school-subjects': { label: 'School subjects', rule: 'Mathe, Deutsch, Englisch, Geschichte, Kunst, Sport, Musik, Biologie, Physik, Erdkunde. Usually used without an article.' },
  'school-vocab': { label: 'School things', rule: 'das Buch, das Heft, der Stift, der Bleistift, der Rucksack, die Tasche, der Lehrer, die Lehrerin. "-in" often marks a female version of a job.' },
  'school-schedule': { label: 'Talking about your schedule', rule: 'Combine "am" + day + haben + subject. Am Montag habe ich Mathe. Ich habe am Dienstag Englisch.' },
  'school-opinions': { label: 'Opinions with "Wie findest du...?"', rule: '"Wie findest du X?" = "What do you think of X?". Answer with "Ich finde X + [opinion]". Opinions: gut, schlecht, toll, langweilig, interessant, einfach, schwer.' },
  'food-vocab': { label: 'Food vocabulary', rule: 'das Brot, der Apfel, die Banane, das Ei, der Käse, die Pizza, die Schokolade, der Kuchen, die Nudeln.' },
  'drinks-vocab': { label: 'Drinks vocabulary', rule: 'das Wasser, der Saft, die Milch, der Tee, der Kaffee, die Limonade.' },
  'moegen': { label: 'The verb mögen (to like)', rule: 'ich mag, du magst, er/sie/es mag, wir mögen, ihr mögt, sie/Sie mögen. Note: ich and er/sie/es are both "mag" (irregular).' },
  'meals': { label: 'Meals of the day', rule: 'das Frühstück (breakfast), das Mittagessen (lunch), das Abendessen (dinner).' },
};

// ============ LESSONS ============
const L1 = {
  id: 'a1-1', level: 'A1', number: 1, title: 'Hallo!', subtitle: 'Greetings & introducing yourself',
  description: "Learn how to say hi, share your name, and tell people where you're from.",
  grammar: [
    { heading: 'Greetings', body: "German has different ways to say hello depending on the time of day. Here are the most common ones:", examples: [
      { de: 'Hallo!', en: 'Hi! (any time, casual)' }, { de: 'Guten Morgen!', en: 'Good morning!' }, { de: 'Guten Tag!', en: 'Good day! (the standard "hello")' },
      { de: 'Guten Abend!', en: 'Good evening!' }, { de: 'Tschüss!', en: 'Bye! (casual)' }, { de: 'Auf Wiedersehen!', en: 'Goodbye (formal/polite)' },
    ]},
    { heading: 'What is a pronoun?', body: "In English, words like I, you, he, she, we are called PRONOUNS. They take the place of a name. Instead of 'Anna is tired,' you can say 'She is tired.' German has pronouns too:", examples: [
      { de: 'ich', en: 'I' }, { de: 'du', en: 'you (one friend)' }, { de: 'er', en: 'he' }, { de: 'sie', en: 'she' }, { de: 'es', en: 'it' },
      { de: 'wir', en: 'we' }, { de: 'ihr', en: "you (a group, like 'y'all')" }, { de: 'sie / Sie', en: "they / You (formal, capital S)" },
    ]},
    { heading: 'Verb conjugation', body: "In English, verbs change depending on who does the action: I am, you are, he is. That's CONJUGATION. German does this even more. Here is sein (to be):", examples: [
      { de: 'ich bin', en: 'I am' }, { de: 'du bist', en: 'you are' }, { de: 'er / sie / es ist', en: 'he / she / it is' },
      { de: 'wir sind', en: 'we are' }, { de: 'ihr seid', en: "y'all are" }, { de: 'sie / Sie sind', en: 'they / You (formal) are' },
    ], tip: "bin, bist, ist, sind, seid, sind. Say them out loud. This is THE most important verb in German." },
    { heading: 'The verb heißen (to be called)', body: "To say your name in German, you don't say 'my name is', you say 'I am called' using heißen:", examples: [
      { de: 'ich heiße', en: "I'm called / My name is" }, { de: 'du heißt', en: "your name is (casual)" },
      { de: 'er / sie heißt', en: "his / her name is" }, { de: 'wir heißen', en: "our names are" },
    ], tip: "The letter ß is called 'eszett' and sounds like 'ss'. So 'heißen' = 'heissen'." },
    { heading: 'Formal vs. casual: du vs. Sie', body: "Big German rule! When you talk to someone, you pick one of two words for 'you':", examples: [
      { de: 'du', en: 'for friends, classmates, kids, family' },
      { de: 'Sie', en: 'for adults you don\'t know, teachers, strangers, shopkeepers' },
    ], tip: "When in doubt with an adult, use Sie. Sie is ALWAYS capitalized when it means 'you (formal)'." },
    { heading: "Ready?", body: "You've got the basics. Time to practice with 10 exercises. Don't worry about perfection, you can retry anything you miss. Viel Spaß!", examples: [] },
  ],
  exercises: [
    { type: 'multiple-choice', prompt: 'What does "Guten Morgen!" mean?', options: ['Good morning!', 'Good night!', 'Good evening!', 'Goodbye!'], correct: 0, concept: 'greetings' },
    { type: 'fill-blank', prompt: 'Complete the sentence:', sentenceBefore: 'Ich', sentenceAfter: 'Max.', options: ['heiße', 'heißt', 'heißen', 'bist'], correct: 0, hint: 'Which form of "heißen" goes with "ich"?', concept: 'heissen' },
    { type: 'translate-de-en', prompt: 'Translate to English:', german: 'Ich komme aus Berlin.', wordBank: ['from', 'Berlin', 'come', 'I', 'am', 'go', 'to'], correct: ['I', 'come', 'from', 'Berlin'], concept: 'kommen-aus' },
    { type: 'match-pairs', prompt: 'Match each pronoun to the correct form of "sein" (to be):', leftHeader: 'Pronoun', rightHeader: 'Form of "sein"', pairs: [{ left: 'ich', right: 'bin' }, { left: 'du', right: 'bist' }, { left: 'er', right: 'ist' }, { left: 'wir', right: 'sind' }], concept: 'sein' },
    { type: 'listen-choose', prompt: 'Listen and select what you hear:', audio: 'Wie heißt du?', options: [{ text: 'Wie heißt du?', translation: "What's your name? (casual)" }, { text: 'Wie geht es dir?', translation: 'How are you?' }, { text: 'Woher kommst du?', translation: 'Where are you from?' }, { text: 'Wer bist du?', translation: 'Who are you?' }], correct: 0, concept: 'question-names' },
    { type: 'translate-en-de', prompt: 'Translate to German:', english: 'My name is Anna.', wordBank: ['Ich', 'heiße', 'Anna', 'bin', 'ist', 'du', 'mein'], correct: ['Ich', 'heiße', 'Anna'], hint: 'In German you say "I am called..." not "My name is..."', concept: 'heissen' },
    { type: 'multiple-choice', prompt: 'Which pronoun means "we"?', options: ['ihr', 'wir', 'sie', 'du'], correct: 1, concept: 'pronouns' },
    { type: 'fill-blank', prompt: 'Choose the correct verb form:', sentenceBefore: 'Du', sentenceAfter: 'sehr nett.', options: ['bist', 'bin', 'ist', 'seid'], correct: 0, hint: '"Du" takes which form of "sein"?', concept: 'sein' },
    { type: 'formality', prompt: "You're meeting your friend's grandmother for the first time. How should you greet her?", options: [{ text: 'Hallo!', label: 'Very casual' }, { text: 'Guten Tag!', label: 'Polite and appropriate' }, { text: 'Hi!', label: 'Very casual' }, { text: 'Tschüss!', label: 'This means "bye"!' }], correct: 1, explanation: 'With adults you don\'t know well, "Guten Tag!" is respectful. Save "Hallo!" for friends and kids.', concept: 'du-sie' },
    { type: 'complete-dialogue', prompt: 'Complete the conversation:', dialogue: [{ speaker: 'Mia', line: 'Hallo! Wie heißt du?' }, { speaker: 'Lukas', line: 'Ich ___ Lukas. Und du?', isBlank: true }, { speaker: 'Mia', line: 'Ich heiße Mia. Woher kommst du?' }, { speaker: 'Lukas', line: 'Ich komme aus Hamburg.' }], options: ['heiße', 'heißt', 'bist', 'sind'], correct: 0, concept: 'heissen' },
  ],
};

const L2 = {
  id: 'a1-2', level: 'A1', number: 2, title: 'Zahlen & Alter', subtitle: 'Numbers and how old you are',
  description: "Count from zero to one hundred, and learn how to ask and answer about age.",
  grammar: [
    { heading: 'Numbers 0 to 10', body: "Let's start small. Just like 'one, two, three' in English, German has its own counting words. A few sound close to English, others are totally different.", examples: [
      { de: 'null', en: '0' }, { de: 'eins', en: '1' }, { de: 'zwei', en: '2' }, { de: 'drei', en: '3' }, { de: 'vier', en: '4' },
      { de: 'fünf', en: '5' }, { de: 'sechs', en: '6' }, { de: 'sieben', en: '7' }, { de: 'acht', en: '8' }, { de: 'neun', en: '9' }, { de: 'zehn', en: '10' },
    ], tip: "Notice 'drei' sounds like 'three' and 'acht' sounds a bit like 'eight'. English and German share a common ancestor." },
    { heading: 'Numbers 11 to 20', body: "These are the 'teens'. German mostly adds '-zehn' (ten) at the end. Two special cases: 11 and 12 are their own words.", examples: [
      { de: 'elf', en: '11 (special)' }, { de: 'zwölf', en: '12 (special)' }, { de: 'dreizehn', en: '13 (drei + zehn)' },
      { de: 'vierzehn', en: '14' }, { de: 'fünfzehn', en: '15' }, { de: 'sechzehn', en: '16 (drops the s)' },
      { de: 'siebzehn', en: '17 (drops the -en)' }, { de: 'achtzehn', en: '18' }, { de: 'neunzehn', en: '19' }, { de: 'zwanzig', en: '20' },
    ], tip: "Two tricky ones: sechzehn (not sechszehn) and siebzehn (not siebenzehn)." },
    { heading: 'Numbers 21+ (the backward trick)', body: "Here is where German gets weird and fun. For numbers like 21, 35, 47, Germans say them BACKWARDS. Instead of 'twenty-one', they say 'one-and-twenty'.", examples: [
      { de: 'einundzwanzig', en: '21 = eins + und (and) + zwanzig' }, { de: 'zweiundzwanzig', en: '22 = two-and-twenty' },
      { de: 'fünfunddreißig', en: '35 = five-and-thirty' }, { de: 'siebenundvierzig', en: '47 = seven-and-forty' },
    ], tip: "Ones digit comes FIRST, then 'und', then the tens. So 42 = zweiundvierzig, not vierzigundzwei." },
    { heading: 'The tens: 30, 40, 50...', body: "The word for 20 is zwanzig. From 30 onwards most follow: number + 'zig'. One exception: 30 ends in 'ßig'.", examples: [
      { de: 'dreißig', en: '30 (special, ends in -ßig)' }, { de: 'vierzig', en: '40' }, { de: 'fünfzig', en: '50' },
      { de: 'sechzig', en: '60' }, { de: 'siebzig', en: '70' }, { de: 'achtzig', en: '80' }, { de: 'neunzig', en: '90' }, { de: 'hundert', en: '100' },
    ]},
    { heading: 'Asking and telling age', body: "In German, you do not 'have' an age. You ARE a certain age, using sein from Lesson 1.", examples: [
      { de: 'Wie alt bist du?', en: 'How old are you? (casual)' }, { de: 'Wie alt sind Sie?', en: 'How old are you? (formal)' },
      { de: 'Ich bin 13 Jahre alt.', en: "I'm 13 years old." }, { de: 'Ich bin zwölf.', en: "I'm twelve. (short)" }, { de: 'Er ist fünfzehn Jahre alt.', en: "He's 15 years old." },
    ], tip: "Jahre = years. You can drop 'Jahre alt' casually: 'Ich bin dreizehn'." },
    { heading: "Ready to practice?", body: "You just learned to count to 100 and talk about age. Time for 10 exercises. Los geht's!", examples: [] },
  ],
  exercises: [
    { type: 'multiple-choice', prompt: 'What number is "sieben"?', options: ['6', '7', '8', '9'], correct: 1, concept: 'numbers-0-20' },
    { type: 'match-pairs', prompt: 'Match the number words to their digits:', leftHeader: 'German', rightHeader: 'Number', pairs: [{ left: 'drei', right: '3' }, { left: 'neun', right: '9' }, { left: 'zwölf', right: '12' }, { left: 'zwanzig', right: '20' }], concept: 'numbers-0-20' },
    { type: 'listen-choose', prompt: 'Listen and pick the number you hear:', audio: 'fünfzehn', options: [{ text: 'fünf', translation: '5' }, { text: 'fünfzig', translation: '50' }, { text: 'fünfzehn', translation: '15' }, { text: 'fünfundzwanzig', translation: '25' }], correct: 2, hint: "Listen for the 'zehn' ending.", concept: 'numbers-0-20' },
    { type: 'fill-blank', prompt: 'Complete the sentence:', sentenceBefore: 'Ich bin', sentenceAfter: 'Jahre alt.', options: ['dreizehn', 'dreizig', 'dreißig', 'drei zehn'], correct: 0, hint: '"thirteen" = "three" + "ten" joined.', concept: 'numbers-0-20' },
    { type: 'multiple-choice', prompt: 'Which is the correct way to say "21" in German?', options: ['zwanzigundeins', 'einundzwanzig', 'zwanzigeins', 'einzwanzig'], correct: 1, explanation: 'Ones digit first: ein (1) + und + zwanzig (20).', concept: 'numbers-backward' },
    { type: 'translate-de-en', prompt: 'Translate to English:', german: 'Meine Schwester ist fünfzehn Jahre alt.', wordBank: ['My', 'sister', 'is', 'brother', 'years', 'old', 'fifteen', 'fifty', 'am'], correct: ['My', 'sister', 'is', 'fifteen', 'years', 'old'], concept: 'age' },
    { type: 'translate-en-de', prompt: 'Translate to German (casual):', english: 'How old are you?', wordBank: ['Wie', 'alt', 'bist', 'du', 'sind', 'Sie', 'ist', 'er'], correct: ['Wie', 'alt', 'bist', 'du'], hint: 'Casual "you" = du. Which form of sein goes with du?', concept: 'age-question' },
    { type: 'listen-choose', prompt: 'Listen and pick the sentence:', audio: 'Ich bin achtundzwanzig.', options: [{ text: 'Ich bin achtundzwanzig.', translation: "I'm 28." }, { text: 'Ich bin zweiundachtzig.', translation: "I'm 82." }, { text: 'Ich bin achtzehn.', translation: "I'm 18." }, { text: 'Ich bin achtzig.', translation: "I'm 80." }], correct: 0, concept: 'numbers-backward' },
    { type: 'fill-blank', prompt: 'What is "56" in German?', sentenceBefore: '56 =', sentenceAfter: '', options: ['sechsundfünfzig', 'fünfundsechzig', 'fünfzigsechs', 'sechsundfünfzehn'], correct: 0, hint: 'Ones first, then "und", then tens. 6 + und + 50.', concept: 'numbers-backward' },
    { type: 'complete-dialogue', prompt: 'Complete the conversation:', dialogue: [{ speaker: 'Anna', line: 'Hallo! Wie alt bist du?' }, { speaker: 'Tim', line: 'Ich ___ vierzehn Jahre alt. Und du?', isBlank: true }, { speaker: 'Anna', line: 'Ich bin dreizehn.' }], options: ['bin', 'bist', 'ist', 'sind'], correct: 0, hint: '"Ich" takes which form of sein?', concept: 'sein' },
  ],
};

const L3 = {
  id: 'a1-3', level: 'A1', number: 3, title: 'Meine Familie', subtitle: 'Talking about your family',
  description: "Learn family vocabulary, how German nouns have genders (der/die/das), and how to say 'my'.",
  grammar: [
    { heading: 'Family members', body: "Let's meet the family. Each German noun always comes with its article ('der', 'die', or 'das'), which tells you its gender. Learn each word together with its article.", examples: [
      { de: 'die Mutter', en: 'the mother' }, { de: 'der Vater', en: 'the father' }, { de: 'die Schwester', en: 'the sister' },
      { de: 'der Bruder', en: 'the brother' }, { de: 'die Oma', en: 'the grandma' }, { de: 'der Opa', en: 'the grandpa' },
      { de: 'die Eltern', en: 'the parents (always plural)' }, { de: 'das Kind', en: 'the child' },
    ]},
    { heading: 'Why do nouns have genders?', body: "In English, 'the' is just 'the'. In German, every noun gets a gender: masculine (der), feminine (die), or neuter (das). No neat rule for guessing, so memorize each noun WITH its article.", examples: [
      { de: 'der Vater', en: 'masculine' }, { de: 'die Mutter', en: 'feminine' }, { de: 'das Kind', en: 'neuter' },
    ], tip: "Don't stress about gender. Even advanced learners get it wrong. Memorize the article as part of the word." },
    { heading: 'Introducing people with "Das ist..."', body: '"Das ist..." means "This is..." or "That is...". The easiest way to introduce people.', examples: [
      { de: 'Das ist Anna.', en: 'That is Anna.' }, { de: 'Das ist meine Mutter.', en: 'That is my mother.' },
      { de: 'Das ist mein Bruder.', en: 'That is my brother.' }, { de: 'Das ist mein Opa.', en: 'That is my grandpa.' },
    ]},
    { heading: 'Saying "my" — mein or meine?', body: "German has two forms for 'my', depending on the noun's gender:", examples: [
      { de: 'mein Vater', en: 'my father (masculine → mein)' }, { de: 'mein Bruder', en: 'my brother (masculine → mein)' },
      { de: 'mein Kind', en: 'my child (neuter → mein)' }, { de: 'meine Mutter', en: 'my mother (feminine → meine)' },
      { de: 'meine Schwester', en: 'my sister (feminine → meine)' }, { de: 'meine Eltern', en: 'my parents (plural → meine)' },
    ], tip: "Quick rule: mein with der/das nouns. meine with die nouns and plurals." },
    { heading: 'Putting it together', body: "Now you can introduce your family. A few sentences to sit with:", examples: [
      { de: 'Das ist meine Familie.', en: 'This is my family.' }, { de: 'Meine Mutter heißt Sara.', en: 'My mother is called Sara.' },
      { de: 'Mein Vater ist nett.', en: 'My father is nice.' }, { de: 'Meine Oma ist 72 Jahre alt.', en: 'My grandma is 72 years old.' },
    ], tip: "Your old verbs are still here: heißen, sein. You're stacking pieces, not starting over." },
    { heading: "Ready?", body: "Ten exercises on family vocabulary, gender, and mein/meine. Los geht's!", examples: [] },
  ],
  exercises: [
    { type: 'multiple-choice', prompt: 'What does "Bruder" mean?', options: ['sister', 'brother', 'father', 'grandfather'], correct: 1, concept: 'family-vocab' },
    { type: 'match-pairs', prompt: 'Match each English word to its German form (with article):', leftHeader: 'English', rightHeader: 'Deutsch', pairs: [{ left: 'mother', right: 'die Mutter' }, { left: 'father', right: 'der Vater' }, { left: 'child', right: 'das Kind' }, { left: 'grandpa', right: 'der Opa' }], concept: 'family-vocab' },
    { type: 'multiple-choice', prompt: 'Which is correct for "mother"?', options: ['der Mutter', 'die Mutter', 'das Mutter', 'den Mutter'], correct: 1, explanation: 'Mutter is feminine, so it takes die. Always learn the article with the noun.', concept: 'noun-genders' },
    { type: 'fill-blank', prompt: 'Complete the sentence:', sentenceBefore: 'Das ist', sentenceAfter: 'Vater.', options: ['mein', 'meine', 'meins', 'meiner'], correct: 0, hint: 'Vater is masculine (der Vater). Masculine takes "mein".', concept: 'mein-meine' },
    { type: 'fill-blank', prompt: 'Complete the sentence:', sentenceBefore: 'Das ist', sentenceAfter: 'Schwester.', options: ['mein', 'meine', 'meins', 'meiner'], correct: 1, hint: 'Schwester is feminine (die Schwester). Feminine takes "meine".', concept: 'mein-meine' },
    { type: 'listen-choose', prompt: 'Listen and pick what you hear:', audio: 'Meine Eltern sind nett.', options: [{ text: 'Meine Eltern sind nett.', translation: 'My parents are nice.' }, { text: 'Mein Vater ist nett.', translation: 'My father is nice.' }, { text: 'Meine Oma ist alt.', translation: 'My grandma is old.' }, { text: 'Mein Bruder ist klein.', translation: 'My brother is small.' }], correct: 0, concept: 'family-vocab' },
    { type: 'translate-de-en', prompt: 'Translate to English:', german: 'Mein Bruder heißt Tim.', wordBank: ['My', 'sister', 'brother', 'is', 'called', 'Tim', 'am', 'named'], correct: ['My', 'brother', 'is', 'called', 'Tim'], concept: 'mein-meine' },
    { type: 'translate-en-de', prompt: 'Translate to German:', english: 'That is my grandma.', wordBank: ['Das', 'ist', 'meine', 'mein', 'Oma', 'Opa', 'heißt', 'bin'], correct: ['Das', 'ist', 'meine', 'Oma'], hint: 'Oma is feminine (die Oma), so "my" becomes meine.', concept: 'das-ist' },
    { type: 'multiple-choice', prompt: 'Which word means "parents"?', options: ['Kinder', 'Eltern', 'Geschwister', 'Familie'], correct: 1, explanation: '"Eltern" means parents and is always plural in German.', concept: 'family-vocab' },
    { type: 'complete-dialogue', prompt: 'Complete the conversation:', dialogue: [{ speaker: 'Mia', line: 'Wer ist das?' }, { speaker: 'Ben', line: 'Das ist meine Schwester. Sie ___ Lena.', isBlank: true }, { speaker: 'Mia', line: 'Schön dich kennenzulernen, Lena!' }], options: ['heißt', 'heißen', 'ist', 'bist'], correct: 0, hint: '"Sie" (she) takes which form of heißen?', concept: 'heissen' },
  ],
};

const L4 = {
  id: 'a1-4', level: 'A1', number: 4, title: 'Farben', subtitle: 'Colors and describing things',
  description: "Learn the colors and describe what's around you.",
  grammar: [
    { heading: 'The colors', body: "Colors in German are easy to learn. A few even sound like English! Just remember: you use them the same way as any other describing word.", examples: [
      { de: 'rot', en: 'red' }, { de: 'blau', en: 'blue' }, { de: 'gelb', en: 'yellow' }, { de: 'grün', en: 'green' },
      { de: 'orange', en: 'orange' }, { de: 'lila', en: 'purple' }, { de: 'rosa', en: 'pink' }, { de: 'schwarz', en: 'black' },
      { de: 'weiß', en: 'white' }, { de: 'braun', en: 'brown' }, { de: 'grau', en: 'gray' },
    ], tip: "Notice: braun (brown), grün (green), blau (blue), rot (red) all sound like English cousins. Easy wins." },
    { heading: 'Saying what color something is', body: "To say something IS a color, use the verb sein you already know. Pattern: [thing] + ist + [color].", examples: [
      { de: 'Das Auto ist rot.', en: 'The car is red.' }, { de: 'Das Haus ist weiß.', en: 'The house is white.' },
      { de: 'Der Ball ist blau.', en: 'The ball is blue.' }, { de: 'Die Blume ist gelb.', en: 'The flower is yellow.' },
    ], tip: "You don't change the color word here. 'rot' stays 'rot' whether the noun is der, die, or das." },
    { heading: 'Some new objects', body: "Here are some everyday things to describe. Remember: learn each one with its article.", examples: [
      { de: 'das Auto', en: 'the car' }, { de: 'das Haus', en: 'the house' }, { de: 'das Buch', en: 'the book' },
      { de: 'der Ball', en: 'the ball' }, { de: 'die Blume', en: 'the flower' }, { de: 'der Apfel', en: 'the apple' },
      { de: 'der Himmel', en: 'the sky' }, { de: 'der Baum', en: 'the tree' },
    ]},
    { heading: 'Asking about color', body: "To ask what color something is: \"Welche Farbe hat...?\" (literally \"Which color has...?\"). The word Farbe means color.", examples: [
      { de: 'Welche Farbe hat der Apfel?', en: 'What color is the apple?' }, { de: 'Der Apfel ist rot.', en: 'The apple is red.' },
      { de: 'Welche Farbe hat der Himmel?', en: 'What color is the sky?' }, { de: 'Der Himmel ist blau.', en: 'The sky is blue.' },
    ], tip: "German says 'which color HAS' instead of 'which color IS'. Just memorize the phrase." },
    { heading: 'My favorite color', body: "Lieblings- is a handy German prefix. Stick it on any noun and it means 'favorite'. Lieblingsfarbe = favorite color.", examples: [
      { de: 'Meine Lieblingsfarbe ist blau.', en: 'My favorite color is blue.' },
      { de: 'Was ist deine Lieblingsfarbe?', en: 'What is your favorite color? (casual)' },
      { de: 'Meine Lieblingsfarbe ist grün.', en: 'My favorite color is green.' },
    ], tip: "deine = your (casual, with die nouns). Farbe is die Farbe, so 'your color' = deine Farbe." },
    { heading: "Ready?", body: "Ten exercises on colors, objects, and describing what you see. Los geht's!", examples: [] },
  ],
  exercises: [
    { type: 'multiple-choice', prompt: 'What color is "rot"?', options: ['blue', 'red', 'green', 'yellow'], correct: 1, concept: 'colors' },
    { type: 'match-pairs', prompt: 'Match the colors:', leftHeader: 'Deutsch', rightHeader: 'English', pairs: [{ left: 'grün', right: 'green' }, { left: 'gelb', right: 'yellow' }, { left: 'schwarz', right: 'black' }, { left: 'weiß', right: 'white' }], concept: 'colors' },
    { type: 'fill-blank', prompt: 'Complete the sentence:', sentenceBefore: 'Das Auto', sentenceAfter: 'blau.', options: ['ist', 'bist', 'sind', 'bin'], correct: 0, hint: '"Das Auto" (neuter, singular) takes which form of sein?', concept: 'color-sentences' },
    { type: 'multiple-choice', prompt: 'What does "der Himmel" mean?', options: ['the tree', 'the sky', 'the house', 'the ball'], correct: 1, concept: 'objects-vocab' },
    { type: 'translate-de-en', prompt: 'Translate to English:', german: 'Die Blume ist rot.', wordBank: ['The', 'flower', 'is', 'are', 'red', 'blue', 'book'], correct: ['The', 'flower', 'is', 'red'], concept: 'color-sentences' },
    { type: 'translate-en-de', prompt: 'Translate to German:', english: 'The book is green.', wordBank: ['Das', 'Der', 'Buch', 'Ball', 'ist', 'sind', 'grün', 'rot'], correct: ['Das', 'Buch', 'ist', 'grün'], hint: 'Buch is neuter (das Buch).', concept: 'color-sentences' },
    { type: 'listen-choose', prompt: 'Listen and pick what you hear:', audio: 'Mein Auto ist schwarz.', options: [{ text: 'Mein Auto ist schwarz.', translation: 'My car is black.' }, { text: 'Meine Blume ist rot.', translation: 'My flower is red.' }, { text: 'Mein Haus ist weiß.', translation: 'My house is white.' }, { text: 'Mein Ball ist blau.', translation: 'My ball is blue.' }], correct: 0, concept: 'color-sentences' },
    { type: 'fill-blank', prompt: 'Complete the sentence:', sentenceBefore: 'Meine', sentenceAfter: 'ist blau.', options: ['Lieblingsfarbe', 'Lieblingsfach', 'Familie', 'Schwester'], correct: 0, hint: 'Lieblings- means "favorite". Which word means color?', concept: 'favorite-color' },
    { type: 'multiple-choice', prompt: 'Which is the color "purple"?', options: ['grau', 'lila', 'rosa', 'braun'], correct: 1, concept: 'colors' },
    { type: 'complete-dialogue', prompt: 'Complete the conversation:', dialogue: [{ speaker: 'Lea', line: 'Welche Farbe hat der Apfel?' }, { speaker: 'Max', line: 'Der Apfel ___ rot.', isBlank: true }, { speaker: 'Lea', line: 'Genau!' }], options: ['ist', 'hat', 'bin', 'sind'], correct: 0, hint: 'We\'re saying the apple IS red. Which verb?', concept: 'color-sentences' },
  ],
};

const L5 = {
  id: 'a1-5', level: 'A1', number: 5, title: 'Die Woche', subtitle: 'Days of the week and time words',
  description: "Learn the days of the week and how to talk about today, tomorrow, and yesterday.",
  grammar: [
    { heading: 'The days of the week', body: "German and English share roots here. Most day names will feel familiar, though the spelling is different. All days are masculine (der), but in everyday use you'll often see them without articles.", examples: [
      { de: 'Montag', en: 'Monday' }, { de: 'Dienstag', en: 'Tuesday' }, { de: 'Mittwoch', en: 'Wednesday (literally: "mid-week")' },
      { de: 'Donnerstag', en: 'Thursday' }, { de: 'Freitag', en: 'Friday' }, { de: 'Samstag', en: 'Saturday' }, { de: 'Sonntag', en: 'Sunday' },
    ], tip: "Fun fact: Mittwoch literally means 'mid-week'. The other days use old Germanic god names, just like Thursday (Thor's day) in English." },
    { heading: 'Weekday vs. weekend', body: "Two useful words for talking about time chunks.", examples: [
      { de: 'die Woche', en: 'the week' }, { de: 'das Wochenende', en: 'the weekend' },
      { de: 'der Wochentag', en: 'the weekday' }, { de: 'Am Wochenende', en: 'On the weekend' },
    ]},
    { heading: 'Saying "on Monday" with "am"', body: "To say something happens on a specific day, German uses the little word 'am' in front of the day. 'Am Montag' means 'on Monday'.", examples: [
      { de: 'Am Montag', en: 'On Monday' }, { de: 'Am Freitag', en: 'On Friday' }, { de: 'Am Samstag', en: 'On Saturday' },
      { de: 'Am Wochenende', en: 'On the weekend' }, { de: 'Ich habe am Montag Mathe.', en: 'I have math on Monday.' },
    ], tip: "'am' is short for 'an dem' (at the). Just remember: day of week = 'am' + day." },
    { heading: 'Today, tomorrow, yesterday', body: "Three time words you'll use constantly. Learn them together.", examples: [
      { de: 'heute', en: 'today' }, { de: 'morgen', en: 'tomorrow' }, { de: 'gestern', en: 'yesterday' },
      { de: 'heute Abend', en: 'this evening / tonight' }, { de: 'heute Morgen', en: 'this morning' },
    ], tip: "Careful: 'Morgen' with a capital M means 'morning'. Lowercase 'morgen' means 'tomorrow'." },
    { heading: 'Asking "what day is it today?"', body: "Useful everyday question.", examples: [
      { de: 'Welcher Tag ist heute?', en: 'What day is today?' }, { de: 'Heute ist Montag.', en: 'Today is Monday.' },
      { de: 'Morgen ist Dienstag.', en: 'Tomorrow is Tuesday.' }, { de: 'Gestern war Sonntag.', en: 'Yesterday was Sunday.' },
    ], tip: "'war' = was (past tense of sein). You'll learn more past tense later." },
    { heading: "Ready?", body: "Ten exercises on days of the week and time words. Auf geht's!", examples: [] },
  ],
  exercises: [
    { type: 'multiple-choice', prompt: 'What day is "Freitag"?', options: ['Thursday', 'Friday', 'Saturday', 'Sunday'], correct: 1, concept: 'days-week' },
    { type: 'match-pairs', prompt: 'Match the days:', leftHeader: 'Deutsch', rightHeader: 'English', pairs: [{ left: 'Montag', right: 'Monday' }, { left: 'Mittwoch', right: 'Wednesday' }, { left: 'Samstag', right: 'Saturday' }, { left: 'Sonntag', right: 'Sunday' }], concept: 'days-week' },
    { type: 'fill-blank', prompt: 'Complete the sentence:', sentenceBefore: 'Heute ist', sentenceAfter: '.', options: ['Dienstag', 'Dienst', 'Tuesday', 'Dientag'], correct: 0, hint: 'Which is the correct German spelling of Tuesday?', concept: 'days-week' },
    { type: 'multiple-choice', prompt: 'What does "gestern" mean?', options: ['tomorrow', 'today', 'yesterday', 'morning'], correct: 2, concept: 'time-words' },
    { type: 'listen-choose', prompt: 'Listen and pick what you hear:', audio: 'Am Samstag.', options: [{ text: 'Am Samstag', translation: 'On Saturday' }, { text: 'Am Sonntag', translation: 'On Sunday' }, { text: 'Am Montag', translation: 'On Monday' }, { text: 'Am Freitag', translation: 'On Friday' }], correct: 0, concept: 'am-prep' },
    { type: 'translate-de-en', prompt: 'Translate to English:', german: 'Morgen ist Mittwoch.', wordBank: ['Morning', 'Tomorrow', 'Today', 'is', 'Wednesday', 'Tuesday', 'Thursday'], correct: ['Tomorrow', 'is', 'Wednesday'], hint: 'Lowercase "morgen" means tomorrow here.', concept: 'time-words' },
    { type: 'translate-en-de', prompt: 'Translate to German:', english: 'I have English on Friday.', wordBank: ['Ich', 'habe', 'am', 'Freitag', 'Montag', 'Englisch', 'Deutsch', 'ist'], correct: ['Ich', 'habe', 'am', 'Freitag', 'Englisch'], hint: 'Don\'t forget "am" before the day!', concept: 'am-prep' },
    { type: 'multiple-choice', prompt: 'Which day is NOT a weekend day?', options: ['Samstag', 'Sonntag', 'Donnerstag', 'Wochenende'], correct: 2, concept: 'days-week' },
    { type: 'fill-blank', prompt: 'Complete the sentence:', sentenceBefore: 'Ich habe', sentenceAfter: 'Mathe.', options: ['am Montag', 'Montag', 'in Montag', 'bei Montag'], correct: 0, hint: 'To say "on Monday", use "am" + day.', concept: 'am-prep' },
    { type: 'complete-dialogue', prompt: 'Complete the conversation:', dialogue: [{ speaker: 'Ben', line: 'Welcher Tag ist heute?' }, { speaker: 'Mia', line: 'Heute ___ Donnerstag.', isBlank: true }, { speaker: 'Ben', line: 'Ah, stimmt!' }], options: ['ist', 'bin', 'sind', 'bist'], correct: 0, hint: '"Heute" (today) takes which form of sein?', concept: 'time-words' },
  ],
};

const L6 = {
  id: 'a1-6', level: 'A1', number: 6, title: 'Haben', subtitle: 'The verb "to have" and saying "a/an"',
  description: "Learn haben (to have), another essential verb, plus how to say 'a' or 'an' in German.",
  grammar: [
    { heading: 'Meet haben (to have)', body: "After sein, haben is the second most important verb in German. You'll use it constantly: 'I have a sister', 'I have English today', 'I have hunger' (that's how you say 'I'm hungry' in German!).", examples: [
      { de: 'ich habe', en: 'I have' }, { de: 'du hast', en: 'you have (casual)' }, { de: 'er / sie / es hat', en: 'he / she / it has' },
      { de: 'wir haben', en: 'we have' }, { de: 'ihr habt', en: "y'all have" }, { de: 'sie / Sie haben', en: 'they / You (formal) have' },
    ], tip: "habe, hast, hat, haben, habt, haben. Normal verb pattern: -e, -st, -t, -en, -t, -en." },
    { heading: 'Saying "a" or "an" with ein/eine', body: "English says 'a' or 'an' (a book, an apple). German has two forms: ein and eine. Same rule as mein/meine from Lesson 3: gender tells you.", examples: [
      { de: 'ein Bruder', en: 'a brother (masculine → ein)' }, { de: 'ein Buch', en: 'a book (neuter → ein)' },
      { de: 'ein Auto', en: 'a car (neuter → ein)' }, { de: 'eine Schwester', en: 'a sister (feminine → eine)' },
      { de: 'eine Blume', en: 'a flower (feminine → eine)' },
    ], tip: "If you remember the article pattern: der/das → ein, die → eine. Same rule as mein/meine." },
    { heading: 'Putting haben + ein/eine together', body: "Now you can say you HAVE things. Small wrinkle: for masculine nouns as the object of haben, 'ein' becomes 'einen'.", examples: [
      { de: 'Ich habe einen Bruder.', en: 'I have a brother. (masculine → einen)' },
      { de: 'Ich habe eine Schwester.', en: 'I have a sister. (feminine → eine)' },
      { de: 'Ich habe ein Buch.', en: 'I have a book. (neuter → ein)' },
      { de: 'Du hast einen Ball.', en: 'You have a ball.' }, { de: 'Sie hat eine Blume.', en: 'She has a flower.' },
    ], tip: "Only masculine changes (ein → einen). Feminine (eine) and neuter (ein) stay the same." },
    { heading: 'Useful haben idioms', body: "German uses haben where English uses 'be'. Memorize as phrases.", examples: [
      { de: 'Ich habe Hunger.', en: "I'm hungry. (literally: I have hunger)" },
      { de: 'Ich habe Durst.', en: "I'm thirsty. (literally: I have thirst)" },
      { de: 'Ich habe Zeit.', en: 'I have time.' }, { de: 'Er hat Glück.', en: "He's lucky. (literally: he has luck)" },
    ]},
    { heading: 'Asking "do you have...?"', body: "To ask a yes/no question, just flip the verb to the front. That's it!", examples: [
      { de: 'Du hast einen Bruder.', en: 'You have a brother. (statement)' },
      { de: 'Hast du einen Bruder?', en: 'Do you have a brother? (question)' },
      { de: 'Hast du Hunger?', en: 'Are you hungry?' }, { de: 'Haben Sie Zeit?', en: 'Do you have time? (formal)' },
    ], tip: "Super easy rule: flip the verb. 'Du hast' becomes 'Hast du?'. No need for 'do' like in English." },
    { heading: "Ready?", body: "Ten exercises with haben, ein/eine, and question-flipping. Viel Erfolg!", examples: [] },
  ],
  exercises: [
    { type: 'fill-blank', prompt: 'Complete the sentence:', sentenceBefore: 'Ich', sentenceAfter: 'einen Bruder.', options: ['habe', 'hast', 'hat', 'haben'], correct: 0, hint: '"Ich" takes which form of haben?', concept: 'haben' },
    { type: 'fill-blank', prompt: 'Complete the sentence:', sentenceBefore: 'Du', sentenceAfter: 'eine Schwester.', options: ['habe', 'hast', 'hat', 'habt'], correct: 1, hint: '"Du" takes which form of haben?', concept: 'haben' },
    { type: 'multiple-choice', prompt: 'What does "Ich habe Hunger" mean?', options: ['I have hungry', 'I am hungry', 'I want food', 'I like food'], correct: 1, explanation: 'German says "I have hunger" where English says "I am hungry".', concept: 'haben-idioms' },
    { type: 'match-pairs', prompt: 'Match each pronoun to its form of "haben":', leftHeader: 'Pronoun', rightHeader: 'Form', pairs: [{ left: 'ich', right: 'habe' }, { left: 'du', right: 'hast' }, { left: 'er', right: 'hat' }, { left: 'wir', right: 'haben' }], concept: 'haben' },
    { type: 'fill-blank', prompt: 'Which article fits?', sentenceBefore: 'Ich habe', sentenceAfter: 'Buch.', options: ['ein', 'eine', 'einen', 'der'], correct: 0, hint: 'Buch is neuter (das Buch). Neuter stays "ein".', concept: 'ein-eine' },
    { type: 'translate-de-en', prompt: 'Translate to English:', german: 'Sie hat eine Blume.', wordBank: ['She', 'He', 'has', 'is', 'a', 'flower', 'the', 'sister'], correct: ['She', 'has', 'a', 'flower'], concept: 'haben' },
    { type: 'translate-en-de', prompt: 'Translate to German:', english: 'I have a sister.', wordBank: ['Ich', 'habe', 'eine', 'ein', 'Schwester', 'Bruder', 'bin', 'hat'], correct: ['Ich', 'habe', 'eine', 'Schwester'], hint: 'Schwester is feminine (die Schwester), so "a" = eine.', concept: 'haben' },
    { type: 'listen-choose', prompt: 'Listen and pick what you hear:', audio: 'Hast du Zeit?', options: [{ text: 'Hast du Zeit?', translation: 'Do you have time?' }, { text: 'Hast du Hunger?', translation: 'Are you hungry?' }, { text: 'Hast du Durst?', translation: 'Are you thirsty?' }, { text: 'Hast du Glück?', translation: 'Are you lucky?' }], correct: 0, concept: 'haben' },
    { type: 'multiple-choice', prompt: 'Which sentence means "Do you have a brother?"', options: ['Du hast einen Bruder.', 'Hast du einen Bruder?', 'Ich habe einen Bruder.', 'Er hat einen Bruder.'], correct: 1, explanation: 'To make a question, flip the verb to the front: "Du hast" → "Hast du?"', concept: 'haben' },
    { type: 'complete-dialogue', prompt: 'Complete the conversation:', dialogue: [{ speaker: 'Anna', line: 'Hast du Geschwister?' }, { speaker: 'Ben', line: 'Ja, ich ___ einen Bruder.', isBlank: true }, { speaker: 'Anna', line: 'Cool!' }], options: ['habe', 'hast', 'hat', 'bin'], correct: 0, hint: '"Ich" takes which form of haben?', concept: 'haben' },
  ],
};

const L7 = {
  id: 'a1-7', level: 'A1', number: 7, title: 'In der Schule', subtitle: 'School subjects, stuff, and opinions',
  description: "Talk about school: subjects, things in your bag, and what you think of it all.",
  grammar: [
    { heading: 'School subjects', body: "Most German school subjects are recognizable from English. Useful because you can mention them in daily conversation.", examples: [
      { de: 'Mathe', en: 'math' }, { de: 'Deutsch', en: 'German (the subject)' }, { de: 'Englisch', en: 'English' },
      { de: 'Geschichte', en: 'history' }, { de: 'Kunst', en: 'art' }, { de: 'Sport', en: 'P.E. / sports' },
      { de: 'Musik', en: 'music' }, { de: 'Biologie', en: 'biology' }, { de: 'Physik', en: 'physics' }, { de: 'Erdkunde', en: 'geography' },
    ], tip: "Subject names are usually used without an article. Just 'Ich habe Mathe', not 'Ich habe die Mathe'." },
    { heading: 'Talking about your schedule', body: "Combine days from Lesson 5 with haben from Lesson 6 and subject names. You can describe a whole school week now.", examples: [
      { de: 'Ich habe am Montag Mathe.', en: 'I have math on Monday.' },
      { de: 'Am Dienstag habe ich Englisch.', en: 'On Tuesday I have English.' },
      { de: 'Am Freitag habe ich Sport.', en: 'On Friday I have P.E.' },
      { de: 'Was hast du am Mittwoch?', en: 'What do you have on Wednesday?' },
    ], tip: "German word order: if you start with 'Am Montag', the verb still goes second. 'Am Montag habe ich Mathe', not 'Am Montag ich habe Mathe'." },
    { heading: 'School things', body: "Stuff you carry around in school. Article + noun, always together.", examples: [
      { de: 'das Buch', en: 'the book' }, { de: 'das Heft', en: 'the notebook' },
      { de: 'der Stift', en: 'the pen' }, { de: 'der Bleistift', en: 'the pencil' },
      { de: 'der Rucksack', en: 'the backpack' }, { de: 'die Tasche', en: 'the bag' },
      { de: 'der Lehrer', en: 'the (male) teacher' }, { de: 'die Lehrerin', en: 'the (female) teacher' },
    ], tip: "Neat pattern: -in at the end of a job word usually makes it female. Lehrer → Lehrerin." },
    { heading: 'My favorite subject', body: "'Lieblings-' from Lesson 4 works the same way here.", examples: [
      { de: 'Mein Lieblingsfach ist Mathe.', en: 'My favorite subject is math.' },
      { de: 'Was ist dein Lieblingsfach?', en: 'What is your favorite subject?' },
      { de: 'das Fach', en: 'the subject (school subject)' },
    ], tip: "Fach is neuter (das Fach), so 'my favorite subject' uses 'mein' (not 'meine')." },
    { heading: 'Opinions: "Wie findest du...?"', body: "Literally 'How do you find...?', but means 'What do you think of...?'. Super common question.", examples: [
      { de: 'Wie findest du Mathe?', en: 'What do you think of math?' },
      { de: 'Ich finde Mathe gut.', en: 'I think math is good.' },
      { de: 'Ich finde Deutsch interessant.', en: 'I think German is interesting.' },
      { de: 'Ich finde Sport langweilig.', en: 'I think P.E. is boring.' },
      { de: 'Ich finde Kunst super.', en: 'I think art is great.' },
    ], tip: "Opinion words: gut (good), schlecht (bad), toll (awesome), langweilig (boring), interessant (interesting), einfach (easy), schwer (hard)." },
    { heading: "Ready?", body: "Ten exercises on school vocabulary, schedules, and opinions. Let's go!", examples: [] },
  ],
  exercises: [
    { type: 'multiple-choice', prompt: 'What does "Mathe" mean?', options: ['music', 'math', 'German', 'art'], correct: 1, concept: 'school-subjects' },
    { type: 'match-pairs', prompt: 'Match the subjects:', leftHeader: 'Deutsch', rightHeader: 'English', pairs: [{ left: 'Kunst', right: 'art' }, { left: 'Sport', right: 'P.E.' }, { left: 'Musik', right: 'music' }, { left: 'Geschichte', right: 'history' }], concept: 'school-subjects' },
    { type: 'multiple-choice', prompt: 'What is "der Rucksack"?', options: ['the book', 'the notebook', 'the backpack', 'the pen'], correct: 2, concept: 'school-vocab' },
    { type: 'fill-blank', prompt: 'Complete the sentence:', sentenceBefore: 'Ich habe', sentenceAfter: 'Englisch.', options: ['am Montag', 'Montag', 'am Montags', 'in Montag'], correct: 0, hint: 'To say "on Monday", remember the "am" from Lesson 5.', concept: 'school-schedule' },
    { type: 'translate-de-en', prompt: 'Translate to English:', german: 'Mein Lieblingsfach ist Musik.', wordBank: ['My', 'favorite', 'subject', 'color', 'is', 'music', 'math', 'art'], correct: ['My', 'favorite', 'subject', 'is', 'music'], concept: 'school-subjects' },
    { type: 'translate-en-de', prompt: 'Translate to German:', english: 'I think history is interesting.', wordBank: ['Ich', 'finde', 'Geschichte', 'Kunst', 'interessant', 'langweilig', 'gut', 'ist'], correct: ['Ich', 'finde', 'Geschichte', 'interessant'], hint: 'Pattern: Ich finde + subject + opinion word.', concept: 'school-opinions' },
    { type: 'listen-choose', prompt: 'Listen and pick what you hear:', audio: 'Ich finde Mathe schwer.', options: [{ text: 'Ich finde Mathe schwer.', translation: 'I think math is hard.' }, { text: 'Ich finde Mathe einfach.', translation: 'I think math is easy.' }, { text: 'Ich finde Mathe toll.', translation: 'I think math is great.' }, { text: 'Ich finde Mathe gut.', translation: 'I think math is good.' }], correct: 0, concept: 'school-opinions' },
    { type: 'multiple-choice', prompt: 'Which word means "boring"?', options: ['interessant', 'langweilig', 'toll', 'einfach'], correct: 1, concept: 'school-opinions' },
    { type: 'fill-blank', prompt: 'Which is the correct article?', sentenceBefore: 'Ich habe', sentenceAfter: 'Heft.', options: ['ein', 'eine', 'einen', 'der'], correct: 0, hint: 'Heft is neuter (das Heft). Neuter takes "ein".', concept: 'school-vocab' },
    { type: 'complete-dialogue', prompt: 'Complete the conversation:', dialogue: [{ speaker: 'Lea', line: 'Was ist dein Lieblingsfach?' }, { speaker: 'Max', line: 'Mein Lieblingsfach ___ Kunst. Und du?', isBlank: true }, { speaker: 'Lea', line: 'Ich mag Sport am liebsten!' }], options: ['ist', 'hat', 'bin', 'habe'], correct: 0, hint: 'Which verb goes with "mein Lieblingsfach"?', concept: 'school-subjects' },
  ],
};

const L8 = {
  id: 'a1-8', level: 'A1', number: 8, title: 'Essen & Trinken', subtitle: 'Food, drinks, and what you like',
  description: "Learn food and drink words and use the verb mögen to say what you like.",
  grammar: [
    { heading: 'Food basics', body: "Here are some everyday foods. A lot of them sound close to English because English borrowed many food words from German or they share Germanic roots.", examples: [
      { de: 'das Brot', en: 'the bread' }, { de: 'der Apfel', en: 'the apple' }, { de: 'die Banane', en: 'the banana' },
      { de: 'das Ei', en: 'the egg' }, { de: 'der Käse', en: 'the cheese' }, { de: 'die Pizza', en: 'the pizza' },
      { de: 'die Schokolade', en: 'the chocolate' }, { de: 'der Kuchen', en: 'the cake' }, { de: 'die Nudeln', en: 'the noodles / pasta (plural)' },
    ], tip: "Käse = cheese, Apfel = apple. See the similarities? Germanic cousins." },
    { heading: 'Drinks', body: "Same pattern, now for drinks you can order or pour.", examples: [
      { de: 'das Wasser', en: 'the water' }, { de: 'der Saft', en: 'the juice' }, { de: 'die Milch', en: 'the milk' },
      { de: 'der Tee', en: 'the tea' }, { de: 'der Kaffee', en: 'the coffee' }, { de: 'die Limonade', en: 'the soda / lemonade' },
    ], tip: "In Germany, 'Limonade' usually means a sweet sparkling drink, not just lemonade." },
    { heading: 'The verb mögen (to like)', body: "mögen is how you say you like something. It's a bit irregular, so learn each form.", examples: [
      { de: 'ich mag', en: 'I like' }, { de: 'du magst', en: 'you like (casual)' },
      { de: 'er / sie / es mag', en: 'he / she / it likes' }, { de: 'wir mögen', en: 'we like' },
      { de: 'ihr mögt', en: "y'all like" }, { de: 'sie / Sie mögen', en: 'they / You (formal) like' },
    ], tip: "Notice: 'ich' and 'er/sie/es' both use 'mag' (no -e, no -t). Just memorize." },
    { heading: 'Using mögen with food', body: "Pattern: [person] + form of mögen + [food]. You don't usually need an article when talking about food you like in general.", examples: [
      { de: 'Ich mag Pizza.', en: 'I like pizza.' }, { de: 'Magst du Käse?', en: 'Do you like cheese?' },
      { de: 'Sie mag Schokolade.', en: 'She likes chocolate.' }, { de: 'Wir mögen Nudeln.', en: 'We like noodles.' },
      { de: 'Ich mag keinen Kaffee.', en: "I don't like coffee." },
    ], tip: "'keinen/keine' means 'no/not a'. Works like ein/eine but negative. More in future lessons." },
    { heading: 'Meals of the day', body: "Three daily meals.", examples: [
      { de: 'das Frühstück', en: 'breakfast' }, { de: 'das Mittagessen', en: 'lunch (literally: midday meal)' },
      { de: 'das Abendessen', en: 'dinner (literally: evening meal)' },
      { de: 'Ich esse Frühstück um 7 Uhr.', en: 'I eat breakfast at 7 o\'clock.' },
    ], tip: "'essen' (to eat): Ich esse, du isst, er isst, wir essen. The du/er form changes to 'isst' (irregular)." },
    { heading: "Ready?", body: "Ten exercises on food, drinks, and the verb mögen. Guten Appetit!", examples: [] },
  ],
  exercises: [
    { type: 'multiple-choice', prompt: 'What does "der Käse" mean?', options: ['the bread', 'the cheese', 'the egg', 'the cake'], correct: 1, concept: 'food-vocab' },
    { type: 'match-pairs', prompt: 'Match the food words:', leftHeader: 'Deutsch', rightHeader: 'English', pairs: [{ left: 'Brot', right: 'bread' }, { left: 'Apfel', right: 'apple' }, { left: 'Schokolade', right: 'chocolate' }, { left: 'Nudeln', right: 'noodles' }], concept: 'food-vocab' },
    { type: 'fill-blank', prompt: 'Complete the sentence:', sentenceBefore: 'Ich', sentenceAfter: 'Pizza.', options: ['mag', 'magst', 'mögen', 'mögt'], correct: 0, hint: '"Ich" takes which form of mögen?', concept: 'moegen' },
    { type: 'fill-blank', prompt: 'Complete the sentence:', sentenceBefore: 'Du', sentenceAfter: 'Schokolade.', options: ['mag', 'magst', 'mögen', 'mögt'], correct: 1, hint: '"Du" takes which form of mögen?', concept: 'moegen' },
    { type: 'listen-choose', prompt: 'Listen and pick what you hear:', audio: 'Magst du Kaffee?', options: [{ text: 'Magst du Kaffee?', translation: 'Do you like coffee?' }, { text: 'Magst du Tee?', translation: 'Do you like tea?' }, { text: 'Magst du Saft?', translation: 'Do you like juice?' }, { text: 'Magst du Milch?', translation: 'Do you like milk?' }], correct: 0, concept: 'drinks-vocab' },
    { type: 'translate-de-en', prompt: 'Translate to English:', german: 'Sie mag keine Pizza.', wordBank: ['She', 'He', 'likes', "doesn't", 'like', 'pizza', 'cheese', 'is'], correct: ['She', "doesn't", 'like', 'pizza'], hint: '"keine" makes it negative.', concept: 'moegen' },
    { type: 'translate-en-de', prompt: 'Translate to German:', english: 'We like apples.', wordBank: ['Wir', 'mögen', 'mag', 'Äpfel', 'Apfel', 'Pizza', 'ist', 'die'], correct: ['Wir', 'mögen', 'Äpfel'], hint: '"We" takes which form of mögen? And Äpfel is the plural of Apfel.', concept: 'moegen' },
    { type: 'multiple-choice', prompt: 'What is "das Frühstück"?', options: ['lunch', 'dinner', 'breakfast', 'snack'], correct: 2, concept: 'meals' },
    { type: 'multiple-choice', prompt: 'Which is a drink?', options: ['der Käse', 'die Banane', 'der Saft', 'das Brot'], correct: 2, concept: 'drinks-vocab' },
    { type: 'complete-dialogue', prompt: 'Complete the conversation:', dialogue: [{ speaker: 'Anna', line: 'Magst du Schokolade?' }, { speaker: 'Ben', line: 'Ja, ich ___ Schokolade sehr gern!', isBlank: true }, { speaker: 'Anna', line: 'Ich auch!' }], options: ['mag', 'magst', 'mögen', 'bin'], correct: 0, hint: '"Ich" takes which form of mögen?', concept: 'moegen' },
  ],
};

const LESSONS = [L1, L2, L3, L4, L5, L6, L7, L8];

const LEVELS = [
  { level: 1, name: 'Neuling', nameEn: 'Novice', minXp: 0 },
  { level: 2, name: 'Anfänger', nameEn: 'Beginner', minXp: 100 },
  { level: 3, name: 'Sprachlerner', nameEn: 'Language Learner', minXp: 250 },
  { level: 4, name: 'Fortgeschrittener', nameEn: 'Intermediate', minXp: 500 },
  { level: 5, name: 'Könner', nameEn: 'Competent', minXp: 1000 },
  { level: 6, name: 'Meister', nameEn: 'Master', minXp: 2000 },
];

const BADGES = [
  { id: 'first-word', name: 'Erste Worte', desc: 'First correct answer', icon: '🌱' },
  { id: 'grammar-kenner', name: 'Grammatik-Kenner', desc: 'Finish your first grammar lesson', icon: '📚' },
  { id: 'three-in-row', name: 'Drei in Folge', desc: '3 correct answers in a row', icon: '🔥' },
  { id: 'perfect', name: 'Perfekt!', desc: 'Get 10/10 first try', icon: '🎯' },
  { id: 'lesson-a1-1', name: 'Lektion 1', desc: 'Complete "Hallo!"', icon: '🏆' },
  { id: 'lesson-a1-2', name: 'Lektion 2', desc: 'Complete "Zahlen & Alter"', icon: '🎖️' },
  { id: 'lesson-a1-3', name: 'Lektion 3', desc: 'Complete "Meine Familie"', icon: '👨‍👩‍👧' },
  { id: 'lesson-a1-4', name: 'Lektion 4', desc: 'Complete "Farben"', icon: '🎨' },
  { id: 'lesson-a1-5', name: 'Lektion 5', desc: 'Complete "Die Woche"', icon: '📅' },
  { id: 'lesson-a1-6', name: 'Lektion 6', desc: 'Complete "Haben"', icon: '✋' },
  { id: 'lesson-a1-7', name: 'Lektion 7', desc: 'Complete "In der Schule"', icon: '🎒' },
  { id: 'lesson-a1-8', name: 'Lektion 8', desc: 'Complete "Essen & Trinken"', icon: '🍞' },
  { id: 'level-up', name: 'Aufsteiger', desc: 'Reach level 2', icon: '⭐' },
  { id: 'curious', name: 'Wissbegierig', desc: 'Ask the tutor a question', icon: '🤔' },
  { id: 'review-pro', name: 'Wiederholungs-Profi', desc: 'Complete a review session', icon: '🔁' },
  { id: 'sprachbad', name: 'Sprachbad', desc: 'Complete your first immersion scene', icon: '🌊' },
];

const STORAGE_KEY = 'deutsch-quest-progress-v2';
const DEFAULT_PROGRESS = { xp: 0, streakBest: 0, badges: [], lessonsCompleted: [], totalCorrect: 0, totalAttempts: 0, reviewsCompleted: 0, sprachbadCompleted: [], version: 2 };

async function loadProgress() {
  try {
    const r = await window.storage.get(STORAGE_KEY);
    if (r?.value) return { ...DEFAULT_PROGRESS, ...JSON.parse(r.value) };
  } catch (e) {}
  return { ...DEFAULT_PROGRESS };
}
async function saveProgress(p) {
  try { const r = await window.storage.set(STORAGE_KEY, JSON.stringify(p)); return r !== null; } catch (e) { return false; }
}
async function clearProgress() { try { await window.storage.delete(STORAGE_KEY); } catch (e) {} }

function getLevel(xp) {
  let cur = LEVELS[0], nxt = LEVELS[1];
  for (let i = 0; i < LEVELS.length; i++) if (xp >= LEVELS[i].minXp) { cur = LEVELS[i]; nxt = LEVELS[i + 1] || null; }
  return { current: cur, next: nxt };
}
function speakGerman(text) {
  if (typeof window === 'undefined' || !window.speechSynthesis) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'de-DE'; u.rate = 0.88;
    const v = window.speechSynthesis.getVoices().find(x => x.lang.startsWith('de'));
    if (v) u.voice = v;
    window.speechSynthesis.speak(u);
  } catch (e) {}
}
function arrEq(a, b) { return a.length === b.length && a.every((x, i) => x === b[i]); }

// Exports for part 2
function Stamp({ children, color = C.red }) { return <span className="stamp" style={{ color }}>{children}</span>; }

function Header({ progress, view, onHome, saveStatus }) {
  const { current, next } = getLevel(progress.xp);
  const pct = next ? Math.round(((progress.xp - current.minXp) / (next.minXp - current.minXp)) * 100) : 100;
  return (
    <header className="relative z-10" style={{ borderBottom: `1.5px solid ${C.border}` }}>
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
        <button onClick={onHome} disabled={view === 'home'} className="flex items-center gap-2 disabled:cursor-default">
          <div className="w-9 h-9 rounded-md flex items-center justify-center font-display font-black text-lg"
            style={{ backgroundColor: C.red, color: C.bg, transform: 'rotate(-2deg)' }}>D</div>
          <div className="text-left">
            <div className="font-display font-bold text-lg leading-none" style={{ color: C.ink }}>
              Deutsch<span style={{ color: C.red }}>Quest</span>
            </div>
            <div className="font-mono text-[10px] tracking-widest uppercase mt-0.5 flex items-center gap-1" style={{ color: C.inkSoft }}>
              <span>A1 · {current.nameEn}</span>
              {saveStatus === 'saved' && <Check size={11} strokeWidth={3} style={{ color: C.green }} />}
              {saveStatus === 'error' && <CloudOff size={11} style={{ color: C.red }} />}
            </div>
          </div>
        </button>
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="px-2.5 py-1.5 rounded-md flex items-center gap-1.5 font-mono text-xs font-bold"
            style={{ backgroundColor: C.bgSoft, color: C.ink, border: `1.5px solid ${C.border}` }}>
            <Zap size={13} style={{ color: C.gold }} fill={C.gold} />{progress.xp} XP
          </div>
          <div className="px-2.5 py-1.5 rounded-md flex items-center gap-1.5 font-mono text-xs font-bold"
            style={{ backgroundColor: C.bgSoft, color: C.ink, border: `1.5px solid ${C.border}` }}>
            <Flame size={13} style={{ color: C.red }} fill={C.red} />{progress.streakBest}
          </div>
        </div>
      </div>
      {next && (
        <div className="max-w-2xl mx-auto px-4 sm:px-6 pb-2">
          <div className="relative h-1 rounded-full overflow-hidden" style={{ backgroundColor: C.bgSoft }}>
            <div className="absolute inset-y-0 left-0 transition-all duration-500" style={{ width: `${pct}%`, backgroundColor: C.gold }} />
          </div>
          <div className="flex justify-between mt-1 font-mono text-[10px] tracking-wide" style={{ color: C.inkSoft }}>
            <span>Level {current.level}</span><span>{next.minXp - progress.xp} XP to {next.nameEn}</span>
          </div>
        </div>
      )}
    </header>
  );
}

function BigButton({ children, onClick, disabled, variant = 'primary', icon }) {
  const s = {
    primary: { bg: C.red, fg: C.bg, sh: C.redDeep },
    secondary: { bg: C.bg, fg: C.ink, sh: C.ink, bd: `2px solid ${C.ink}` },
    success: { bg: C.green, fg: C.bg, sh: '#1E4A30' },
    gold: { bg: C.gold, fg: C.ink, sh: C.ink, bd: `2px solid ${C.ink}` },
  }[variant];
  return (
    <button onClick={onClick} disabled={disabled}
      className="btn-tactile w-full py-4 px-6 rounded-xl font-display font-bold text-lg flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
      style={{ backgroundColor: s.bg, color: s.fg, border: s.bd || 'none', '--sc': s.sh }}>
      {children}{icon}
    </button>
  );
}

function StatCard({ label, value, sub, onClick }) {
  return (
    <button onClick={onClick} disabled={!onClick}
      className="rounded-xl p-3 sm:p-4 text-left disabled:cursor-default"
      style={{ backgroundColor: C.bgSoft, border: `1.5px solid ${C.border}` }}>
      <div className="font-mono text-[9px] tracking-widest uppercase" style={{ color: C.inkSoft }}>{label}</div>
      <div className="font-display font-black text-2xl sm:text-3xl mt-1 leading-none" style={{ color: C.ink }}>{value}</div>
      <div className="font-body text-[11px] mt-1 truncate" style={{ color: C.inkSoft }}>{sub}</div>
    </button>
  );
}

function AskTutorFab({ onClick }) {
  return (
    <button onClick={onClick}
      className="btn-tactile fixed bottom-5 right-4 z-30 rounded-full pl-3 pr-4 py-2.5 flex items-center gap-2 font-display font-bold text-sm"
      style={{ backgroundColor: C.gold, color: C.ink, border: `2px solid ${C.ink}`, '--sc': C.ink }}
      aria-label="Ask your tutor">
      <HelpCircle size={18} />Ask
    </button>
  );
}

function HomeView({ progress, onStartLesson, onShowBadges, onReset, onRequestNextLesson, isGenerating, onOpenSprachbad }) {
  const accuracy = progress.totalAttempts > 0 ? Math.round((progress.totalCorrect / progress.totalAttempts) * 100) : 0;
  const { current } = getLevel(progress.xp);
  const nextLesson = LESSONS.find(l => !progress.lessonsCompleted.includes(l.id));
  const completed = LESSONS.filter(l => progress.lessonsCompleted.includes(l.id));
  const allDone = !nextLesson;

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-6 anim-rise">
      <div className="relative mb-6">
        <div className="mb-1"><Stamp>A1 · Goethe B1 Track</Stamp></div>
        <h1 className="font-display font-black text-4xl sm:text-5xl leading-[1.05]" style={{ color: C.ink }}>Willkommen!</h1>
        <p className="font-body text-base mt-2" style={{ color: C.inkSoft }}>
          Let's learn German, one <em className="font-display" style={{ color: C.red }}>echt</em> step at a time.
        </p>
      </div>

      <div className="grid grid-cols-3 gap-2 sm:gap-3 mb-6">
        <StatCard label="Level" value={current.level} sub={current.nameEn} />
        <StatCard label="Badges" value={progress.badges.length} sub={`of ${BADGES.length}`} onClick={onShowBadges} />
        <StatCard label="Accuracy" value={`${accuracy}%`} sub={`${progress.totalCorrect}/${progress.totalAttempts}`} />
      </div>

      {/* Sprachbad entry point */}
      <button onClick={onOpenSprachbad}
        className="btn-tactile w-full mb-6 rounded-2xl p-4 flex items-center gap-4 text-left"
        style={{ backgroundColor: C.green, color: C.bg, border: `2px solid ${C.ink}`, '--sc': C.ink }}>
        <div className="flex-shrink-0 w-12 h-12 rounded-lg flex items-center justify-center text-2xl"
          style={{ backgroundColor: 'rgba(251,246,236,0.15)', border: `1.5px solid rgba(251,246,236,0.3)` }}>
          <Headphones size={22} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-mono text-[9px] tracking-widest uppercase opacity-75 mb-0.5">Immersion mode</div>
          <div className="font-display font-black text-lg leading-tight">Sprachbad</div>
          <div className="font-body text-xs opacity-90 mt-0.5">Listen. Respond in German. Learn like a kid.</div>
        </div>
        <ArrowRight size={18} />
      </button>

      {nextLesson && (
        <div className="mb-6">
          <h2 className="font-display font-bold text-xl mb-3" style={{ color: C.ink }}>
            {completed.length === 0 ? 'Your first lesson' : 'Your next lesson'}
          </h2>
          <div className="rounded-2xl p-5 sm:p-6 relative overflow-hidden" style={{ backgroundColor: C.ink, color: C.bg }}>
            <div className="absolute -top-8 -right-8 w-32 h-32 rounded-full opacity-30" style={{ backgroundColor: C.red }} />
            <div className="absolute top-4 right-4 font-display text-[120px] font-black leading-none opacity-20" style={{ color: C.goldSoft }}>
              {String(nextLesson.number).padStart(2, '0')}
            </div>
            <div className="relative">
              <div className="font-mono text-[10px] tracking-widest uppercase mb-2" style={{ color: C.goldSoft }}>
                Lektion {nextLesson.number} · {nextLesson.level}
              </div>
              <h3 className="font-display font-black text-3xl sm:text-4xl mb-1">{nextLesson.title}</h3>
              <p className="font-body text-sm opacity-85 mb-5">{nextLesson.subtitle}</p>
              <BigButton onClick={() => onStartLesson(nextLesson.id)} variant="primary" icon={<ArrowRight size={20} />}>Let's go</BigButton>
            </div>
          </div>
        </div>
      )}

      {allDone && (
        <div className="mb-6 rounded-2xl overflow-hidden" style={{ border: `2px solid ${C.gold}` }}>
          <div className="p-5" style={{ backgroundColor: C.gold, color: C.ink }}>
            <PartyPopper size={28} />
            <h3 className="font-display font-black text-2xl mt-2">You finished everything!</h3>
            <p className="font-body text-sm mt-1">All available lessons done. Ready for what's next?</p>
          </div>
          <div className="p-5" style={{ backgroundColor: C.bgSoft }}>
            <p className="font-body text-sm mb-4" style={{ color: C.ink }}>
              Generate a new lesson on the fly. Your tutor picks a topic that builds on what you already know.
            </p>
            <BigButton onClick={onRequestNextLesson} disabled={isGenerating} variant="gold" icon={!isGenerating && <Sparkles size={18} />}>
              {isGenerating ? 'Generating your next lesson...' : 'Generate the next lesson'}
            </BigButton>
          </div>
        </div>
      )}

      {completed.length > 0 && (
        <div className="mb-6">
          <h2 className="font-display font-bold text-xl mb-3" style={{ color: C.ink }}>Completed</h2>
          <div className="space-y-2">
            {completed.map(l => (
              <button key={l.id} onClick={() => onStartLesson(l.id)}
                className="w-full rounded-xl p-4 flex items-center gap-3 text-left transition-all hover:translate-x-0.5"
                style={{ backgroundColor: C.bgSoft, border: `1.5px solid ${C.border}` }}>
                <div className="flex-shrink-0 w-10 h-10 rounded-md flex items-center justify-center"
                  style={{ backgroundColor: C.green, color: C.bg }}><Check size={18} strokeWidth={3} /></div>
                <div className="flex-1 min-w-0">
                  <div className="font-display font-bold text-base" style={{ color: C.ink }}>Lektion {l.number}: {l.title}</div>
                  <div className="font-body text-xs" style={{ color: C.inkSoft }}>{l.subtitle} · Tap to practice again</div>
                </div>
                <RotateCcw size={16} style={{ color: C.inkSoft }} />
              </button>
            ))}
          </div>
        </div>
      )}

      {!allDone && (
        <div className="mb-6">
          <h2 className="font-display font-bold text-xl mb-3" style={{ color: C.ink }}>Coming next</h2>
          <div className="dashed-box rounded-xl p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: C.bgSoft, border: `1.5px solid ${C.border}` }}>
              <Lock size={18} style={{ color: C.inkSoft }} />
            </div>
            <div className="min-w-0">
              <div className="font-display font-bold text-base" style={{ color: C.ink }}>???</div>
              <p className="font-body text-xs" style={{ color: C.inkSoft }}>Keep going. New lesson unlocks after the next one.</p>
            </div>
          </div>
        </div>
      )}

      <div className="mt-12 text-center">
        <button onClick={onReset}
          className="font-mono text-[10px] tracking-widest uppercase inline-flex items-center gap-1.5 opacity-50 hover:opacity-100 transition-opacity"
          style={{ color: C.inkSoft }}>
          <RotateCcw size={11} /> Reset all progress
        </button>
      </div>
    </div>
  );
}

function GrammarView({ lesson, onDone, onBack, onAskTutor }) {
  const [i, setI] = useState(0);
  const scene = lesson.grammar[i];
  const last = i === lesson.grammar.length - 1;

  function buildContext() {
    let content = `Grammar topic: ${scene.heading}\n\n${scene.body}`;
    if (scene.examples.length > 0) content += '\n\nExamples shown:\n' + scene.examples.map(e => `  ${e.de}  (${e.en})`).join('\n');
    if (scene.tip) content += `\n\nTip: ${scene.tip}`;
    return { lessonTitle: lesson.title, lessonLevel: lesson.level, currentContent: content };
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-4">
      <div className="flex items-center gap-2 mb-6">
        <button onClick={onBack} className="p-1"><ChevronLeft size={20} style={{ color: C.ink }} /></button>
        <div className="flex-1 flex gap-1">
          {lesson.grammar.map((_, j) => (
            <div key={j} className="flex-1 h-1 rounded-full transition-all duration-300"
              style={{ backgroundColor: j <= i ? C.red : C.border }} />
          ))}
        </div>
      </div>
      <div key={i} className="anim-rise pb-20">
        <div className="font-mono text-[10px] tracking-widest uppercase mb-2" style={{ color: C.red }}>
          Grammatik · {i + 1} / {lesson.grammar.length}
        </div>
        <h2 className="font-display font-black text-3xl sm:text-4xl mb-3 leading-tight" style={{ color: C.ink }}>{scene.heading}</h2>
        <p className="font-body text-base mb-5 leading-relaxed" style={{ color: C.ink }}>{scene.body}</p>

        {scene.examples.length > 0 && (
          <div className="rounded-xl overflow-hidden mb-5" style={{ backgroundColor: C.bgSoft, border: `1.5px solid ${C.border}` }}>
            {scene.examples.map((ex, k) => (
              <div key={k} className="flex items-center gap-3 p-3 sm:p-4"
                style={{ borderBottom: k < scene.examples.length - 1 ? `1px dashed ${C.border}` : 'none' }}>
                <button onClick={() => speakGerman(ex.de)}
                  className="flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: C.red, color: C.bg }}><Volume2 size={15} /></button>
                <div className="min-w-0 flex-1">
                  <div className="font-display font-bold text-base sm:text-lg" style={{ color: C.ink }}>{ex.de}</div>
                  <div className="font-body text-xs sm:text-sm mt-0.5" style={{ color: C.inkSoft }}>{ex.en}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {scene.tip && (
          <div className="rounded-xl p-4 mb-5 flex gap-3" style={{ backgroundColor: '#FAF2D9', border: `1.5px dashed ${C.gold}` }}>
            <Sparkles size={18} style={{ color: C.gold, flexShrink: 0, marginTop: 2 }} fill={C.gold} />
            <p className="font-body text-sm leading-relaxed" style={{ color: C.ink }}>{scene.tip}</p>
          </div>
        )}
      </div>
      <BigButton onClick={() => { if (last) onDone(); else setI(i + 1); }} icon={<ArrowRight size={20} />}>
        {last ? 'Start the 10 exercises' : 'Continue'}
      </BigButton>
      <AskTutorFab onClick={() => onAskTutor(buildContext())} />
    </div>
  );
}

function chStyle(sel, corr, checked) {
  let b = C.border, g = C.bgSoft;
  if (checked && sel && corr) { b = C.green; g = '#E3F0E6'; }
  else if (checked && sel && !corr) { b = C.red; g = '#FCEAE7'; }
  else if (checked && corr) { b = C.green; g = '#E3F0E6'; }
  else if (sel) { b = C.ink; g = C.bg; }
  return { b, g };
}

function MC({ ex, sel, setSel, ch }) {
  return (
    <div className="grid gap-3">
      {ex.options.map((o, i) => {
        const { b, g } = chStyle(sel === i, i === ex.correct, ch);
        return <button key={i} onClick={() => !ch && setSel(i)} disabled={ch}
          className="text-left rounded-xl px-4 py-3 font-body text-base transition-all"
          style={{ border: `2px solid ${b}`, backgroundColor: g, color: C.ink, fontWeight: sel === i ? 600 : 500 }}>{o}</button>;
      })}
    </div>
  );
}

function FB({ ex, sel, setSel, ch }) {
  return (
    <div>
      <div className="rounded-xl p-5 mb-5 font-display text-xl sm:text-2xl text-center"
        style={{ backgroundColor: C.bgSoft, color: C.ink, border: `1.5px solid ${C.border}` }}>
        {ex.sentenceBefore}{' '}
        <span className="inline-block min-w-[100px] px-3 py-1 rounded-md font-display"
          style={{ backgroundColor: sel !== null ? C.bg : 'transparent', border: `2px dashed ${sel !== null ? C.ink : C.inkSoft}`, color: sel !== null ? C.ink : C.inkSoft }}>
          {sel !== null ? ex.options[sel] : '____'}
        </span>{' '}{ex.sentenceAfter}
      </div>
      <div className="grid grid-cols-2 gap-3">
        {ex.options.map((o, i) => {
          const { b, g } = chStyle(sel === i, i === ex.correct, ch);
          return <button key={i} onClick={() => !ch && setSel(i)} disabled={ch}
            className="rounded-xl py-3 px-4 font-display font-bold text-base transition-all"
            style={{ border: `2px solid ${b}`, backgroundColor: g, color: C.ink }}>{o}</button>;
        })}
      </div>
    </div>
  );
}

function WB({ ex, ans, setAns, ch, src, lang }) {
  const avail = ex.wordBank.map((w, i) => ({ word: w, idx: i }));
  const used = ans.map(a => a.idx);
  const rem = avail.filter(a => !used.includes(a.idx));
  const correct = ch && arrEq(ans.map(a => a.word), ex.correct);
  return (
    <div>
      <div className="rounded-xl p-4 mb-4 flex items-center gap-3" style={{ backgroundColor: C.bgSoft, border: `1.5px solid ${C.border}` }}>
        {lang === 'de' && (
          <button onClick={() => speakGerman(src)} className="flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center"
            style={{ backgroundColor: C.red, color: C.bg }}><Volume2 size={16} /></button>
        )}
        <div className={lang === 'de' ? 'font-display font-bold text-lg sm:text-xl' : 'font-body font-semibold text-lg'} style={{ color: C.ink }}>{src}</div>
      </div>
      <div className="min-h-[72px] rounded-xl p-3 mb-3 flex flex-wrap gap-2 items-start content-start"
        style={{ backgroundColor: C.bg, border: `2px dashed ${ch ? (correct ? C.green : C.red) : C.border}` }}>
        {ans.length === 0 && <span className="font-body text-sm italic py-1" style={{ color: C.inkSoft }}>Tap words to build your sentence...</span>}
        {ans.map((a, i) => (
          <button key={`${a.idx}-${i}`} onClick={() => !ch && setAns(ans.filter((_, j) => j !== i))} disabled={ch}
            className="btn-tactile px-3 py-1.5 rounded-md font-display font-bold text-base"
            style={{ backgroundColor: C.ink, color: C.bg, '--sc': '#000' }}>{a.word}</button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {rem.map(({ word, idx }) => (
          <button key={idx} onClick={() => !ch && setAns([...ans, { word, idx }])} disabled={ch}
            className="btn-tactile px-3 py-1.5 rounded-md font-display font-bold text-base"
            style={{ backgroundColor: C.bgSoft, color: C.ink, border: `1.5px solid ${C.border}`, '--sc': C.border }}>{word}</button>
        ))}
      </div>
    </div>
  );
}

function MP({ ex, mat, setMat, ch, sel, setSel, ordRef }) {
  const lefts = ex.pairs.map((p, i) => ({ text: p.left, idx: i }));
  if (!ordRef.current) {
    const rs = ex.pairs.map((p, i) => ({ text: p.right, idx: i }));
    ordRef.current = [...rs].sort((a, b) => a.text.localeCompare(b.text)).reverse();
  }
  const rights = ordRef.current;

  function click(side, idx) {
    if (ch) return;
    if (mat.some(m => m[side] === idx)) return;
    const ns = { ...sel, [side]: idx };
    if (ns.left !== null && ns.right !== null) { setMat([...mat, { left: ns.left, right: ns.right }]); setSel({ left: null, right: null }); }
    else setSel(ns);
  }
  function rem(m) { if (!ch) setMat(mat.filter(x => !(x.left === m.left && x.right === m.right))); }
  function render(text, idx, side) {
    const isSel = sel[side] === idx;
    const m = mat.find(x => x[side] === idx);
    const matched = !!m;
    const ok = ch && m && m.left === m.right;
    const wrong = ch && m && m.left !== m.right;
    let bd = C.border, bg = C.bgSoft;
    if (ok) { bd = C.green; bg = '#E3F0E6'; }
    else if (wrong) { bd = C.red; bg = '#FCEAE7'; }
    else if (matched) { bd = C.ink; bg = C.bg; }
    else if (isSel) { bd = C.red; bg = '#FCEAE7'; }
    return <button key={`${side}-${idx}`} onClick={() => matched ? rem(m) : click(side, idx)} disabled={ch}
      className="rounded-xl py-3 px-3 font-display font-bold text-base sm:text-lg transition-all"
      style={{ border: `2px solid ${bd}`, backgroundColor: bg, color: C.ink }}>{text}</button>;
  }
  return (
    <div className="grid grid-cols-2 gap-3">
      <div className="flex flex-col gap-3">
        <div className="font-mono text-[10px] tracking-widest uppercase text-center" style={{ color: C.inkSoft }}>{ex.leftHeader || 'Left'}</div>
        {lefts.map(it => render(it.text, it.idx, 'left'))}
      </div>
      <div className="flex flex-col gap-3">
        <div className="font-mono text-[10px] tracking-widest uppercase text-center" style={{ color: C.inkSoft }}>{ex.rightHeader || 'Right'}</div>
        {rights.map(it => render(it.text, it.idx, 'right'))}
      </div>
    </div>
  );
}

function LC({ ex, sel, setSel, ch }) {
  useEffect(() => { const t = setTimeout(() => speakGerman(ex.audio), 400); return () => clearTimeout(t); }, [ex.audio]);
  return (
    <div>
      <button onClick={() => speakGerman(ex.audio)}
        className="btn-tactile w-full py-8 rounded-2xl mb-5 flex items-center justify-center gap-3 font-display font-bold text-lg"
        style={{ backgroundColor: C.red, color: C.bg, '--sc': C.redDeep }}>
        <Volume2 size={28} />Tap to replay
      </button>
      <div className="grid gap-3">
        {ex.options.map((o, i) => {
          const { b, g } = chStyle(sel === i, i === ex.correct, ch);
          return (
            <button key={i} onClick={() => !ch && setSel(i)} disabled={ch}
              className="text-left rounded-xl px-4 py-3 transition-all"
              style={{ border: `2px solid ${b}`, backgroundColor: g }}>
              <div className="font-display font-bold text-lg" style={{ color: C.ink }}>{o.text}</div>
              {ch && <div className="font-body text-xs mt-1" style={{ color: C.inkSoft }}>{o.translation}</div>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function FM({ ex, sel, setSel, ch }) {
  return (
    <div className="grid gap-3">
      {ex.options.map((o, i) => {
        const { b, g } = chStyle(sel === i, i === ex.correct, ch);
        return (
          <button key={i} onClick={() => !ch && setSel(i)} disabled={ch}
            className="text-left rounded-xl px-4 py-3 transition-all"
            style={{ border: `2px solid ${b}`, backgroundColor: g }}>
            <div className="font-display font-bold text-lg" style={{ color: C.ink }}>{o.text}</div>
            {ch && <div className="font-body text-xs mt-1" style={{ color: C.inkSoft }}>{o.label}</div>}
          </button>
        );
      })}
    </div>
  );
}

function CD({ ex, sel, setSel, ch }) {
  return (
    <div>
      <div className="rounded-xl p-4 mb-5" style={{ backgroundColor: C.bgSoft, border: `1.5px solid ${C.border}` }}>
        {ex.dialogue.map((d, i) => (
          <div key={i} className={`flex gap-3 ${i < ex.dialogue.length - 1 ? 'mb-3' : ''}`}>
            <div className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-display font-bold text-sm"
              style={{ backgroundColor: i % 2 === 0 ? C.red : C.ink, color: C.bg }}>{d.speaker[0]}</div>
            <div className="min-w-0 flex-1">
              <div className="font-mono text-[10px] tracking-widest uppercase mb-0.5" style={{ color: C.inkSoft }}>{d.speaker}</div>
              <div className="font-display text-base sm:text-lg" style={{ color: C.ink }}>
                {d.isBlank ? d.line.split('___').map((part, j) => (
                  <span key={j}>{part}{j === 0 && (
                    <span className="inline-block min-w-[80px] px-2 py-0.5 rounded-md mx-1 font-display font-bold"
                      style={{ backgroundColor: sel !== null ? C.bg : 'transparent', border: `2px dashed ${sel !== null ? C.ink : C.inkSoft}`, color: sel !== null ? C.ink : C.inkSoft }}>
                      {sel !== null ? ex.options[sel] : '____'}
                    </span>
                  )}</span>
                )) : d.line}
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3">
        {ex.options.map((o, i) => {
          const { b, g } = chStyle(sel === i, i === ex.correct, ch);
          return <button key={i} onClick={() => !ch && setSel(i)} disabled={ch}
            className="rounded-xl py-3 px-4 font-display font-bold text-base transition-all"
            style={{ border: `2px solid ${b}`, backgroundColor: g, color: C.ink }}>{o}</button>;
        })}
      </div>
    </div>
  );
}

function exLabel(type) {
  return { 'multiple-choice': 'Choose one', 'fill-blank': 'Fill the blank', 'translate-de-en': 'Translate → English',
    'translate-en-de': 'Translate → German', 'match-pairs': 'Match the pairs', 'listen-choose': 'Listen carefully',
    'formality': 'Formal or casual?', 'complete-dialogue': 'Complete the dialogue' }[type] || 'Exercise';
}

function ExerciseView({ lesson, exercises, reviewMode, onComplete, onBack, onAskTutor }) {
  const list = exercises || lesson.exercises;
  const [i, setI] = useState(0);
  const [stats, setStats] = useState({ correct: 0, attempts: 0, streak: 0, bestStreak: 0, firstTryCorrect: 0 });
  const [missed, setMissed] = useState([]);
  const [sel, setSel] = useState(null);
  const [ans, setAns] = useState([]);
  const [mat, setMat] = useState([]);
  const [matSel, setMatSel] = useState({ left: null, right: null });
  const [ch, setCh] = useState(false);
  const [ok, setOk] = useState(null);
  const [attempts, setAttempts] = useState(0);
  const ordRef = useRef(null);
  const ex = list[i];
  const total = list.length;

  function reset() {
    setSel(null); setAns([]); setMat([]); setMatSel({ left: null, right: null });
    setCh(false); setOk(null); setAttempts(0); ordRef.current = null;
  }

  function canCh() {
    if (['multiple-choice', 'fill-blank', 'listen-choose', 'formality', 'complete-dialogue'].includes(ex.type)) return sel !== null;
    if (ex.type === 'translate-de-en' || ex.type === 'translate-en-de') return ans.length > 0;
    if (ex.type === 'match-pairs') return mat.length === ex.pairs.length;
    return false;
  }

  function check() {
    let c = false;
    if (['multiple-choice', 'fill-blank', 'listen-choose', 'formality', 'complete-dialogue'].includes(ex.type)) c = sel === ex.correct;
    else if (ex.type === 'translate-de-en' || ex.type === 'translate-en-de') c = arrEq(ans.map(a => a.word), ex.correct);
    else if (ex.type === 'match-pairs') c = mat.every(m => m.left === m.right);

    const na = attempts + 1;
    setAttempts(na);
    setOk(c);
    setCh(true);
    if (!c) setMissed(prev => prev.includes(i) ? prev : [...prev, i]);
    setStats(s => {
      const ns = c ? s.streak + 1 : 0;
      return {
        correct: s.correct + (c ? 1 : 0),
        attempts: s.attempts + 1,
        streak: ns,
        bestStreak: Math.max(s.bestStreak, ns),
        firstTryCorrect: s.firstTryCorrect + (c && na === 1 ? 1 : 0),
      };
    });
    if (c && ex.type === 'listen-choose') setTimeout(() => speakGerman(ex.audio), 300);
  }

  function tryAgain() { setCh(false); setOk(null); if (ex.type === 'match-pairs') setMat(mat.filter(m => m.left === m.right)); }

  function next() {
    if (i < total - 1) { setI(i + 1); reset(); }
    else onComplete(stats, missed);
  }

  function buildContext() {
    let content = `Exercise ${i + 1} of ${total}: "${ex.prompt}"\nType: ${ex.type}`;
    if (ex.type === 'multiple-choice') content += `\nOptions: ${ex.options.join(' / ')}`;
    else if (ex.type === 'fill-blank') content += `\nSentence: "${ex.sentenceBefore} ___ ${ex.sentenceAfter || ''}"\nOptions: ${ex.options.join(' / ')}`;
    else if (ex.type === 'translate-de-en') content += `\nGerman: "${ex.german}"`;
    else if (ex.type === 'translate-en-de') content += `\nEnglish: "${ex.english}"`;
    else if (ex.type === 'listen-choose') content += `\nAudio: "${ex.audio}"\nOptions: ${ex.options.map(o => o.text).join(' / ')}`;
    else if (ex.type === 'match-pairs') content += `\nPairs: ${ex.pairs.map(p => `${p.left}↔${p.right}`).join(', ')}`;
    else if (ex.type === 'formality') content += `\nOptions: ${ex.options.map(o => o.text).join(' / ')}`;
    else if (ex.type === 'complete-dialogue') content += `\nDialogue:\n${ex.dialogue.map(d => `${d.speaker}: ${d.line}`).join('\n')}\nOptions: ${ex.options.join(' / ')}`;
    if (ex.hint) content += `\n\nHint: ${ex.hint}`;
    content += `\n\nGuide the student, don't give away the answer.`;
    return { lessonTitle: lesson.title, lessonLevel: lesson.level, currentContent: content };
  }

  const pct = ((i + (ch && ok ? 1 : 0)) / total) * 100;

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-4 flex flex-col min-h-screen pb-20">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={onBack} className="p-1"><ChevronLeft size={20} style={{ color: C.ink }} /></button>
        <div className="flex-1 relative h-2 rounded-full overflow-hidden" style={{ backgroundColor: C.bgSoft }}>
          <div className="absolute inset-y-0 left-0 transition-all duration-500 rounded-full"
            style={{ width: `${pct}%`, backgroundColor: reviewMode ? C.gold : C.red }} />
        </div>
        <div className="font-mono text-xs font-bold" style={{ color: C.ink }}>{i + 1}/{total}</div>
      </div>

      {reviewMode && (
        <div className="rounded-lg px-3 py-2 mb-4 flex items-center gap-2" style={{ backgroundColor: '#FAF2D9', border: `1.5px dashed ${C.gold}` }}>
          <RotateCcw size={14} style={{ color: C.gold }} />
          <span className="font-mono text-[11px] tracking-wider uppercase" style={{ color: C.ink }}>
            Review mode · Locking in what tripped you up
          </span>
        </div>
      )}

      <div className={`flex-1 ${ch && !ok ? 'anim-shake' : 'anim-rise'}`} key={i}>
        <div className="font-mono text-[10px] tracking-widest uppercase mb-2" style={{ color: reviewMode ? C.gold : C.red }}>
          {exLabel(ex.type)}
        </div>
        <h2 className="font-display font-bold text-2xl sm:text-3xl mb-5 leading-tight" style={{ color: C.ink }}>{ex.prompt}</h2>

        {ex.type === 'multiple-choice' && <MC ex={ex} sel={sel} setSel={setSel} ch={ch} />}
        {ex.type === 'fill-blank' && <FB ex={ex} sel={sel} setSel={setSel} ch={ch} />}
        {ex.type === 'translate-de-en' && <WB ex={ex} ans={ans} setAns={setAns} ch={ch} src={ex.german} lang="de" />}
        {ex.type === 'translate-en-de' && <WB ex={ex} ans={ans} setAns={setAns} ch={ch} src={ex.english} lang="en" />}
        {ex.type === 'match-pairs' && <MP ex={ex} mat={mat} setMat={setMat} ch={ch} sel={matSel} setSel={setMatSel} ordRef={ordRef} />}
        {ex.type === 'listen-choose' && <LC ex={ex} sel={sel} setSel={setSel} ch={ch} />}
        {ex.type === 'formality' && <FM ex={ex} sel={sel} setSel={setSel} ch={ch} />}
        {ex.type === 'complete-dialogue' && <CD ex={ex} sel={sel} setSel={setSel} ch={ch} />}

        {!ch && ex.hint && attempts === 0 && (
          <div className="mt-4 rounded-xl p-3 flex gap-2 items-start" style={{ backgroundColor: '#FAF2D9', border: `1.5px dashed ${C.gold}` }}>
            <Sparkles size={14} style={{ color: C.gold, flexShrink: 0, marginTop: 3 }} fill={C.gold} />
            <p className="font-body text-xs leading-relaxed" style={{ color: C.ink }}>
              <strong className="font-display">Hint:</strong> {ex.hint}
            </p>
          </div>
        )}
      </div>

      {ch && (
        <div className="rounded-xl p-4 mt-4 anim-pop"
          style={{ backgroundColor: ok ? '#E3F0E6' : '#FCEAE7', border: `1.5px solid ${ok ? C.green : C.red}` }}>
          <div className="flex items-center gap-2 mb-1">
            {ok ? <><CheckCircle2 size={20} style={{ color: C.green }} fill={C.green} />
              <span className="font-display font-bold text-lg" style={{ color: C.green }}>{attempts === 1 ? 'Genau! (Exactly!)' : 'Yes! Got it.'}</span></>
            : <><X size={20} style={{ color: C.red, strokeWidth: 3 }} />
              <span className="font-display font-bold text-lg" style={{ color: C.red }}>Not quite.</span></>}
          </div>
          {!ok && ex.explanation && <p className="font-body text-sm mt-1" style={{ color: C.ink }}>{ex.explanation}</p>}
          {!ok && ex.hint && attempts === 1 && <p className="font-body text-sm mt-1" style={{ color: C.ink }}><strong>Hint:</strong> {ex.hint}</p>}
          {ok && ex.explanation && <p className="font-body text-sm mt-1" style={{ color: C.ink }}>{ex.explanation}</p>}
        </div>
      )}

      <div className="mt-5 mb-2">
        {!ch && <BigButton onClick={check} disabled={!canCh()}>Check</BigButton>}
        {ch && ok && <BigButton onClick={next} variant="success" icon={<ArrowRight size={20} />}>
          {i === total - 1 ? (reviewMode ? 'Finish review' : 'Finish lesson') : 'Continue'}
        </BigButton>}
        {ch && !ok && attempts < 2 && <BigButton onClick={tryAgain} variant="secondary" icon={<RotateCcw size={18} />}>Try again</BigButton>}
        {ch && !ok && attempts >= 2 && <BigButton onClick={next} variant="secondary" icon={<ArrowRight size={18} />}>
          {i === total - 1 ? (reviewMode ? 'Finish review' : 'Finish lesson') : 'Move on'}
        </BigButton>}
      </div>

      <AskTutorFab onClick={() => onAskTutor(buildContext())} />
    </div>
  );
}

function ResultsView({ lesson, stats, newBadges, xpEarned, leveledUp, missed, reviewDone, nextLesson, onHome, onReplay, onNextLesson, onStartReview }) {
  const perfect = stats.firstTryCorrect === lesson.exercises.length;
  const acc = stats.attempts > 0 ? Math.round((stats.correct / stats.attempts) * 100) : 0;
  const hasMistakes = missed && missed.length > 0;
  const concepts = Array.from(new Set((missed || []).map(idx => lesson.exercises[idx]?.concept).filter(Boolean)));

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-6 anim-rise">
      <div className="text-center mb-6">
        <div className="inline-block mb-4 anim-pop">
          <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto"
            style={{ backgroundColor: reviewDone ? C.green : C.gold, color: reviewDone ? C.bg : C.ink, transform: 'rotate(-4deg)', border: `3px solid ${C.ink}` }}>
            {reviewDone ? <CheckCircle2 size={36} /> : <PartyPopper size={36} />}
          </div>
        </div>
        <h1 className="font-display font-black text-4xl sm:text-5xl leading-tight mb-2" style={{ color: C.ink }}>
          {reviewDone ? 'Review abgeschlossen!' : perfect ? 'Perfekt!' : stats.correct >= 7 ? 'Gut gemacht!' : 'Fertig!'}
        </h1>
        <p className="font-body text-base" style={{ color: C.inkSoft }}>
          {reviewDone ? "You locked in the tricky bits. Ready for what's next." :
           perfect ? 'A flawless run. You nailed every single one.' :
           stats.correct >= 7 ? "Solid work. Let's lock in what slipped." :
           'You finished. A few spots to tighten up.'}
        </p>
      </div>

      <div className="rounded-2xl p-5 mb-5" style={{ backgroundColor: C.ink, color: C.bg }}>
        <div className="grid grid-cols-3 gap-3 mb-4">
          <div>
            <div className="font-mono text-[10px] tracking-widest uppercase opacity-70">Correct</div>
            <div className="font-display font-black text-3xl">{stats.correct}<span className="text-xl opacity-70">/{lesson.exercises.length}</span></div>
          </div>
          <div>
            <div className="font-mono text-[10px] tracking-widest uppercase opacity-70">Accuracy</div>
            <div className="font-display font-black text-3xl" style={{ color: C.goldSoft }}>{acc}%</div>
          </div>
          <div>
            <div className="font-mono text-[10px] tracking-widest uppercase opacity-70">Best streak</div>
            <div className="font-display font-black text-3xl">{stats.bestStreak}</div>
          </div>
        </div>
        <div className="rounded-lg p-3 flex items-center justify-between" style={{ backgroundColor: C.red }}>
          <div className="font-display font-bold text-lg flex items-center gap-2">
            <Zap size={18} fill={C.goldSoft} style={{ color: C.goldSoft }} />XP earned
          </div>
          <div className="font-display font-black text-2xl">+{xpEarned}</div>
        </div>
      </div>

      {leveledUp && (
        <div className="rounded-2xl p-4 mb-4 flex items-center gap-3 anim-pop" style={{ backgroundColor: C.gold, border: `2px solid ${C.ink}` }}>
          <Star size={32} fill={C.ink} style={{ color: C.ink }} />
          <div>
            <div className="font-display font-black text-xl" style={{ color: C.ink }}>Level up!</div>
            <div className="font-body text-xs" style={{ color: C.ink }}>You reached {leveledUp.name} ({leveledUp.nameEn})</div>
          </div>
        </div>
      )}

      {newBadges.length > 0 && (
        <div className="mb-5">
          <div className="font-mono text-[10px] tracking-widest uppercase mb-3" style={{ color: C.inkSoft }}>New badges</div>
          <div className="grid gap-3">
            {newBadges.map(b => (
              <div key={b.id} className="rounded-xl p-4 flex items-center gap-4 anim-pop" style={{ backgroundColor: C.bgSoft, border: `2px solid ${C.gold}` }}>
                <div className="text-4xl">{b.icon}</div>
                <div className="flex-1 min-w-0">
                  <div className="font-display font-bold text-lg" style={{ color: C.ink }}>{b.name}</div>
                  <div className="font-body text-xs" style={{ color: C.inkSoft }}>{b.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {hasMistakes && !reviewDone && (
        <div className="mb-5 rounded-2xl overflow-hidden" style={{ border: `2px solid ${C.gold}`, backgroundColor: C.bgSoft }}>
          <div className="px-4 py-3 flex items-center gap-2" style={{ backgroundColor: C.gold, color: C.ink }}>
            <GraduationCap size={20} />
            <div className="font-display font-bold text-lg">Let's lock these in</div>
          </div>
          <div className="px-4 pt-4 pb-4">
            <p className="font-body text-sm mb-4" style={{ color: C.ink }}>
              You stumbled on {missed.length} {missed.length === 1 ? 'exercise' : 'exercises'}. Here is the grammar to revisit before moving on:
            </p>
            <div className="space-y-3 mb-4">
              {concepts.map(cid => {
                const concept = CONCEPTS[cid];
                if (!concept) return null;
                return (
                  <div key={cid} className="rounded-lg p-3" style={{ backgroundColor: C.bg, border: `1px solid ${C.border}` }}>
                    <div className="flex items-start gap-2">
                      <Lightbulb size={14} style={{ color: C.gold, flexShrink: 0, marginTop: 3 }} fill={C.gold} />
                      <div className="min-w-0 flex-1">
                        <div className="font-display font-bold text-sm mb-1" style={{ color: C.ink }}>{concept.label}</div>
                        <p className="font-body text-xs leading-relaxed" style={{ color: C.inkSoft }}>{concept.rule}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            <BigButton onClick={onStartReview} variant="gold" icon={<RotateCcw size={18} />}>
              Start quick review ({missed.length} {missed.length === 1 ? 'question' : 'questions'})
            </BigButton>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {nextLesson && (!hasMistakes || reviewDone) ? (
          <>
            <BigButton onClick={onNextLesson} icon={<ArrowRight size={20} />}>
              Start Lektion {nextLesson.number}: {nextLesson.title}
            </BigButton>
            <BigButton onClick={onHome} variant="secondary" icon={<Home size={18} />}>Back to home</BigButton>
          </>
        ) : !nextLesson && (!hasMistakes || reviewDone) ? (
          <>
            <BigButton onClick={onHome} icon={<Home size={18} />}>Back to home</BigButton>
            <BigButton onClick={onReplay} variant="secondary" icon={<RotateCcw size={18} />}>Practice again</BigButton>
          </>
        ) : (
          <BigButton onClick={onHome} variant="secondary" icon={<Home size={18} />}>Back to home (skip review)</BigButton>
        )}
      </div>
    </div>
  );
}

function BadgesView({ progress, onBack }) {
  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-6 anim-rise">
      <div className="flex items-center gap-2 mb-6">
        <button onClick={onBack} className="p-1"><ChevronLeft size={20} style={{ color: C.ink }} /></button>
        <h1 className="font-display font-black text-3xl" style={{ color: C.ink }}>Badges</h1>
      </div>
      <p className="font-body text-sm mb-5" style={{ color: C.inkSoft }}>
        You've earned <strong>{progress.badges.length}</strong> of <strong>{BADGES.length}</strong>. Keep going.
      </p>
      <div className="grid grid-cols-2 gap-3">
        {BADGES.map(b => {
          const earned = progress.badges.includes(b.id);
          return (
            <div key={b.id} className="rounded-xl p-4 text-center"
              style={{ backgroundColor: earned ? C.bgSoft : C.bg, border: `1.5px solid ${earned ? C.gold : C.border}`, opacity: earned ? 1 : 0.55 }}>
              <div className="text-4xl mb-2" style={{ filter: earned ? 'none' : 'grayscale(1)' }}>{earned ? b.icon : '🔒'}</div>
              <div className="font-display font-bold text-sm leading-tight" style={{ color: C.ink }}>{b.name}</div>
              <div className="font-body text-[10px] mt-1 leading-tight" style={{ color: C.inkSoft }}>{b.desc}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function AskTutorDrawer({ open, onClose, context, onFirstUse }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);
  const firstUseRef = useRef(false);
  const inputRef = useRef(null);

  useEffect(() => { if (open && inputRef.current) setTimeout(() => inputRef.current?.focus(), 100); }, [open]);
  useEffect(() => { if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight; }, [messages, loading]);

  if (!open || !context) return null;

  async function send(q) {
    const text = (q ?? input).trim();
    if (!text || loading) return;
    if (!firstUseRef.current) { firstUseRef.current = true; onFirstUse && onFirstUse(); }
    const nm = [...messages, { role: 'user', content: text }];
    setMessages(nm); setInput(''); setLoading(true);

    const instructions = `You are a warm, friendly German tutor helping a junior high school student (12-14 years old) learning German at the A1 level.

Current lesson:
Title: ${context.lessonTitle}
Level: ${context.lessonLevel}

What they are looking at:
${context.currentContent}

How to answer:
- Keep answers short. 2-4 sentences for most questions.
- When you use a grammar word like "pronoun" or "conjugation", briefly explain it in plain English.
- Always include a tiny concrete example.
- Be warm and natural. No em dashes. No corporate phrases. No "Great question!" openers.
- If they are stuck on an exercise, guide them with a leading question. Don't give the answer.
- Use plain prose, no markdown headings. Light asterisk emphasis on a key word is fine.

Now reply to the student. Only your reply, no preamble.`;

    const apiMessages = nm.map((m, i) => i === 0 && m.role === 'user'
      ? { role: 'user', content: `${instructions}\n\n---\nStudent's first question: ${m.content}` }
      : { role: m.role, content: m.content });

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: "claude-sonnet-4-20250514", max_tokens: 1000, messages: apiMessages }),
      });
      const raw = await res.text();
      let data; try { data = JSON.parse(raw); } catch { data = null; }
      if (!res.ok) throw new Error(data?.error?.message || `HTTP ${res.status}`);
      const ans = (data?.content || []).filter(b => b.type === 'text').map(b => b.text).join('\n').trim();
      setMessages([...nm, { role: 'assistant', content: ans || "Hmm, I didn't catch that. Try asking again?" }]);
    } catch (e) {
      const detail = e?.message ? ` (${e.message})` : '';
      setMessages([...nm, { role: 'assistant', content: `Sorry, couldn't reach the tutor${detail}. Try again in a second?` }]);
    }
    setLoading(false);
  }

  const suggestions = ["Can you explain this another way?", "Give me another example?", "I'm stuck. What should I think about?"];

  return (
    <>
      <div className="fixed inset-0 z-40" style={{ backgroundColor: 'rgba(31,26,20,0.45)' }} onClick={onClose} />
      <div className="fixed bottom-0 left-0 right-0 z-50 rounded-t-3xl flex flex-col anim-slide-up"
        style={{ backgroundColor: C.bg, height: '82vh', maxHeight: '82vh', border: `1.5px solid ${C.border}`, borderBottom: 'none' }}>
        <div className="flex justify-center pt-3 pb-1 flex-shrink-0">
          <div className="w-10 h-1 rounded-full" style={{ backgroundColor: C.border }} />
        </div>
        <div className="px-4 sm:px-6 pb-3 flex items-center justify-between flex-shrink-0" style={{ borderBottom: `1.5px solid ${C.border}` }}>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-md flex items-center justify-center font-display font-black"
              style={{ backgroundColor: C.gold, color: C.ink, transform: 'rotate(-3deg)', border: `2px solid ${C.ink}` }}>?</div>
            <div>
              <div className="font-display font-bold text-lg leading-none" style={{ color: C.ink }}>Your tutor</div>
              <div className="font-mono text-[10px] tracking-widest uppercase mt-0.5" style={{ color: C.inkSoft }}>{context.lessonTitle}</div>
            </div>
          </div>
          <button onClick={onClose} className="w-9 h-9 rounded-full flex items-center justify-center"
            style={{ backgroundColor: C.bgSoft, border: `1.5px solid ${C.border}` }}>
            <X size={16} style={{ color: C.ink }} />
          </button>
        </div>

        <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 min-h-0">
          {messages.length === 0 && (
            <div>
              <p className="font-body text-sm mb-4 leading-relaxed" style={{ color: C.inkSoft }}>
                Stuck or curious? I can see what you're working on. Ask me anything about it.
              </p>
              <div className="flex flex-col gap-2">
                {suggestions.map((s, i) => (
                  <button key={i} onClick={() => send(s)} disabled={loading}
                    className="text-left rounded-lg px-3 py-2.5 font-body text-sm transition-all"
                    style={{ backgroundColor: C.bgSoft, border: `1px dashed ${C.border}`, color: C.ink }}>
                    <Sparkles size={11} style={{ color: C.gold, display: 'inline', marginRight: 6, marginBottom: 2 }} fill={C.gold} />{s}
                  </button>
                ))}
              </div>
            </div>
          )}
          {messages.map((m, i) => (
            <div key={i} className={`mb-3 flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} anim-rise`}>
              <div className="max-w-[85%] rounded-2xl px-3.5 py-2.5 font-body text-sm leading-relaxed whitespace-pre-wrap"
                style={{ backgroundColor: m.role === 'user' ? C.ink : C.bgSoft, color: m.role === 'user' ? C.bg : C.ink,
                  border: m.role === 'user' ? 'none' : `1px solid ${C.border}` }}>
                {m.content}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start mb-3">
              <div className="rounded-2xl px-4 py-3 flex items-center gap-1.5" style={{ backgroundColor: C.bgSoft, border: `1px solid ${C.border}` }}>
                <span className="w-1.5 h-1.5 rounded-full bounce-dot" style={{ backgroundColor: C.ink }} />
                <span className="w-1.5 h-1.5 rounded-full bounce-dot" style={{ backgroundColor: C.ink, animationDelay: '0.15s' }} />
                <span className="w-1.5 h-1.5 rounded-full bounce-dot" style={{ backgroundColor: C.ink, animationDelay: '0.3s' }} />
              </div>
            </div>
          )}
        </div>

        <div className="px-4 sm:px-6 py-3 flex items-center gap-2 flex-shrink-0" style={{ borderTop: `1.5px solid ${C.border}` }}>
          <input ref={inputRef} type="text" value={input} onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') send(); }}
            placeholder="Ask a question..." disabled={loading}
            className="flex-1 rounded-full px-4 py-2.5 font-body text-sm"
            style={{ backgroundColor: C.bgSoft, border: `1.5px solid ${C.border}`, color: C.ink }} />
          <button onClick={() => send()} disabled={loading || !input.trim()}
            className="w-11 h-11 rounded-full flex items-center justify-center disabled:opacity-40 flex-shrink-0"
            style={{ backgroundColor: C.red, color: C.bg }}><Send size={17} /></button>
        </div>
      </div>
    </>
  );
}

function GeneratingLessonOverlay({ stage }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6" style={{ backgroundColor: 'rgba(31,26,20,0.85)' }}>
      <div className="max-w-sm w-full rounded-2xl p-6 text-center" style={{ backgroundColor: C.bg, border: `2px solid ${C.gold}` }}>
        <div className="w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center anim-pop"
          style={{ backgroundColor: C.gold, color: C.ink }}>
          <Sparkles size={28} fill={C.ink} />
        </div>
        <h3 className="font-display font-black text-2xl mb-2" style={{ color: C.ink }}>Creating your next lesson</h3>
        <p className="font-body text-sm mb-4" style={{ color: C.inkSoft }}>{stage}</p>
        <div className="flex justify-center gap-1.5">
          <span className="w-2 h-2 rounded-full bounce-dot" style={{ backgroundColor: C.ink }} />
          <span className="w-2 h-2 rounded-full bounce-dot" style={{ backgroundColor: C.ink, animationDelay: '0.15s' }} />
          <span className="w-2 h-2 rounded-full bounce-dot" style={{ backgroundColor: C.ink, animationDelay: '0.3s' }} />
        </div>
      </div>
    </div>
  );
}

async function generateLessonFromAPI(existingLessons, onStage) {
  const lessonSummaries = existingLessons.map(l => ({
    number: l.number, title: l.title, subtitle: l.subtitle,
    concepts: Array.from(new Set(l.exercises.map(e => e.concept).filter(Boolean))),
  }));

  onStage('Picking a topic that builds on what you know...');

  const prompt = `You are creating the next lesson for a German learning app targeting a junior high school student (12-14 years old) on the A1 path toward Goethe B1.

Lessons they've already completed:
${JSON.stringify(lessonSummaries, null, 2)}

Create ONE new A1 lesson that builds naturally on these. Pick ONE coherent topic. Good candidates for what comes next: colors, days of the week, school vocabulary, basic verbs (haben, mögen), food, hobbies, telling time. Pick based on what flows best.

Return ONLY valid JSON (no markdown fences, no commentary), matching this exact schema:

{
  "id": "a1-${existingLessons.length + 1}",
  "level": "A1",
  "number": ${existingLessons.length + 1},
  "title": "German title (2-3 words max)",
  "subtitle": "Short English tagline",
  "description": "One-sentence description.",
  "grammar": [
    {"heading": "string", "body": "2-4 sentence explanation in plain English. Define grammar terms. No em dashes. Student is still learning English grammar, so explain words like 'verb' or 'article' the first time.",
     "examples": [{"de": "German", "en": "English meaning"}],
     "tip": "Optional short tip or mnemonic."}
  ],
  "exercises": [
    {"type": "multiple-choice", "prompt": "...", "options": ["a","b","c","d"], "correct": 0, "concept": "concept-id"},
    {"type": "fill-blank", "prompt": "...", "sentenceBefore": "...", "sentenceAfter": "...", "options": ["a","b","c","d"], "correct": 0, "hint": "optional", "concept": "concept-id"},
    {"type": "translate-de-en", "prompt": "Translate to English:", "german": "...", "wordBank": ["..."], "correct": ["word1","word2"], "concept": "concept-id"},
    {"type": "translate-en-de", "prompt": "Translate to German:", "english": "...", "wordBank": ["..."], "correct": ["Wort1","Wort2"], "hint": "optional", "concept": "concept-id"},
    {"type": "match-pairs", "prompt": "...", "leftHeader": "...", "rightHeader": "...", "pairs": [{"left":"a","right":"1"}], "concept": "concept-id"},
    {"type": "listen-choose", "prompt": "...", "audio": "German sentence to speak", "options": [{"text":"...","translation":"..."}], "correct": 0, "concept": "concept-id"},
    {"type": "complete-dialogue", "prompt": "...", "dialogue": [{"speaker":"Anna","line":"..."},{"speaker":"Ben","line":"... ___ ...","isBlank":true}], "options": ["a","b","c","d"], "correct": 0, "concept": "concept-id"}
  ]
}

Requirements:
- 5 to 6 grammar scenes. Last scene is a "Ready?" style transition with empty examples array.
- Exactly 10 exercises. Mix types: include at least one multiple-choice, fill-blank, translate-de-en, translate-en-de, listen-choose. Match-pairs and complete-dialogue are great too.
- Each exercise has a "concept" field with a short kebab-case id (e.g. "colors", "days-week"). Reuse ids across exercises that test the same rule.
- Build on known grammar: sein, heißen, basic pronouns, numbers. Don't introduce too many new concepts at once.
- German should be correct and natural.
- No em dashes anywhere.
- For match-pairs, pairs array should have 4 items.
- For listen-choose, options should have 3-4 items.
- For multiple-choice, options should have exactly 4 items.`;

  onStage('Drafting the grammar explanations...');

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model: "claude-sonnet-4-20250514", max_tokens: 8000, messages: [{ role: 'user', content: prompt }] }),
  });
  const raw = await res.text();
  let data; try { data = JSON.parse(raw); } catch { data = null; }
  if (!res.ok) throw new Error(data?.error?.message || `HTTP ${res.status}`);

  onStage('Writing the exercises...');

  const text = (data?.content || []).filter(b => b.type === 'text').map(b => b.text).join('').trim();
  let cleaned = text.replace(/^```json\s*/i, '').replace(/\s*```$/, '').trim();
  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  if (firstBrace >= 0 && lastBrace > firstBrace) cleaned = cleaned.slice(firstBrace, lastBrace + 1);

  let lesson;
  try { lesson = JSON.parse(cleaned); }
  catch (e) { throw new Error('The tutor returned something I couldn\'t parse. Try again?'); }

  if (!lesson.exercises || !Array.isArray(lesson.exercises) || lesson.exercises.length === 0) throw new Error('The lesson was missing exercises. Try again?');
  if (!lesson.grammar || !Array.isArray(lesson.grammar) || lesson.grammar.length === 0) throw new Error('The lesson was missing grammar. Try again?');

  return lesson;
}

// ============================================================================
// SPRACHBAD — Pure immersion, chat-style. German only. AI-driven conversation.
// ============================================================================

// Scenes now define a character and a conversational goal, not scripted prompts.
// The AI plays the character and drives the conversation, staying at A1 level.
const SPRACHBAD_SCENES = [
  {
    id: 'kennenlernen', title: 'Kennenlernen', emoji: '👋', difficulty: 1,
    setup: 'Du triffst jemanden zum ersten Mal.',
    character: 'Lea, a friendly 13-year-old German girl meeting the student for the first time',
    goal: 'Get to know the student: their name, where they are from, their age, maybe siblings or favorite color.',
    opener: 'Hallo! Wie heißt du?',
    minExchanges: 5,
    maxExchanges: 20,
  },
  {
    id: 'im-cafe', title: 'Im Café', emoji: '☕', difficulty: 2,
    setup: 'Du bist in einem Café. Der Kellner kommt an deinen Tisch.',
    character: 'Herr Weber, a polite café waiter who uses formal "Sie" with customers',
    goal: 'Take the student\'s order: a drink, maybe something to eat, and make small talk about whether they\'re hungry or if it\'s their first visit.',
    opener: 'Guten Tag! Willkommen. Was möchten Sie trinken?',
    minExchanges: 4,
    maxExchanges: 20,
  },
  {
    id: 'in-der-schule', title: 'In der Schule', emoji: '🎒', difficulty: 2,
    setup: 'Du bist in der Schule. Eine neue Schülerin spricht mit dir.',
    character: 'Mia, a new student at the school, curious about everything',
    goal: 'Learn about the student\'s school life: their grade, favorite subject, schedule, opinions on subjects and teachers.',
    opener: 'Hi! Ich bin neu hier. In welcher Klasse bist du?',
    minExchanges: 5,
    maxExchanges: 20,
  },
  {
    id: 'familie', title: 'Über deine Familie', emoji: '👨‍👩‍👧', difficulty: 2,
    setup: 'Dein neuer Freund fragt über deine Familie.',
    character: 'Ben, a curious classmate who wants to know about the student\'s family',
    goal: 'Learn about the student\'s family: how many people, names, ages, who does what.',
    opener: 'Erzähl mir von deiner Familie! Wie viele Personen seid ihr?',
    minExchanges: 4,
    maxExchanges: 20,
  },
  {
    id: 'heute', title: 'Wie war dein Tag?', emoji: '🌞', difficulty: 3,
    setup: 'Es ist Abend. Jemand fragt über deinen Tag.',
    character: 'Oma Helga, a warm grandmother asking about the student\'s day over dinner',
    goal: 'Chat about the day: how it went, what day it is, what\'s planned tomorrow, if they\'re hungry and what they want to eat.',
    opener: 'Hallo mein Schatz! Wie war dein Tag heute?',
    minExchanges: 5,
    maxExchanges: 20,
  },
];

// ============================================================================
// SPRACHBAD CHAT VIEW — conversational immersion
// ============================================================================
// ============================================================================
// Small rating badge + aspirational "next level" rewrite, collapsed by default
// ============================================================================
const LEVEL_COLORS = {
  A1: '#6BA485', A2: '#2F6B47', B1: '#D4A63C', B2: '#C93F3A', C1: '#7A3E9E', C2: '#7A3E9E',
};

function UserMessageRating({ rating, correctionOk, speakGerman }) {
  const [expanded, setExpanded] = useState(false);
  const level = rating.level || 'A1';
  const nextLabel = rating.nextLevelLabel || '';
  const hasNext = !!(rating.aspirationalNextLevel && rating.aspirationalNextLevel.trim());
  const levelColor = LEVEL_COLORS[level] || C.inkSoft;

  return (
    <div className="flex flex-col items-end gap-1 max-w-[90%] w-full">
      <div className="flex items-center gap-1.5 px-1">
        {correctionOk && <Check size={10} strokeWidth={3} style={{ color: C.green }} />}
        <span className="font-mono text-[9px] tracking-widest uppercase px-1.5 py-0.5 rounded"
          style={{ backgroundColor: levelColor, color: C.bg }}>
          {level}
        </span>
        {hasNext && (
          <button onClick={() => setExpanded(e => !e)}
            className="font-mono text-[9px] tracking-widest uppercase inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded transition-opacity"
            style={{ color: C.inkSoft, border: `1px dashed ${C.border}` }}>
            {expanded ? '↑ hide' : `↗ see at ${nextLabel}`}
          </button>
        )}
      </div>

      {expanded && hasNext && (
        <div className="rounded-xl p-3 anim-rise" style={{ backgroundColor: '#FAF2D9', border: `1.5px dashed ${C.gold}` }}>
          <div className="flex items-center gap-1.5 mb-2">
            <span className="font-mono text-[9px] tracking-widest uppercase px-1.5 py-0.5 rounded"
              style={{ backgroundColor: LEVEL_COLORS[nextLabel] || C.gold, color: C.bg }}>
              {nextLabel}
            </span>
            <span className="font-mono text-[9px] tracking-widest uppercase" style={{ color: C.inkSoft }}>version</span>
          </div>
          <div className="flex items-start gap-2 mb-2">
            <button onClick={() => speakGerman(rating.aspirationalNextLevel)}
              className="flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center mt-0.5"
              style={{ backgroundColor: C.ink, color: C.bg }}>
              <Volume2 size={10} />
            </button>
            <div className="font-display font-bold text-sm leading-snug" style={{ color: C.ink }}>
              {rating.aspirationalNextLevel}
            </div>
          </div>
          {rating.nextLevelNote && (
            <div className="flex gap-1.5 items-start">
              <Lightbulb size={10} style={{ color: C.gold, flexShrink: 0, marginTop: 2 }} fill={C.gold} />
              <p className="font-body text-xs leading-snug italic" style={{ color: C.inkSoft }}>
                {rating.nextLevelNote}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function SprachbadView({ scene, onComplete, onBack }) {
  // messages: { role: 'assistant'|'user', content, correction? (for user msgs) }
  const [messages, setMessages] = useState([]);
  const [userInput, setUserInput] = useState('');
  const [thinking, setThinking] = useState(false);
  const [showTranslation, setShowTranslation] = useState({}); // { messageIdx: englishText }
  const [translating, setTranslating] = useState(null); // messageIdx currently being translated
  const [stats, setStats] = useState({ exchanges: 0, good: 0, corrected: 0 });
  const [isListening, setIsListening] = useState(false);
  const [micError, setMicError] = useState(null);
  const [conversationDone, setConversationDone] = useState(false);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);
  const recogRef = useRef(null);
  const spokenRef = useRef(new Set());

  // Seed conversation with the opener
  useEffect(() => {
    setMessages([{ role: 'assistant', content: scene.opener }]);
  }, [scene.id]);

  // Auto-speak new assistant messages (once each)
  useEffect(() => {
    const lastIdx = messages.length - 1;
    const last = messages[lastIdx];
    if (last && last.role === 'assistant' && !spokenRef.current.has(lastIdx)) {
      spokenRef.current.add(lastIdx);
      const t = setTimeout(() => speakGerman(last.content), 300);
      return () => clearTimeout(t);
    }
  }, [messages]);

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, thinking]);

  // Focus input after every assistant turn
  useEffect(() => {
    const last = messages[messages.length - 1];
    if (last?.role === 'assistant' && !thinking && !conversationDone) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [messages, thinking, conversationDone]);

  // Detect iframe (mic typically doesn't work in cross-origin iframes)
  const inIframe = typeof window !== 'undefined' && window.self !== window.top;
  const speechSupported = typeof window !== 'undefined' &&
    ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);

  function toggleListen() {
    if (isListening) { recogRef.current?.stop(); setIsListening(false); return; }
    if (!speechSupported) {
      setMicError('Your browser does not support speech input. Try Chrome or Edge.');
      setTimeout(() => setMicError(null), 4000);
      return;
    }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const r = new SR();
    r.lang = 'de-DE';
    r.interimResults = false;
    r.maxAlternatives = 1;
    r.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      setUserInput(prev => prev ? `${prev} ${transcript}` : transcript);
      setIsListening(false);
    };
    r.onerror = (e) => {
      setIsListening(false);
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
        setMicError(inIframe
          ? 'Microphone is blocked in this preview. Works when installed as a web app.'
          : 'Microphone access was denied. Check your browser settings.');
      } else if (e.error === 'no-speech') {
        setMicError('I didn\'t hear anything. Try again.');
      } else {
        setMicError(`Speech error: ${e.error}`);
      }
      setTimeout(() => setMicError(null), 4000);
    };
    r.onend = () => setIsListening(false);
    recogRef.current = r;
    try {
      r.start();
      setIsListening(true);
    } catch (e) {
      setIsListening(false);
      setMicError('Could not start microphone. Try tapping again.');
      setTimeout(() => setMicError(null), 3000);
    }
  }

  async function translateMessage(idx) {
    if (showTranslation[idx] || translating === idx) return;
    setTranslating(idx);
    const msg = messages[idx];
    if (!msg || msg.role !== 'assistant') { setTranslating(null); return; }
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 150,
          messages: [{ role: 'user', content: `Translate this German sentence to natural English. Reply with ONLY the translation, no preamble:\n\n"${msg.content}"` }],
        }),
      });
      const data = await res.json();
      if (res.ok) {
        const en = (data?.content || []).filter(b => b.type === 'text').map(b => b.text).join('').trim().replace(/^["']|["']$/g, '');
        setShowTranslation(prev => ({ ...prev, [idx]: en }));
      }
    } catch (e) { /* silently fail */ }
    setTranslating(null);
  }

  async function sendMessage() {
    const text = userInput.trim();
    if (!text || thinking || conversationDone) return;

    const userMsgIdx = messages.length;
    const updated = [...messages, { role: 'user', content: text }];
    setMessages(updated);
    setUserInput('');
    setThinking(true);
    setStats(s => ({ ...s, exchanges: s.exchanges + 1 }));

    const exchangeCount = stats.exchanges + 1;
    const shouldEnd = exchangeCount >= scene.maxExchanges;
    const canEnd = exchangeCount >= scene.minExchanges;

    // Build conversation history for the AI
    const history = updated.map(m => ({
      role: m.role,
      content: m.content,
    }));

    const systemPrompt = `You are ${scene.character}.

Scene: ${scene.setup}
Goal: ${scene.goal}

You are talking to a German learner. Their baseline is A1 level (basic greetings, pronouns, sein, heißen, haben, mögen, numbers 0-100, days, colors, family, school, food, drinks, simple present-tense sentences, mein/meine, ein/eine, der/die/das).

RULES for YOUR reply (the "reply" field):
- Reply ONLY in German. Match the student's level: if they speak A1, reply in A1. If A2+, you can use slightly richer German back.
- Keep replies SHORT: 1-2 sentences, usually ending with a question.
- Stay in character as ${scene.character}.
- Do NOT correct grammar in your reply. A separate field handles that.
- No em dashes.
- ${shouldEnd ? 'FINAL exchange: say goodbye (Tschüss / Bis bald) and set end: true.' : canEnd ? 'You can continue with a question OR end naturally.' : 'Continue with a question to make progress toward your goal.'}

RULES for JUDGING the student's message: "${text}"

ACCEPT leniently: typos, missing umlauts, lowercase nouns, short answers, valid variations.
REJECT only: English words used, doesn't answer, grammar unintelligible.

If rejected, fill in: errorType (short label like 'verb form'), errorExplanation (1-2 sentences, plain English), corrected (fixed German), highlightWrong (the wrong substring from their message exactly as they wrote it), highlightRight (the replacement).

RULES for RATING the student's message (the "rating" field):

Rate the German sophistication on this scale:
- "A1" = simple present-tense sentences, basic vocab, subject + verb + object, maybe one clause. E.g. "Ich heiße Hasif." / "Ich komme aus Berlin."
- "A2" = uses past tense (war, hatte, perfekt with haben/sein), modal verbs (können, wollen, müssen), simple subordinate clauses with weil or dass, more varied vocab.
- "B1" = multiple connected clauses, comfortable past narratives, relative clauses (der/die/das as connectors), subjunctive for politeness (würde, hätte), wider vocab.
- "B2" = complex sentence structures, passive voice, Konjunktiv II in argument, idiomatic expressions, abstract topics.
- "C1" = near-native flow, nuanced connectors (dennoch, allerdings, beziehungsweise), advanced vocab, stylistic variation.

For the "aspirationalNextLevel" field: show a natural way the same IDEA could be expressed at ONE level higher. If rated A1, show an A2 version. If A2, show B1. Etc. For C1, show a refined C1 variant rather than C2. Keep it the same meaning, just richer grammar/vocab. Include a short "nextLevelLabel" like "A2" and a 1-sentence "nextLevelNote" explaining WHAT is richer about it (e.g. "This uses the past tense 'war' and a weil-clause").

If the student's answer is just "Ja" / "Nein" / a single word, give a reasonable A1 rating and show what a fuller answer at A2 would look like.`;

    const apiMessages = [
      { role: 'user', content: `${systemPrompt}

Conversation so far:
${history.slice(0, -1).map(m => `${m.role === 'assistant' ? scene.character.split(',')[0] : 'Student'}: ${m.content}`).join('\n')}

Student's latest: ${text}

Respond with ONLY this JSON object, no other text, no markdown fences:
{"reply":"...","judgment":{"ok":true,"errorType":"","errorExplanation":"","corrected":"","highlightWrong":"","highlightRight":""},"rating":{"level":"A1","aspirationalNextLevel":"","nextLevelLabel":"A2","nextLevelNote":""},"end":false}` },
    ];

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 2000,
          messages: apiMessages,
        }),
      });
      const raw = await res.text();
      let data; try { data = JSON.parse(raw); } catch { data = null; }
      if (!res.ok) {
        console.error('Sprachbad API HTTP error:', res.status, raw);
        throw new Error(data?.error?.message || `HTTP ${res.status}`);
      }
      const txt = (data?.content || []).filter(b => b.type === 'text').map(b => b.text).join('').trim();
      if (!txt) {
        console.error('Sprachbad: empty response from API', data);
        throw new Error('Empty response');
      }

      // Robust JSON extraction: strip fences, find outermost braces
      let cleaned = txt.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();
      const fb = cleaned.indexOf('{');
      const lb = cleaned.lastIndexOf('}');
      if (fb < 0 || lb <= fb) {
        console.error('Sprachbad: no JSON object found in response:', txt);
        throw new Error('No JSON in response');
      }
      cleaned = cleaned.slice(fb, lb + 1);

      let parsed;
      try {
        parsed = JSON.parse(cleaned);
      } catch (parseErr) {
        console.error('Sprachbad: JSON parse failed. Raw:', txt);
        console.error('Cleaned attempt:', cleaned);
        // One more attempt: try to find the first valid JSON object by progressive trimming
        for (let end = lb; end > fb; end--) {
          try {
            parsed = JSON.parse(cleaned.slice(0, end - fb + 1));
            break;
          } catch { /* keep trying */ }
        }
        if (!parsed) throw parseErr;
      }

      // Attach correction + rating to the user's message
      if (parsed.judgment || parsed.rating) {
        setMessages(prev => prev.map((m, i) => i === userMsgIdx
          ? { ...m, correction: parsed.judgment, rating: parsed.rating }
          : m));
        if (parsed.judgment?.ok) setStats(s => ({ ...s, good: s.good + 1 }));
        else if (parsed.judgment) setStats(s => ({ ...s, corrected: s.corrected + 1 }));
        // Track level distribution
        if (parsed.rating?.level) {
          const lvl = parsed.rating.level;
          setStats(s => ({ ...s, levels: { ...(s.levels || {}), [lvl]: ((s.levels || {})[lvl] || 0) + 1 } }));
        }
      }

      // Add the character's reply
      if (parsed.reply && parsed.reply.trim()) {
        setMessages(prev => [...prev, { role: 'assistant', content: parsed.reply.trim() }]);
      } else {
        console.error('Sprachbad: parsed response but no reply field:', parsed);
        setMessages(prev => [...prev, { role: 'assistant', content: 'Hmm, interessant! Erzähl mir mehr.' }]);
      }

      if (parsed.end || shouldEnd) {
        setConversationDone(true);
      }
    } catch (e) {
      console.error('Sprachbad error:', e);
      // Show the real error to the user so they can diagnose
      const detail = e?.message ? ` [${e.message}]` : '';
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `Entschuldigung! (Sorry, I had a technical hiccup${detail}. Please try again.)`,
        isError: true,
      }]);
    }
    setThinking(false);
  }

  function finishScene() {
    onComplete(stats);
  }

  const progressPct = Math.min(100, (stats.exchanges / scene.maxExchanges) * 100);

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-4 flex flex-col h-screen">
      {/* Header */}
      <div className="flex items-center gap-3 mb-3 flex-shrink-0">
        <button onClick={onBack} className="p-1"><ChevronLeft size={20} style={{ color: C.ink }} /></button>
        <div className="flex-1 min-w-0 flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center text-lg"
            style={{ backgroundColor: C.green, color: C.bg, border: `1.5px solid ${C.ink}` }}>
            {scene.emoji}
          </div>
          <div className="min-w-0">
            <div className="font-display font-bold text-base leading-none truncate" style={{ color: C.ink }}>{scene.title}</div>
            <div className="font-mono text-[9px] tracking-widest uppercase mt-0.5 truncate" style={{ color: C.inkSoft }}>
              Sprachbad · {stats.exchanges}/{scene.maxExchanges} exchanges
            </div>
          </div>
        </div>
        <div className="w-16 relative h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: C.bgSoft }}>
          <div className="absolute inset-y-0 left-0 transition-all duration-500 rounded-full"
            style={{ width: `${progressPct}%`, backgroundColor: C.green }} />
        </div>
      </div>

      {/* Scene setup hint (tiny, only while conversation is short) */}
      {stats.exchanges < 2 && (
        <div className="rounded-lg px-3 py-2 mb-3 flex items-center gap-2 flex-shrink-0" style={{ backgroundColor: C.bgSoft, border: `1.5px dashed ${C.border}` }}>
          <span className="font-mono text-[10px] tracking-wider uppercase" style={{ color: C.inkSoft }}>Szene:</span>
          <span className="font-body text-xs italic" style={{ color: C.ink }}>{scene.setup}</span>
        </div>
      )}

      {/* Chat scroll area */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto rounded-2xl p-3 sm:p-4 mb-3"
        style={{ backgroundColor: C.bgSoft, border: `1.5px solid ${C.border}` }}>
        {messages.map((m, i) => (
          <div key={i} className="mb-3 anim-rise">
            {m.role === 'assistant' ? (
              <div className="flex items-start gap-2 max-w-[90%]">
                <button onClick={() => speakGerman(m.content)}
                  className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center mt-0.5"
                  style={{ backgroundColor: C.ink, color: C.bg }} aria-label="Replay">
                  <Volume2 size={13} />
                </button>
                <div className="min-w-0">
                  <div className="rounded-2xl rounded-tl-sm px-3.5 py-2.5 font-display text-base sm:text-lg leading-snug"
                    style={{ backgroundColor: C.bg, color: C.ink, border: `1.5px solid ${C.border}` }}>
                    {m.content}
                  </div>
                  {showTranslation[i] ? (
                    <div className="mt-1 px-1 font-body text-xs italic" style={{ color: C.inkSoft }}>
                      🇬🇧 {showTranslation[i]}
                    </div>
                  ) : (
                    <button onClick={() => translateMessage(i)} disabled={translating === i}
                      className="mt-1 px-1 font-mono text-[10px] tracking-wider uppercase opacity-50 hover:opacity-100 inline-flex items-center gap-1"
                      style={{ color: C.inkSoft }}>
                      <HelpCircle size={10} /> {translating === i ? 'Übersetze...' : 'Verstehst du nicht? (translate)'}
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-end gap-1">
                <div className="max-w-[90%]">
                  <div className="rounded-2xl rounded-tr-sm px-3.5 py-2.5 font-body text-base"
                    style={{
                      backgroundColor: m.correction?.ok === false ? '#FCEAE7' : C.ink,
                      color: m.correction?.ok === false ? C.ink : C.bg,
                      border: m.correction?.ok === false ? `1.5px solid ${C.red}` : 'none',
                    }}>
                    {m.correction?.ok === false && m.correction.highlightWrong ? (
                      (() => {
                        const target = m.correction.highlightWrong;
                        const idx = m.content.toLowerCase().indexOf(target.toLowerCase());
                        if (idx < 0) return m.content;
                        return (
                          <>
                            {m.content.slice(0, idx)}
                            <span style={{ textDecoration: 'line-through', color: C.red, fontWeight: 700 }}>
                              {m.content.slice(idx, idx + target.length)}
                            </span>
                            {m.content.slice(idx + target.length)}
                          </>
                        );
                      })()
                    ) : m.content}
                  </div>
                </div>

                {/* Inline correction card under the user's bubble */}
                {m.correction && m.correction.ok === false && (
                  <div className="max-w-[90%] rounded-xl p-3 anim-pop"
                    style={{ backgroundColor: '#E3F0E6', border: `1.5px solid ${C.green}` }}>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-mono text-[9px] tracking-widest uppercase px-2 py-0.5 rounded-full"
                        style={{ backgroundColor: C.red, color: C.bg }}>
                        {m.correction.errorType || 'correction'}
                      </span>
                    </div>
                    {m.correction.corrected && (
                      <div className="flex items-start gap-2 mb-2">
                        <button onClick={() => speakGerman(m.correction.corrected)}
                          className="flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center mt-0.5"
                          style={{ backgroundColor: C.green, color: C.bg }}>
                          <Volume2 size={10} />
                        </button>
                        <div className="font-display font-bold text-sm" style={{ color: C.ink }}>
                          {m.correction.highlightRight && m.correction.corrected.toLowerCase().includes(m.correction.highlightRight.toLowerCase()) ? (
                            (() => {
                              const t = m.correction.highlightRight;
                              const idx = m.correction.corrected.toLowerCase().indexOf(t.toLowerCase());
                              if (idx < 0) return m.correction.corrected;
                              return (
                                <>
                                  {m.correction.corrected.slice(0, idx)}
                                  <span style={{ backgroundColor: '#C7E8D0', padding: '0 3px', borderRadius: 3, fontWeight: 900 }}>
                                    {m.correction.corrected.slice(idx, idx + t.length)}
                                  </span>
                                  {m.correction.corrected.slice(idx + t.length)}
                                </>
                              );
                            })()
                          ) : m.correction.corrected}
                        </div>
                      </div>
                    )}
                    {m.correction.errorExplanation && (
                      <div className="flex gap-1.5 items-start">
                        <Lightbulb size={11} style={{ color: C.gold, flexShrink: 0, marginTop: 2 }} fill={C.gold} />
                        <p className="font-body text-xs leading-snug" style={{ color: C.ink }}>
                          {m.correction.errorExplanation}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* Rating + aspirational next-level */}
                {m.rating && m.rating.level && (
                  <UserMessageRating rating={m.rating} correctionOk={m.correction?.ok !== false} speakGerman={speakGerman} />
                )}
              </div>
            )}
          </div>
        ))}

        {thinking && (
          <div className="flex items-start gap-2 anim-rise">
            <div className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center"
              style={{ backgroundColor: C.ink, color: C.bg }}>
              <span className="text-xs">{scene.emoji}</span>
            </div>
            <div className="rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-1.5"
              style={{ backgroundColor: C.bg, border: `1.5px solid ${C.border}` }}>
              <span className="w-1.5 h-1.5 rounded-full bounce-dot" style={{ backgroundColor: C.ink }} />
              <span className="w-1.5 h-1.5 rounded-full bounce-dot" style={{ backgroundColor: C.ink, animationDelay: '0.15s' }} />
              <span className="w-1.5 h-1.5 rounded-full bounce-dot" style={{ backgroundColor: C.ink, animationDelay: '0.3s' }} />
            </div>
          </div>
        )}
      </div>

      {/* Mic error toast */}
      {micError && (
        <div className="rounded-lg px-3 py-2 mb-2 flex items-center gap-2 anim-rise flex-shrink-0"
          style={{ backgroundColor: '#FCEAE7', border: `1.5px solid ${C.red}` }}>
          <X size={14} style={{ color: C.red, flexShrink: 0 }} />
          <span className="font-body text-xs" style={{ color: C.ink }}>{micError}</span>
        </div>
      )}

      {/* Input row or finish button */}
      {conversationDone ? (
        <BigButton onClick={finishScene} variant="success" icon={<ArrowRight size={20} />}>
          Szene beenden · See how you did
        </BigButton>
      ) : (
        <div className="flex items-end gap-2 flex-shrink-0">
          <div className="flex-1 relative">
            <input
              ref={inputRef}
              type="text"
              value={userInput}
              onChange={e => setUserInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !thinking) sendMessage(); }}
              placeholder="Antworte auf Deutsch..."
              disabled={thinking}
              className="w-full rounded-xl px-4 py-3 pr-12 font-display text-base"
              style={{ backgroundColor: C.bg, border: `2px solid ${C.border}`, color: C.ink }}
            />
            {speechSupported && !inIframe && (
              <button
                onClick={toggleListen}
                disabled={thinking}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg flex items-center justify-center"
                style={{
                  backgroundColor: isListening ? C.red : C.bgSoft,
                  color: isListening ? C.bg : C.ink,
                  border: `1.5px solid ${isListening ? C.red : C.border}`,
                }}
                aria-label={isListening ? 'Stop' : 'Speak'}>
                <Mic size={15} />
              </button>
            )}
          </div>
          <button
            onClick={sendMessage}
            disabled={!userInput.trim() || thinking}
            className="btn-tactile w-12 h-12 rounded-xl flex items-center justify-center disabled:opacity-40"
            style={{ backgroundColor: C.red, color: C.bg, '--sc': C.redDeep }}>
            <Send size={18} />
          </button>
        </div>
      )}

      {/* Early exit if conversation is long but not "done" */}
      {!conversationDone && stats.exchanges >= scene.minExchanges && (
        <button onClick={() => setConversationDone(true)}
          className="mt-2 font-mono text-[10px] tracking-widest uppercase opacity-50 hover:opacity-100 flex-shrink-0"
          style={{ color: C.inkSoft }}>
          End conversation early →
        </button>
      )}
    </div>
  );
}

// ============================================================================
// SPRACHBAD HOME — scene picker
// ============================================================================
function SprachbadHome({ onPickScene, onBack, progress }) {
  const completed = progress.sprachbadCompleted || [];
  const [customOpen, setCustomOpen] = useState(false);
  const [customInput, setCustomInput] = useState('');
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState(null);

  async function generateCustomScene() {
    const situation = customInput.trim();
    if (!situation || generating) return;
    setGenerating(true);
    setGenError(null);

    const prompt = `A German learner wants to roleplay a custom scene. They described the situation:

"${situation}"

Create a scene definition. Return ONLY this JSON, no other text, no markdown fences:
{
  "id": "custom-<short-slug>",
  "title": "<German title, 2-4 words>",
  "emoji": "<one relevant emoji>",
  "difficulty": 2,
  "setup": "<one-sentence German description of the situation>",
  "character": "<brief English description of who the learner is talking to: name, role, tone. Keep it one sentence>",
  "goal": "<one sentence in English describing what the character is trying to accomplish in the conversation>",
  "opener": "<the character's FIRST German line to the learner, 1-2 sentences, appropriate to the situation. Use Sie or du based on context>",
  "minExchanges": 5,
  "maxExchanges": 20
}

Keep the German at A2 level (not too hard, not too easy). The character should sound natural for the situation. No em dashes anywhere.`;

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 800,
          messages: [{ role: 'user', content: prompt }],
        }),
      });
      const raw = await res.text();
      let data; try { data = JSON.parse(raw); } catch { data = null; }
      if (!res.ok) throw new Error(data?.error?.message || `HTTP ${res.status}`);
      const txt = (data?.content || []).filter(b => b.type === 'text').map(b => b.text).join('').trim();
      let cleaned = txt.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();
      const fb = cleaned.indexOf('{');
      const lb = cleaned.lastIndexOf('}');
      if (fb < 0 || lb <= fb) throw new Error('No JSON in response');
      cleaned = cleaned.slice(fb, lb + 1);
      const scene = JSON.parse(cleaned);
      if (!scene.opener || !scene.character || !scene.goal) throw new Error('Scene missing required fields');
      // Ensure sensible defaults
      scene.minExchanges = scene.minExchanges || 5;
      scene.maxExchanges = Math.min(scene.maxExchanges || 20, 20);
      scene.emoji = scene.emoji || '💬';
      scene.difficulty = scene.difficulty || 2;
      scene.isCustom = true;
      setGenerating(false);
      onPickScene(scene);
    } catch (e) {
      console.error('Custom scene generation failed:', e);
      setGenError(e.message || 'Could not build that scene. Try rephrasing?');
      setGenerating(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-6 anim-rise">
      <div className="flex items-center gap-2 mb-5">
        <button onClick={onBack} className="p-1"><ChevronLeft size={20} style={{ color: C.ink }} /></button>
      </div>
      <div className="mb-2"><Stamp color={C.green}>Immersion · German only</Stamp></div>
      <h1 className="font-display font-black text-4xl sm:text-5xl leading-[1.05]" style={{ color: C.ink }}>Sprachbad</h1>
      <p className="font-body text-base mt-2 mb-6" style={{ color: C.inkSoft }}>
        Real conversations. Just listen, understand, and reply in German.
      </p>

      <div className="rounded-xl p-4 mb-6 flex gap-3" style={{ backgroundColor: '#FAF2D9', border: `1.5px dashed ${C.gold}` }}>
        <Sparkles size={18} style={{ color: C.gold, flexShrink: 0, marginTop: 2 }} fill={C.gold} />
        <div>
          <div className="font-display font-bold text-sm mb-1" style={{ color: C.ink }}>How it works</div>
          <p className="font-body text-xs leading-relaxed" style={{ color: C.ink }}>
            Pick a scene or describe your own. The other person speaks German; reply in German. Each of your answers gets rated from A1 to C1, with a hint of how you'd say it at the next level up.
          </p>
        </div>
      </div>

      {/* Custom scene creator */}
      <div className="mb-6 rounded-2xl overflow-hidden" style={{ border: `2px solid ${C.ink}` }}>
        {!customOpen ? (
          <button onClick={() => setCustomOpen(true)}
            className="w-full p-4 flex items-center gap-4 text-left"
            style={{ backgroundColor: C.ink, color: C.bg }}>
            <div className="flex-shrink-0 w-12 h-12 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: C.gold, color: C.ink, border: `1.5px solid ${C.bg}` }}>
              <Sparkles size={18} fill={C.ink} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-mono text-[9px] tracking-widest uppercase opacity-75 mb-0.5">Your own scene</div>
              <div className="font-display font-black text-lg leading-tight">Describe a situation</div>
              <div className="font-body text-xs opacity-90 mt-0.5">"Checking out of my hotel" · "At the doctor" · "Ordering at a bakery"</div>
            </div>
            <ArrowRight size={18} />
          </button>
        ) : (
          <div className="p-4" style={{ backgroundColor: C.ink, color: C.bg }}>
            <div className="flex items-center justify-between mb-3">
              <div className="font-display font-bold text-base">Describe your scene</div>
              <button onClick={() => { setCustomOpen(false); setCustomInput(''); setGenError(null); }}
                className="w-7 h-7 rounded-full flex items-center justify-center"
                style={{ backgroundColor: 'rgba(251,246,236,0.15)' }}>
                <X size={13} />
              </button>
            </div>
            <p className="font-body text-xs opacity-85 mb-3">
              Who are you talking to, and why? You can write in English or German.
            </p>
            <textarea
              value={customInput}
              onChange={e => setCustomInput(e.target.value)}
              placeholder="I'm checking out of my hotel room and telling the receptionist..."
              rows={3}
              disabled={generating}
              className="w-full rounded-lg px-3 py-2 font-body text-sm mb-3"
              style={{ backgroundColor: C.bg, color: C.ink, border: `1.5px solid ${C.border}`, resize: 'vertical' }}
            />
            {genError && (
              <div className="rounded-lg px-3 py-2 mb-3 font-body text-xs"
                style={{ backgroundColor: '#FCEAE7', color: C.red, border: `1px solid ${C.red}` }}>
                {genError}
              </div>
            )}
            <button
              onClick={generateCustomScene}
              disabled={!customInput.trim() || generating}
              className="btn-tactile w-full py-3 rounded-xl font-display font-bold text-base flex items-center justify-center gap-2 disabled:opacity-40"
              style={{ backgroundColor: C.gold, color: C.ink, border: `2px solid ${C.bg}`, '--sc': C.bg }}>
              {generating ? (
                <>
                  <span className="flex gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bounce-dot" style={{ backgroundColor: C.ink }} />
                    <span className="w-1.5 h-1.5 rounded-full bounce-dot" style={{ backgroundColor: C.ink, animationDelay: '0.15s' }} />
                    <span className="w-1.5 h-1.5 rounded-full bounce-dot" style={{ backgroundColor: C.ink, animationDelay: '0.3s' }} />
                  </span>
                  Building your scene...
                </>
              ) : (
                <>Start conversation <ArrowRight size={18} /></>
              )}
            </button>
          </div>
        )}
      </div>

      <div className="font-mono text-[10px] tracking-widest uppercase mb-3" style={{ color: C.inkSoft }}>Or pick a ready-made scene</div>

      <div className="space-y-3">
        {SPRACHBAD_SCENES.map(scene => {
          const done = completed.includes(scene.id);
          return (
            <button key={scene.id} onClick={() => onPickScene(scene)}
              className="w-full rounded-xl p-4 flex items-center gap-4 text-left transition-all hover:translate-x-0.5"
              style={{ backgroundColor: C.bgSoft, border: `1.5px solid ${done ? C.green : C.border}` }}>
              <div className="flex-shrink-0 w-12 h-12 rounded-lg flex items-center justify-center text-2xl"
                style={{ backgroundColor: C.bg, border: `1.5px solid ${C.border}` }}>
                {scene.emoji}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <div className="font-display font-bold text-base" style={{ color: C.ink }}>{scene.title}</div>
                  {done && <Check size={14} strokeWidth={3} style={{ color: C.green }} />}
                </div>
                <div className="font-body text-xs italic" style={{ color: C.inkSoft }}>{scene.setup}</div>
                <div className="font-mono text-[10px] tracking-wider mt-1" style={{ color: C.inkSoft }}>
                  Stufe {scene.difficulty} · up to {scene.maxExchanges} exchanges
                </div>
              </div>
              <ArrowRight size={16} style={{ color: C.inkSoft }} />
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================================
// SPRACHBAD RESULTS VIEW
// ============================================================================
function SprachbadResultsView({ scene, stats, onHome, onRetry, onPickAnother }) {
  const acc = stats.exchanges > 0 ? Math.round((stats.good / stats.exchanges) * 100) : 100;
  const praise = acc >= 90 ? 'Ausgezeichnet!' : acc >= 70 ? 'Sehr gut!' : acc >= 50 ? 'Gut gemacht!' : 'Weiter üben!';
  const levels = stats.levels || {};
  const levelEntries = Object.entries(levels).sort((a, b) => {
    const order = { A1: 1, A2: 2, B1: 3, B2: 4, C1: 5, C2: 6 };
    return (order[a[0]] || 99) - (order[b[0]] || 99);
  });
  const totalRated = levelEntries.reduce((sum, [, n]) => sum + n, 0);

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-6 anim-rise">
      <div className="text-center mb-6">
        <div className="inline-block mb-4 anim-pop">
          <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto text-4xl"
            style={{ backgroundColor: C.green, color: C.bg, transform: 'rotate(-4deg)', border: `3px solid ${C.ink}` }}>
            {scene.emoji}
          </div>
        </div>
        <h1 className="font-display font-black text-4xl sm:text-5xl leading-tight mb-2" style={{ color: C.ink }}>{praise}</h1>
        <p className="font-body text-base" style={{ color: C.inkSoft }}>
          Szene "{scene.title}" abgeschlossen.
        </p>
      </div>

      <div className="rounded-2xl p-5 mb-5" style={{ backgroundColor: C.ink, color: C.bg }}>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <div className="font-mono text-[10px] tracking-widest uppercase opacity-70">Antworten</div>
            <div className="font-display font-black text-3xl">{stats.exchanges}</div>
          </div>
          <div>
            <div className="font-mono text-[10px] tracking-widest uppercase opacity-70">Richtig</div>
            <div className="font-display font-black text-3xl" style={{ color: C.goldSoft }}>{stats.good}</div>
          </div>
          <div>
            <div className="font-mono text-[10px] tracking-widest uppercase opacity-70">Genauigkeit</div>
            <div className="font-display font-black text-3xl">{acc}%</div>
          </div>
        </div>
      </div>

      {/* Level distribution */}
      {totalRated > 0 && (
        <div className="rounded-2xl p-5 mb-5" style={{ backgroundColor: C.bgSoft, border: `1.5px solid ${C.border}` }}>
          <div className="flex items-center justify-between mb-3">
            <div className="font-display font-bold text-base" style={{ color: C.ink }}>Your level in this scene</div>
            <div className="font-mono text-[10px] tracking-widest uppercase" style={{ color: C.inkSoft }}>CEFR</div>
          </div>
          <div className="flex rounded-lg overflow-hidden h-8 mb-3" style={{ border: `1px solid ${C.border}` }}>
            {levelEntries.map(([lvl, count]) => {
              const pct = (count / totalRated) * 100;
              return (
                <div key={lvl}
                  className="flex items-center justify-center font-mono text-[10px] font-bold tracking-wider"
                  style={{
                    width: `${pct}%`,
                    backgroundColor: LEVEL_COLORS[lvl] || C.inkSoft,
                    color: C.bg,
                    minWidth: pct > 8 ? 'auto' : 0,
                  }}
                  title={`${lvl}: ${count} answers`}>
                  {pct > 12 ? lvl : ''}
                </div>
              );
            })}
          </div>
          <div className="flex flex-wrap gap-x-3 gap-y-1">
            {levelEntries.map(([lvl, count]) => (
              <div key={lvl} className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: LEVEL_COLORS[lvl] || C.inkSoft }} />
                <span className="font-mono text-[10px] tracking-wider" style={{ color: C.inkSoft }}>
                  {lvl} × {count}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-3">
        <BigButton onClick={onPickAnother} icon={<ArrowRight size={20} />}>Andere Szene</BigButton>
        <BigButton onClick={onRetry} variant="secondary" icon={<RotateCcw size={18} />}>Nochmal</BigButton>
        <BigButton onClick={onHome} variant="secondary" icon={<Home size={18} />}>Zurück</BigButton>
      </div>
    </div>
  );
}

export default function DeutschQuest() {
  const [view, setView] = useState('home');
  const [progress, setProgress] = useState(DEFAULT_PROGRESS);
  const [loaded, setLoaded] = useState(false);
  const [lessons, setLessons] = useState(LESSONS);
  const [activeLessonId, setActiveLessonId] = useState(null);
  const [resultsData, setResultsData] = useState(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [saveStatus, setSaveStatus] = useState('idle');
  const [helpOpen, setHelpOpen] = useState(false);
  const [helpContext, setHelpContext] = useState(null);
  const [reviewMode, setReviewMode] = useState(false);
  const [reviewExercises, setReviewExercises] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [genStage, setGenStage] = useState('');
  const [genError, setGenError] = useState(null);
  const [sprachbadScene, setSprachbadScene] = useState(null);
  const [sprachbadStats, setSprachbadStats] = useState(null);

  // Load generated lessons from storage alongside progress
  useEffect(() => {
    (async () => {
      const p = await loadProgress();
      setProgress(p);
      try {
        const r = await window.storage.get('deutsch-quest-generated-lessons');
        if (r?.value) {
          const gen = JSON.parse(r.value);
          if (Array.isArray(gen) && gen.length > 0) setLessons([...LESSONS, ...gen]);
        }
      } catch (e) {}
      setLoaded(true);
    })();
    if (typeof window !== 'undefined' && window.speechSynthesis) window.speechSynthesis.getVoices();
  }, []);

  async function commitProgress(np) {
    setSaveStatus('saving');
    const ok = await saveProgress(np);
    setSaveStatus(ok ? 'saved' : 'error');
    setTimeout(() => setSaveStatus('idle'), 1800);
  }

  useEffect(() => { if (loaded) commitProgress(progress); }, [progress, loaded]);

  const activeLesson = lessons.find(l => l.id === activeLessonId);

  function startLesson(id) { setActiveLessonId(id); setReviewMode(false); setReviewExercises(null); setView('grammar'); }

  function handleGrammarDone() {
    setProgress(p => p.badges.includes('grammar-kenner') ? p : { ...p, badges: [...p.badges, 'grammar-kenner'] });
    setView('exercise');
  }

  function handleExerciseComplete(stats, missedIdx) {
    if (reviewMode) {
      // Review session: award review-pro, small XP, go back to results with reviewDone flag
      const xp = stats.correct * 5;
      const newBadgeIds = new Set(progress.badges);
      const awarded = [];
      if (!newBadgeIds.has('review-pro')) { newBadgeIds.add('review-pro'); awarded.push(BADGES.find(b => b.id === 'review-pro')); }
      const np = {
        ...progress, xp: progress.xp + xp, badges: Array.from(newBadgeIds),
        totalCorrect: progress.totalCorrect + stats.correct, totalAttempts: progress.totalAttempts + stats.attempts,
        reviewsCompleted: (progress.reviewsCompleted || 0) + 1,
      };
      setProgress(np);
      commitProgress(np);
      setResultsData(prev => ({ ...prev, reviewDone: true, xpEarned: (prev?.xpEarned || 0) + xp, newBadges: awarded, missed: [] }));
      setReviewMode(false);
      setReviewExercises(null);
      setView('results');
      return;
    }

    // Normal lesson completion
    let xp = stats.firstTryCorrect * 10 + (stats.correct - stats.firstTryCorrect) * 5;
    if (stats.firstTryCorrect === activeLesson.exercises.length) xp += 20;
    const firstTime = !progress.lessonsCompleted.includes(activeLesson.id);
    if (firstTime) xp += 30;

    const oldL = getLevel(progress.xp).current.level;
    const newXp = progress.xp + xp;
    const newL = getLevel(newXp).current;
    const leveledUp = newL.level > oldL ? newL : null;

    const newBadgeIds = new Set(progress.badges);
    const awarded = [];
    const tryAward = id => {
      if (!newBadgeIds.has(id)) { newBadgeIds.add(id); const b = BADGES.find(x => x.id === id); if (b) awarded.push(b); }
    };
    if (stats.correct > 0) tryAward('first-word');
    if (stats.bestStreak >= 3) tryAward('three-in-row');
    if (stats.firstTryCorrect === activeLesson.exercises.length) tryAward('perfect');
    if (firstTime) tryAward(`lesson-${activeLesson.id}`);
    if (leveledUp && leveledUp.level >= 2) tryAward('level-up');

    const newLC = firstTime ? [...progress.lessonsCompleted, activeLesson.id] : progress.lessonsCompleted;
    const np = {
      ...progress, xp: newXp, streakBest: Math.max(progress.streakBest, stats.bestStreak),
      badges: Array.from(newBadgeIds), lessonsCompleted: newLC,
      totalCorrect: progress.totalCorrect + stats.correct, totalAttempts: progress.totalAttempts + stats.attempts,
    };
    setProgress(np);
    commitProgress(np);

    setResultsData({ stats, newBadges: awarded, xpEarned: xp, leveledUp, missed: missedIdx, reviewDone: false });
    setView('results');
  }

  function startReview() {
    if (!resultsData || !activeLesson) return;
    const missedIdxs = resultsData.missed || [];
    const exs = missedIdxs.map(idx => activeLesson.exercises[idx]).filter(Boolean);
    setReviewExercises(exs);
    setReviewMode(true);
    setView('exercise');
  }

  function handleReset() {
    if (!confirmReset) { setConfirmReset(true); setTimeout(() => setConfirmReset(false), 4000); return; }
    clearProgress();
    (async () => { try { await window.storage.delete('deutsch-quest-generated-lessons'); } catch (e) {} })();
    setProgress(DEFAULT_PROGRESS);
    setLessons(LESSONS);
    setConfirmReset(false);
    setView('home');
  }

  function awardCuriousBadge() {
    setProgress(p => {
      if (p.badges.includes('curious')) return p;
      const np = { ...p, badges: [...p.badges, 'curious'] };
      commitProgress(np);
      return np;
    });
  }

  function startSprachbadScene(scene) {
    setSprachbadScene(scene);
    setSprachbadStats(null);
    setView('sprachbad-scene');
  }

  function handleSprachbadComplete(stats) {
    setSprachbadStats(stats);
    // XP: 8 per good answer + 15 bonus if everything was good (skip bonus for very short scenes)
    const xp = stats.good * 8 + (stats.good >= 4 && stats.good === stats.exchanges ? 15 : 0);
    const isCustom = sprachbadScene.isCustom || sprachbadScene.id?.startsWith('custom-');
    const already = (progress.sprachbadCompleted || []).includes(sprachbadScene.id);
    const newBadges = new Set(progress.badges);
    if (!newBadges.has('sprachbad')) newBadges.add('sprachbad');
    const np = {
      ...progress,
      xp: progress.xp + xp,
      badges: Array.from(newBadges),
      // Only persist completion for the built-in scenes, not one-off custom ones
      sprachbadCompleted: (isCustom || already)
        ? progress.sprachbadCompleted
        : [...(progress.sprachbadCompleted || []), sprachbadScene.id],
    };
    setProgress(np);
    commitProgress(np);
    setView('sprachbad-results');
  }

  function retrySprachbadScene() {
    setSprachbadStats(null);
    setView('sprachbad-scene');
  }

  function openHelp(ctx) { setHelpContext(ctx); setHelpOpen(true); }

  function getNextLessonAfterCurrent() {
    if (!activeLesson) return null;
    const idx = lessons.findIndex(l => l.id === activeLesson.id);
    if (idx < 0 || idx >= lessons.length - 1) return null;
    return lessons[idx + 1];
  }

  async function requestNextLesson() {
    setGenerating(true);
    setGenError(null);
    setGenStage('Getting ready...');
    try {
      const newLesson = await generateLessonFromAPI(lessons, setGenStage);
      setGenStage('Almost there...');
      const genKey = 'deutsch-quest-generated-lessons';
      let existing = [];
      try { const r = await window.storage.get(genKey); if (r?.value) existing = JSON.parse(r.value); } catch (e) {}
      const updated = [...existing, newLesson];
      await window.storage.set(genKey, JSON.stringify(updated));
      setLessons([...LESSONS, ...updated]);
      setGenerating(false);
    } catch (e) {
      setGenerating(false);
      setGenError(e.message || 'Something went wrong. Try again?');
    }
  }

  return (
    <div className="paper min-h-screen font-body grain relative" style={{ color: C.ink }}>
      <Styles />

      {(view === 'home' || view === 'badges') && (
        <Header progress={progress} view={view} onHome={() => setView('home')} saveStatus={saveStatus} />
      )}

      {view === 'home' && (
        <>
          <HomeView progress={progress} onStartLesson={startLesson}
            onShowBadges={() => setView('badges')} onReset={handleReset}
            onRequestNextLesson={requestNextLesson} isGenerating={generating}
            onOpenSprachbad={() => setView('sprachbad-home')} />
          {confirmReset && (
            <div className="fixed bottom-6 left-4 right-4 max-w-md mx-auto anim-rise z-30">
              <div className="rounded-xl p-4 flex items-center justify-between gap-3" style={{ backgroundColor: C.ink, color: C.bg }}>
                <div className="font-body text-sm">Tap again to <strong>delete all progress</strong>.</div>
                <button onClick={() => setConfirmReset(false)}
                  className="font-mono text-[11px] uppercase tracking-wider px-2 py-1 rounded"
                  style={{ backgroundColor: C.bg, color: C.ink }}>Cancel</button>
              </div>
            </div>
          )}
          {genError && (
            <div className="fixed bottom-6 left-4 right-4 max-w-md mx-auto anim-rise z-30">
              <div className="rounded-xl p-4" style={{ backgroundColor: '#FCEAE7', border: `2px solid ${C.red}` }}>
                <div className="font-display font-bold text-sm mb-1" style={{ color: C.red }}>Couldn't generate the lesson</div>
                <div className="font-body text-xs mb-2" style={{ color: C.ink }}>{genError}</div>
                <button onClick={() => setGenError(null)}
                  className="font-mono text-[11px] uppercase tracking-wider px-3 py-1 rounded"
                  style={{ backgroundColor: C.ink, color: C.bg }}>Dismiss</button>
              </div>
            </div>
          )}
        </>
      )}

      {view === 'grammar' && activeLesson && (
        <GrammarView lesson={activeLesson} onDone={handleGrammarDone}
          onBack={() => setView('home')} onAskTutor={openHelp} />
      )}

      {view === 'exercise' && activeLesson && (
        <ExerciseView lesson={activeLesson}
          exercises={reviewMode ? reviewExercises : null}
          reviewMode={reviewMode}
          onComplete={handleExerciseComplete}
          onBack={() => { setReviewMode(false); setReviewExercises(null); setView('home'); }}
          onAskTutor={openHelp} />
      )}

      {view === 'results' && activeLesson && resultsData && (
        <ResultsView lesson={activeLesson}
          stats={resultsData.stats} newBadges={resultsData.newBadges}
          xpEarned={resultsData.xpEarned} leveledUp={resultsData.leveledUp}
          missed={resultsData.missed} reviewDone={resultsData.reviewDone}
          nextLesson={getNextLessonAfterCurrent()}
          onHome={() => { setView('home'); setActiveLessonId(null); setResultsData(null); }}
          onReplay={() => { setResultsData(null); setView('grammar'); }}
          onNextLesson={() => {
            const nx = getNextLessonAfterCurrent();
            if (nx) { setActiveLessonId(nx.id); setResultsData(null); setView('grammar'); }
          }}
          onStartReview={startReview} />
      )}

      {view === 'badges' && <BadgesView progress={progress} onBack={() => setView('home')} />}

      {view === 'sprachbad-home' && (
        <SprachbadHome progress={progress}
          onPickScene={startSprachbadScene}
          onBack={() => setView('home')} />
      )}

      {view === 'sprachbad-scene' && sprachbadScene && (
        <SprachbadView scene={sprachbadScene}
          onComplete={handleSprachbadComplete}
          onBack={() => setView('sprachbad-home')} />
      )}

      {view === 'sprachbad-results' && sprachbadScene && sprachbadStats && (
        <SprachbadResultsView scene={sprachbadScene} stats={sprachbadStats}
          onHome={() => { setView('home'); setSprachbadScene(null); setSprachbadStats(null); }}
          onRetry={retrySprachbadScene}
          onPickAnother={() => { setSprachbadStats(null); setView('sprachbad-home'); }} />
      )}

      <AskTutorDrawer open={helpOpen} onClose={() => setHelpOpen(false)}
        context={helpContext} onFirstUse={awardCuriousBadge} />

      {generating && <GeneratingLessonOverlay stage={genStage} />}
    </div>
  );
}
