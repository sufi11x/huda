// Learn Wudu and Learn Prayer. Each step follows the Prophet's ﷺ practice as narrated in the
// Sahih collections and the Sunan, keeping to what Muslims agree on. Translations are our own.

const FATIHA =
  'بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ ۝ ٱلۡحَمۡدُ لِلَّهِ رَبِّ ٱلۡعَٰلَمِينَ ۝ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ ۝ مَٰلِكِ يَوۡمِ ٱلدِّينِ ۝ إِيَّاكَ نَعۡبُدُ وَإِيَّاكَ نَسۡتَعِينُ ۝ ٱهۡدِنَا ٱلصِّرَٰطَ ٱلۡمُسۡتَقِيمَ ۝ صِرَٰطَ ٱلَّذِينَ أَنۡعَمۡتَ عَلَيۡهِمۡ غَيۡرِ ٱلۡمَغۡضُوبِ عَلَيۡهِمۡ وَلَا ٱلضَّآلِّينَ';
const IKHLAS = 'قُلۡ هُوَ ٱللَّهُ أَحَدٌ ۝ ٱللَّهُ ٱلصَّمَدُ ۝ لَمۡ يَلِدۡ وَلَمۡ يُولَدۡ ۝ وَلَمۡ يَكُن لَّهُۥ كُفُوًا أَحَدُۢ';

export const WUDU = {
  key: 'wudu',
  title: 'Learn Wudu',
  arabic: 'الوضوء',
  intro:
    'Wudu is the washing that prepares you for prayer. Prayer is not accepted without it. It takes about two minutes. Each part is washed three times following the Sunnah; washing once is also valid.',
  hadith: { text: 'Allah does not accept a prayer without purification.', source: 'Sahih Muslim 224' },
  steps: [
    {
      title: 'Make the intention',
      icon: 'heart',
      body: 'Intend in your heart that you are making wudu for the sake of Allah. The intention is in the heart; nothing needs to be said aloud.',
      source: '“Actions are only by intentions.” Sahih al-Bukhari 1',
    },
    {
      title: 'Say Bismillah',
      icon: 'message-circle',
      body: 'Begin in the name of Allah.',
      arabic: 'بِسْمِ اللَّهِ',
      translit: 'Bismillah',
      meaning: 'In the name of Allah',
      source: 'Sunan Abi Dawud 101',
    },
    {
      title: 'Wash your hands',
      times: 3,
      icon: 'droplet',
      body: 'Wash both hands up to the wrists, three times. Let the water reach between the fingers.',
      source: 'Wudu of Uthman ibn Affan, Sahih al-Bukhari 159',
    },
    {
      title: 'Rinse your mouth',
      times: 3,
      icon: 'droplet',
      body: 'Take water into your mouth with your right hand, swirl it around and spit it out. Three times.',
      source: 'Sahih al-Bukhari 159',
    },
    {
      title: 'Rinse your nose',
      times: 3,
      icon: 'droplet',
      body: 'Sniff water gently into your nose with your right hand, then blow it out using your left hand. Three times. The Prophet ﷺ often rinsed his mouth and nose from the same handful.',
      source: 'Sahih al-Bukhari 159, 185',
    },
    {
      title: 'Wash your face',
      times: 3,
      icon: 'smile',
      body: 'Wash the whole face, from the hairline to the chin and from one ear to the other. Three times. Men with a beard run their wet fingers through it.',
      source: 'Sahih al-Bukhari 159',
    },
    {
      title: 'Wash your arms',
      times: 3,
      icon: 'droplet',
      body: 'Wash the right arm from the fingertips up to and including the elbow, three times. Then the left arm the same way.',
      source: 'Sahih al-Bukhari 159',
    },
    {
      title: 'Wipe your head',
      times: 1,
      icon: 'rotate-ccw',
      body: 'With wet hands, wipe over your head once: start at the front, pass your hands to the back of the head, then bring them back to the front.',
      source: 'Wudu of Abdullah ibn Zayd, Sahih al-Bukhari 185',
    },
    {
      title: 'Wipe your ears',
      times: 1,
      icon: 'headphones',
      body: 'With the same wet hands, wipe inside the ears with your index fingers and behind them with your thumbs. Once.',
      source: 'Narrated by Ibn Abbas, Sunan Abi Dawud and Sunan an-Nasa’i',
    },
    {
      title: 'Wash your feet',
      times: 3,
      icon: 'droplet',
      body: 'Wash the right foot up to and including the ankle, three times, letting water pass between the toes. Then the left foot. Make sure the heels are fully washed.',
      source: '“Woe to the heels from the Fire.” Sahih al-Bukhari 60, 159',
    },
    {
      title: 'Say the testimony',
      icon: 'star',
      body: 'After finishing, say the testimony of faith. The Prophet ﷺ said that whoever does this, the eight gates of Paradise are opened for him to enter by whichever he wishes.',
      arabic:
        'أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ',
      translit: 'Ash-hadu an lā ilāha illallāhu waḥdahū lā sharīka lah, wa ash-hadu anna Muḥammadan ‘abduhū wa rasūluh',
      meaning: 'I bear witness that there is no god but Allah alone, with no partner, and I bear witness that Muhammad is His servant and Messenger.',
      source: 'Sahih Muslim 234',
      extra: {
        arabic: 'اللَّهُمَّ اجْعَلْنِي مِنَ التَّوَّابِينَ، وَاجْعَلْنِي مِنَ الْمُتَطَهِّرِينَ',
        translit: 'Allāhumma-j‘alnī minat-tawwābīna waj‘alnī minal-mutaṭahhirīn',
        meaning: 'O Allah, make me among those who repent often and make me among those who purify themselves.',
        source: 'Jami‘ at-Tirmidhi 55',
      },
    },
  ],
  extras: [
    {
      title: 'What breaks wudu',
      icon: 'x-circle',
      items: [
        'Using the toilet: urine or stool',
        'Passing wind',
        'Deep sleep, where you lose awareness',
        'Losing consciousness, for example fainting',
      ],
      note: 'Scholars differ on a few other matters. If unsure, ask a scholar you trust.',
    },
    {
      title: 'Good to know',
      icon: 'info',
      items: [
        'Use water sparingly. The Prophet ﷺ made wudu with about one mudd of water, roughly two cupped handfuls (Sahih al-Bukhari 201).',
        'Keep the order and do not leave long gaps between the steps.',
        'Remove anything that stops water reaching the skin, like nail polish.',
        'If there is no water, or using it would harm you, tayammum (dry purification with clean earth) takes its place (Quran 5:6).',
      ],
    },
  ],
};

export const PRAYER = {
  key: 'prayer',
  title: 'Learn Prayer',
  arabic: 'الصلاة',
  intro:
    'This guide walks you through a two-rakah prayer, like Fajr, from beginning to end. After it you will see how three- and four-rakah prayers differ.',
  hadith: { text: 'Pray as you have seen me praying.', source: 'Sahih al-Bukhari 631' },
  before: {
    title: 'Before you pray',
    icon: 'check-circle',
    items: [
      'You have wudu',
      'Your body, clothes and place of prayer are clean',
      'Your body is covered properly',
      'You face the Qibla',
      'The time of the prayer has begun',
    ],
  },
  rakahs: [
    ['Fajr', 2, 'aloud'],
    ['Dhuhr', 4, 'quietly'],
    ['Asr', 4, 'quietly'],
    ['Maghrib', 3, 'aloud in first 2'],
    ['Isha', 4, 'aloud in first 2'],
  ],
  steps: [
    {
      title: 'Intention',
      posture: 'Standing',
      icon: 'heart',
      body: 'Stand facing the Qibla and intend in your heart which prayer you are about to pray, for example the two rakahs of Fajr. Nothing needs to be said aloud.',
      source: 'Sahih al-Bukhari 1',
    },
    {
      title: 'Opening takbir',
      posture: 'Standing',
      icon: 'arrow-up',
      body: 'Raise both hands to the level of your shoulders or ears and say “Allahu Akbar”. You are now in prayer: keep your eyes towards the place of prostration and do not talk or look around.',
      arabic: 'اللَّهُ أَكْبَرُ',
      translit: 'Allāhu Akbar',
      meaning: 'Allah is the Greatest',
      source: 'Sahih al-Bukhari 735, 757',
    },
    {
      title: 'Opening supplication',
      posture: 'Standing',
      icon: 'book-open',
      body: 'Place your right hand over your left on your body, and quietly say the opening supplication.',
      arabic: 'سُبْحَانَكَ اللَّهُمَّ وَبِحَمْدِكَ، وَتَبَارَكَ اسْمُكَ، وَتَعَالَىٰ جَدُّكَ، وَلَا إِلَٰهَ غَيْرُكَ',
      translit: 'Subḥānaka-llāhumma wa biḥamdika, wa tabāraka-smuka, wa ta‘ālā jadduka, wa lā ilāha ghayruk',
      meaning: 'Glory be to You, O Allah, and praise. Blessed is Your Name, exalted is Your majesty, and there is no god besides You.',
      source: 'Sunan Abi Dawud 775',
    },
    {
      title: 'Seek refuge and recite Al-Fatiha',
      posture: 'Standing',
      icon: 'book-open',
      body: 'Say “A‘ūdhu billāhi minash-shayṭānir-rajīm” (I seek refuge in Allah from the accursed Satan), then recite Surah Al-Fatiha. It is recited in every rakah: there is no prayer without it.',
      arabic: FATIHA,
      translit:
        'Bismillāhir-raḥmānir-raḥīm. Al-ḥamdu lillāhi rabbil-‘ālamīn. Ar-raḥmānir-raḥīm. Māliki yawmid-dīn. Iyyāka na‘budu wa iyyāka nasta‘īn. Ihdinaṣ-ṣirāṭal-mustaqīm. Ṣirāṭal-ladhīna an‘amta ‘alayhim, ghayril-maghḍūbi ‘alayhim wa laḍ-ḍāllīn.',
      meaning:
        'In the name of Allah, the Most Gracious, the Most Merciful. All praise is for Allah, Lord of the worlds, the Most Gracious, the Most Merciful, Master of the Day of Judgement. You alone we worship and You alone we ask for help. Guide us to the straight path: the path of those You have blessed, not of those who earned anger, nor of those who went astray.',
      source: '“There is no prayer for one who does not recite the Opening of the Book.” Sahih al-Bukhari 756',
      after: 'Then say “Āmīn”.',
    },
    {
      title: 'Recite another surah',
      posture: 'Standing',
      icon: 'book-open',
      body: 'In the first two rakahs, recite any other part of the Quran after Al-Fatiha. A short surah like Al-Ikhlas is enough.',
      arabic: IKHLAS,
      translit: 'Qul huwallāhu aḥad. Allāhuṣ-ṣamad. Lam yalid wa lam yūlad. Wa lam yakul-lahū kufuwan aḥad.',
      meaning: 'Say: He is Allah, the One. Allah, the Eternal Refuge. He neither begets nor is born, and there is none comparable to Him.',
      source: 'Quran 112; Sahih al-Bukhari 776',
    },
    {
      title: 'Bow (ruku)',
      posture: 'Bowing',
      icon: 'corner-right-down',
      times: 3,
      body: 'Say “Allahu Akbar” and bow, placing your hands on your knees with your back straight and level. Stay still and say, three times:',
      arabic: 'سُبْحَانَ رَبِّيَ الْعَظِيمِ',
      translit: 'Subḥāna rabbiyal-‘aẓīm',
      meaning: 'Glory be to my Lord, the Most Great',
      source: 'Sahih Muslim 772; Sahih al-Bukhari 828',
    },
    {
      title: 'Rise from bowing',
      posture: 'Standing',
      icon: 'arrow-up',
      body: 'Rise until you stand straight, saying the first phrase as you rise. Once upright and still, say the second.',
      arabic: 'سَمِعَ اللَّهُ لِمَنْ حَمِدَهُ ۝ رَبَّنَا وَلَكَ الْحَمْدُ',
      translit: 'Sami‘allāhu liman ḥamidah. Rabbanā wa lakal-ḥamd.',
      meaning: 'Allah hears the one who praises Him. Our Lord, and to You belongs all praise.',
      source: 'Sahih al-Bukhari 789',
    },
    {
      title: 'Prostrate (sujud)',
      posture: 'Prostrating',
      icon: 'corner-left-down',
      times: 3,
      body: 'Say “Allahu Akbar” and go down into prostration on seven parts: forehead with nose, both palms, both knees and the toes of both feet. Keep your arms off the ground. Stay still and say, three times:',
      arabic: 'سُبْحَانَ رَبِّيَ الْأَعْلَىٰ',
      translit: 'Subḥāna rabbiyal-a‘lā',
      meaning: 'Glory be to my Lord, the Most High',
      source: 'Sahih al-Bukhari 812; Sahih Muslim 772',
    },
    {
      title: 'Sit between the prostrations',
      posture: 'Sitting',
      icon: 'pause',
      body: 'Say “Allahu Akbar” and sit up, resting calmly until every bone settles. Say:',
      arabic: 'رَبِّ اغْفِرْ لِي، رَبِّ اغْفِرْ لِي',
      translit: 'Rabbigh-fir lī, rabbigh-fir lī',
      meaning: 'My Lord, forgive me. My Lord, forgive me.',
      source: 'Sunan Abi Dawud 874; Sahih al-Bukhari 757',
    },
    {
      title: 'Second prostration',
      posture: 'Prostrating',
      icon: 'corner-left-down',
      times: 3,
      body: 'Say “Allahu Akbar” and prostrate again exactly as before, saying “Subḥāna rabbiyal-a‘lā” three times.',
      arabic: 'سُبْحَانَ رَبِّيَ الْأَعْلَىٰ',
      translit: 'Subḥāna rabbiyal-a‘lā',
      meaning: 'Glory be to my Lord, the Most High',
      source: 'Sahih al-Bukhari 757',
      note: 'This completes the first rakah.',
    },
    {
      title: 'Stand for the second rakah',
      posture: 'Standing',
      icon: 'refresh-cw',
      body: 'Say “Allahu Akbar” and stand up. Pray the second rakah the same way: Al-Fatiha, another surah, bowing, rising, and two prostrations. The opening supplication is only in the first rakah.',
      source: 'Sahih al-Bukhari 757',
    },
    {
      title: 'Sit for the tashahhud',
      posture: 'Sitting',
      icon: 'pause',
      body: 'After the second prostration of the second rakah, stay sitting and recite the tashahhud. Point your right index finger while saying it.',
      arabic:
        'التَّحِيَّاتُ لِلَّهِ وَالصَّلَوَاتُ وَالطَّيِّبَاتُ، السَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ، السَّلَامُ عَلَيْنَا وَعَلَىٰ عِبَادِ اللَّهِ الصَّالِحِينَ، أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ، وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ',
      translit:
        'At-taḥiyyātu lillāhi waṣ-ṣalawātu waṭ-ṭayyibāt. As-salāmu ‘alayka ayyuhan-nabiyyu wa raḥmatullāhi wa barakātuh. As-salāmu ‘alaynā wa ‘alā ‘ibādillāhiṣ-ṣāliḥīn. Ash-hadu an lā ilāha illallāh, wa ash-hadu anna Muḥammadan ‘abduhū wa rasūluh.',
      meaning:
        'All greetings, prayers and good things are for Allah. Peace be upon you, O Prophet, and the mercy of Allah and His blessings. Peace be upon us and upon the righteous servants of Allah. I bear witness that there is no god but Allah, and I bear witness that Muhammad is His servant and Messenger.',
      source: 'Taught by the Prophet ﷺ to Ibn Mas‘ud: Sahih al-Bukhari 831; Sahih Muslim 402',
    },
    {
      title: 'Send blessings on the Prophet ﷺ',
      posture: 'Sitting',
      icon: 'sun',
      body: 'In the final sitting, continue with the blessings on the Prophet ﷺ.',
      arabic:
        'اللَّهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ وَعَلَىٰ آلِ مُحَمَّدٍ، كَمَا صَلَّيْتَ عَلَىٰ إِبْرَاهِيمَ وَعَلَىٰ آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ، اللَّهُمَّ بَارِكْ عَلَىٰ مُحَمَّدٍ وَعَلَىٰ آلِ مُحَمَّدٍ، كَمَا بَارَكْتَ عَلَىٰ إِبْرَاهِيمَ وَعَلَىٰ آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ',
      translit:
        'Allāhumma ṣalli ‘alā Muḥammadin wa ‘alā āli Muḥammad, kamā ṣallayta ‘alā Ibrāhīma wa ‘alā āli Ibrāhīm, innaka ḥamīdun majīd. Allāhumma bārik ‘alā Muḥammadin wa ‘alā āli Muḥammad, kamā bārakta ‘alā Ibrāhīma wa ‘alā āli Ibrāhīm, innaka ḥamīdun majīd.',
      meaning:
        'O Allah, send prayers upon Muhammad and the family of Muhammad, as You sent prayers upon Ibrahim and the family of Ibrahim; You are Praiseworthy, Glorious. O Allah, bless Muhammad and the family of Muhammad, as You blessed Ibrahim and the family of Ibrahim; You are Praiseworthy, Glorious.',
      source: 'Sahih al-Bukhari 3370',
    },
    {
      title: 'Supplicate before ending',
      posture: 'Sitting',
      icon: 'shield',
      body: 'Before ending the prayer, seek refuge in Allah from four things, as the Prophet ﷺ instructed.',
      arabic:
        'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ عَذَابِ جَهَنَّمَ، وَمِنْ عَذَابِ الْقَبْرِ، وَمِنْ فِتْنَةِ الْمَحْيَا وَالْمَمَاتِ، وَمِنْ شَرِّ فِتْنَةِ الْمَسِيحِ الدَّجَّالِ',
      translit:
        'Allāhumma innī a‘ūdhu bika min ‘adhābi jahannam, wa min ‘adhābil-qabr, wa min fitnatil-maḥyā wal-mamāt, wa min sharri fitnatil-masīḥid-dajjāl.',
      meaning:
        'O Allah, I seek refuge in You from the punishment of Hell, from the punishment of the grave, from the trials of life and death, and from the evil of the trial of the False Messiah.',
      source: 'Sahih Muslim 588',
    },
    {
      title: 'End with salam',
      posture: 'Sitting',
      icon: 'log-out',
      body: 'Turn your face to the right and say the salam, then turn to the left and say it again. Your prayer is complete.',
      arabic: 'السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ',
      translit: 'As-salāmu ‘alaykum wa raḥmatullāh',
      meaning: 'Peace be upon you and the mercy of Allah',
      source: 'Sahih Muslim 582; Sunan Abi Dawud 996',
    },
  ],
  extras: [
    {
      title: 'Prayers with three or four rakahs',
      icon: 'layers',
      items: [
        'After the tashahhud of the second rakah, do not end the prayer. Say “Allahu Akbar”, raise your hands and stand up.',
        'Maghrib has one more rakah, and Dhuhr, Asr and Isha have two more.',
        'In these extra rakahs recite only Al-Fatiha, quietly, with no other surah.',
        'In the last rakah, sit for the final tashahhud, send blessings on the Prophet ﷺ, supplicate, then end with salam.',
      ],
      note: 'Sahih al-Bukhari 776, 828',
    },
    {
      title: 'Remembrance after prayer',
      icon: 'repeat',
      items: [
        'Astaghfirullāh (I seek Allah’s forgiveness), three times (Sahih Muslim 591).',
        'Allāhumma antas-salām wa minkas-salām, tabārakta yā dhal-jalāli wal-ikrām: “O Allah, You are Peace and from You is peace. Blessed are You, O Owner of majesty and honour” (Sahih Muslim 591).',
        'SubḥānAllāh 33 times, Al-ḥamdu lillāh 33 times, Allāhu Akbar 33 times, then: Lā ilāha illallāhu waḥdahū lā sharīka lah, lahul-mulku wa lahul-ḥamdu wa huwa ‘alā kulli shay’in qadīr (Sahih Muslim 597).',
      ],
      tasbih: true,
    },
    {
      title: 'If you make a mistake',
      icon: 'alert-circle',
      items: [
        'If you forget a part of the prayer or are unsure how many rakahs you prayed, build on what you are certain of and make two prostrations of forgetfulness before ending (Sahih Muslim 571).',
      ],
    },
  ],
};


export const EID = {
  key: 'eid',
  title: 'Eid prayer',
  arabic: 'صلاة العيد',
  intro: 'The Eid prayer is two rakahs prayed in the morning of Eid al-Fitr and Eid al-Adha, followed by a sermon. There is no adhan or iqamah for it.',
  hadith: { text: 'The Prophet ﷺ would go out on the day of Fitr and Adha to the prayer place, and the first thing he began with was the prayer.', source: 'Sahih al-Bukhari 956' },
  steps: [
    {
      title: 'Prepare for Eid',
      icon: 'sun',
      body: 'Take a bath (ghusl), wear your best clothes and use perfume (men). On Eid al-Fitr, eat an odd number of dates before leaving. On Eid al-Adha, wait and eat after the prayer, from your sacrifice if you have one.',
      source: 'Sahih al-Bukhari 953; Jami‘ at-Tirmidhi 542',
    },
    {
      title: 'Give Zakat al-Fitr (Eid al-Fitr)',
      icon: 'gift',
      body: 'Before the Eid al-Fitr prayer, give Zakat al-Fitr for yourself and everyone you support: one sa‘ (about 2.5 kg) of the local staple food, given to the poor.',
      source: 'Sahih al-Bukhari 1503',
    },
    {
      title: 'Say the takbir on the way',
      icon: 'volume-2',
      body: 'Go to the prayer place saying the takbir aloud (men), and come back by a different route.',
      arabic: 'اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ، لَا إِلَهَ إِلَّا اللَّهُ، وَاللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ، وَلِلَّهِ الْحَمْدُ',
      translit: 'Allāhu akbar, Allāhu akbar, lā ilāha illallāh, wallāhu akbar, Allāhu akbar, wa lillāhil-ḥamd',
      meaning: 'Allah is the Greatest, Allah is the Greatest. There is no god but Allah. Allah is the Greatest, Allah is the Greatest, and to Allah belongs all praise.',
      source: 'Narrated from Ibn Mas‘ud (Musannaf Ibn Abi Shaybah); different route: Sahih al-Bukhari 986',
    },
    {
      title: 'First rakah: the extra takbirs',
      posture: 'Standing',
      icon: 'arrow-up',
      body: 'Make the intention for the Eid prayer and say the opening “Allahu Akbar”. Then say extra takbirs, raising your hands each time, before the recitation. It is narrated that the Prophet ﷺ said seven takbirs in the first rakah; in some communities three are said. Follow your imam.',
      source: 'Sunan Abi Dawud 1151; Sunan Ibn Majah 1278',
    },
    {
      title: 'Recitation',
      posture: 'Standing',
      icon: 'book-open',
      body: 'The imam recites Al-Fatiha and a surah aloud. The Prophet ﷺ often recited Surah Al-A‘la in the first rakah and Al-Ghashiyah in the second.',
      source: 'Sahih Muslim 878',
    },
    {
      title: 'Bow and prostrate',
      posture: 'Bowing',
      icon: 'corner-right-down',
      body: 'Complete the first rakah as in any prayer: bowing, rising, and two prostrations.',
      source: 'Sahih al-Bukhari 757',
    },
    {
      title: 'Second rakah: the extra takbirs',
      posture: 'Standing',
      icon: 'refresh-cw',
      body: 'Stand up with “Allahu Akbar”, then say the extra takbirs again before the recitation: five is narrated; in some communities three are said, before or after the recitation. Follow your imam. Then complete the prayer with tashahhud and salam.',
      source: 'Sunan Abi Dawud 1151',
    },
    {
      title: 'Listen to the sermon',
      icon: 'mic',
      body: 'After the prayer the imam gives the Eid sermon. Stay and listen if you can.',
      source: 'Sahih al-Bukhari 957',
    },
    {
      title: 'Greet one another',
      icon: 'users',
      body: 'The Companions greeted each other on Eid by saying:',
      arabic: 'تَقَبَّلَ اللَّهُ مِنَّا وَمِنْكُمْ',
      translit: 'Taqabbalallāhu minnā wa minkum',
      meaning: 'May Allah accept from us and from you.',
      source: 'Reported by Jubayr ibn Nufayr; graded hasan by Ibn Hajar (Fath al-Bari)',
    },
  ],
  extras: [
    {
      title: 'Eid al-Adha',
      icon: 'star',
      items: [
        'Those who can afford it sacrifice an animal after the Eid prayer, not before (Sahih al-Bukhari 5545).',
        'If you intend to sacrifice, do not cut your hair or nails from the start of Dhul Hijjah until you sacrifice (Sahih Muslim 1977).',
        'Say the takbir often from the start of Dhul Hijjah, and after the prayers until the last day of Tashriq (13th).',
      ],
    },
    {
      title: 'If you miss the Eid prayer',
      icon: 'info',
      items: ['Women, children and everyone are encouraged to attend. If you miss it, many scholars say you may pray two rakahs on your own.'],
      note: 'Women attending: Sahih al-Bukhari 324',
    },
  ],
};

const TALBIYAH = {
  arabic: 'لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ، لَبَّيْكَ لَا شَرِيكَ لَكَ لَبَّيْكَ، إِنَّ الْحَمْدَ وَالنِّعْمَةَ لَكَ وَالْمُلْكَ، لَا شَرِيكَ لَكَ',
  translit: 'Labbayka-llāhumma labbayk, labbayka lā sharīka laka labbayk, innal-ḥamda wan-ni‘mata laka wal-mulk, lā sharīka lak',
  meaning: 'Here I am, O Allah, here I am. Here I am, You have no partner, here I am. All praise, blessings and sovereignty are Yours. You have no partner.',
};

export const UMRAH = {
  key: 'umrah',
  title: 'Umrah guide',
  arabic: 'العمرة',
  intro: 'Umrah has four parts: entering ihram, tawaf around the Kaaba, sa‘i between Safa and Marwah, and shaving or trimming the hair. It takes a few hours.',
  hadith: { text: 'An Umrah to the next Umrah is an expiation for what is between them.', source: 'Sahih al-Bukhari 1773; Sahih Muslim 1349' },
  steps: [
    {
      title: 'Prepare for ihram',
      icon: 'droplet',
      body: 'Before reaching the miqat (the boundary for ihram), take a bath, trim nails and hair if needed, and men may apply perfume to the body. Men wear two plain white sheets, a waist wrap and a shoulder wrap, and sandals that leave the ankles uncovered. Women wear their normal modest clothes, without a face veil or gloves.',
      source: 'Sahih al-Bukhari 1542, 1838',
    },
    {
      title: 'Enter ihram with the intention',
      icon: 'heart',
      body: 'At the miqat, make the intention for Umrah and say “Labbayk ‘umrah” (Here I am for Umrah). Then say the talbiyah often, men aloud, until you start tawaf.',
      ...TALBIYAH,
      source: 'Sahih al-Bukhari 1549',
    },
    {
      title: 'Avoid what ihram forbids',
      icon: 'slash',
      body: 'While in ihram, do not cut hair or nails, use perfume, hunt, or have marital relations. Men do not cover their heads or wear stitched, fitted clothes. Women do not wear a face veil (niqab) or gloves.',
      source: 'Sahih al-Bukhari 1838; Quran 2:197, 5:95',
    },
    {
      title: 'Enter the Haram',
      icon: 'log-in',
      body: 'Enter Masjid al-Haram with your right foot, saying the dua for entering the masjid.',
      arabic: 'اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ',
      translit: 'Allāhummaf-taḥ lī abwāba raḥmatik',
      meaning: 'O Allah, open for me the doors of Your mercy.',
      source: 'Sahih Muslim 713',
    },
    {
      title: 'Tawaf: seven circuits',
      icon: 'rotate-ccw',
      times: 7,
      body: 'Start at the Black Stone, facing it, and say “Bismillah, Allahu Akbar”. Touch or kiss it if you can easily; otherwise point to it. Walk around the Kaaba seven times, keeping it on your left. Men uncover the right shoulder during this tawaf and walk briskly in the first three circuits. Make any dua and dhikr you like. Between the Yemeni corner and the Black Stone, say:',
      arabic: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',
      translit: 'Rabbanā ātinā fid-dunyā ḥasanah, wa fil-ākhirati ḥasanah, wa qinā ‘adhāban-nār',
      meaning: 'Our Lord, give us good in this world and good in the Hereafter, and protect us from the punishment of the Fire.',
      source: 'Sahih Muslim 1218; Sunan Abi Dawud 1892',
    },
    {
      title: 'Pray two rakahs and drink Zamzam',
      icon: 'user',
      body: 'Cover the right shoulder again. Pray two rakahs behind Maqam Ibrahim if possible, or anywhere in the masjid, reciting Al-Kafirun in the first and Al-Ikhlas in the second. Then drink Zamzam water.',
      source: 'Sahih Muslim 1218',
    },
    {
      title: 'Sa‘i: begin at Safa',
      icon: 'arrow-right',
      body: 'Go to Safa and recite the ayah below. Face the Kaaba, raise your hands, and say three times: “Lā ilāha illallāhu waḥdahū lā sharīka lah, lahul-mulku wa lahul-ḥamdu wa huwa ‘alā kulli shay’in qadīr. Lā ilāha illallāhu waḥdah, anjaza wa‘dah, wa naṣara ‘abdah, wa hazamal-aḥzāba waḥdah”, making dua in between.',
      arabic: 'إِنَّ الصَّفَا وَالْمَرْوَةَ مِنْ شَعَائِرِ اللَّهِ',
      translit: 'Innaṣ-ṣafā wal-marwata min sha‘ā’irillāh',
      meaning: 'Indeed, Safa and Marwah are among the symbols of Allah.',
      source: 'Sahih Muslim 1218; Quran 2:158',
    },
    {
      title: 'Seven laps between Safa and Marwah',
      icon: 'repeat',
      times: 7,
      body: 'Walk from Safa to Marwah: that is one lap. Marwah back to Safa is the second. Men jog between the green lights. At Marwah, do as you did at Safa. Finish the seventh lap at Marwah. Make dua and dhikr throughout.',
      source: 'Sahih Muslim 1218',
    },
    {
      title: 'Shave or trim the hair',
      icon: 'scissors',
      body: 'Men shave the head (best) or trim the hair evenly all over. Women cut about a fingertip’s length from the end of their hair. Your Umrah is now complete and the restrictions of ihram are lifted.',
      source: 'Sahih al-Bukhari 1727; Sunan Abi Dawud 1985',
    },
  ],
  extras: [
    {
      title: 'Good to know',
      icon: 'info',
      items: [
        'Wudu is required for tawaf, but not for sa‘i.',
        'If you lose count of the circuits, build on the number you are sure of.',
        'Women who get their period cannot do tawaf until they become pure, but can do everything else.',
      ],
      note: 'Sahih al-Bukhari 305, 1650',
    },
  ],
};

export const HAJJ = {
  key: 'hajj',
  title: 'Hajj guide',
  arabic: 'الحج',
  intro: 'This guide follows Hajj al-Tamattu‘, the most common form for pilgrims from abroad: you first perform Umrah, leave ihram, then enter ihram again for Hajj on the 8th of Dhul Hijjah.',
  hadith: { text: 'Whoever performs Hajj and does not commit obscenity or wrongdoing returns like the day his mother bore him.', source: 'Sahih al-Bukhari 1521' },
  steps: [
    {
      title: 'Before Hajj: perform Umrah',
      icon: 'rotate-ccw',
      body: 'Arrive in Makkah during the months of Hajj and perform Umrah (see the Umrah guide). Then leave ihram and wait until the 8th of Dhul Hijjah.',
      source: 'Sahih al-Bukhari 1568',
    },
    {
      title: '8th: ihram and Mina',
      icon: 'map-pin',
      body: 'On the morning of the 8th (Day of Tarwiyah), enter ihram for Hajj from where you are, saying “Labbayk hajjan”, and recite the talbiyah. Go to Mina and pray Dhuhr, Asr, Maghrib, Isha and Fajr there, each at its time, shortening four-rakah prayers to two.',
      ...TALBIYAH,
      source: 'Sahih Muslim 1218',
    },
    {
      title: '9th: the Day of Arafah',
      icon: 'sun',
      body: 'After sunrise, go to Arafah. Pray Dhuhr and Asr together, shortened, at Dhuhr time. Then spend the day until sunset in dua, dhikr and Quran, facing the Qibla. This is the heart of Hajj: “Hajj is Arafah.” The best dua on this day:',
      arabic: 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
      translit: 'Lā ilāha illallāhu waḥdahū lā sharīka lah, lahul-mulku wa lahul-ḥamdu wa huwa ‘alā kulli shay’in qadīr',
      meaning: 'There is no god but Allah alone, with no partner. His is the dominion and His is the praise, and He has power over all things.',
      source: 'Sahih Muslim 1218; Jami‘ at-Tirmidhi 889, 3585',
    },
    {
      title: '9th night: Muzdalifah',
      icon: 'moon',
      body: 'After sunset, leave Arafah calmly for Muzdalifah. Pray Maghrib and Isha together there (Isha shortened), then sleep. Pick up small pebbles for the stoning here or in Mina. The weak and women may leave after midnight.',
      source: 'Sahih Muslim 1218; Sahih al-Bukhari 1676',
    },
    {
      title: '10th: stone, sacrifice, shave',
      icon: 'target',
      body: 'Pray Fajr at Muzdalifah and make dua until it is bright, then go to Mina before sunrise. Throw seven small pebbles at Jamrat al-‘Aqabah (the large pillar), saying “Allahu Akbar” with each, and stop the talbiyah. Then offer your sacrifice, and shave or trim your hair. You may now leave ihram except for marital relations.',
      source: 'Sahih Muslim 1218, 1297; Sahih al-Bukhari 1754',
    },
    {
      title: 'Tawaf al-Ifadah and sa‘i',
      icon: 'rotate-ccw',
      body: 'Go to Makkah and perform Tawaf al-Ifadah (seven circuits) and the sa‘i of Hajj. This tawaf is a pillar of Hajj. It can be done on the 10th or the days after. After it, all restrictions of ihram are lifted.',
      source: 'Sahih Muslim 1218; Quran 22:29',
    },
    {
      title: '11th to 13th: days in Mina',
      icon: 'repeat',
      times: 7,
      body: 'Spend the nights in Mina. Each day after midday, stone the three pillars in order, seven pebbles each with takbir: the small, then the middle, then the large. Stop to make dua after the small and middle ones. You may leave on the 12th before sunset, or stay for the 13th.',
      source: 'Sahih al-Bukhari 1751; Quran 2:203',
    },
    {
      title: 'Farewell tawaf',
      icon: 'log-out',
      body: 'Before leaving Makkah, perform the farewell tawaf (Tawaf al-Wada‘), so that your last act there is at the House. Women on their period are excused from it.',
      source: 'Sahih Muslim 1327, 1328',
    },
  ],
  extras: [
    {
      title: 'The pillars of Hajj',
      icon: 'layers',
      items: ['Ihram (the intention)', 'Standing at Arafah', 'Tawaf al-Ifadah', 'Sa‘i between Safa and Marwah'],
      note: 'Missing a pillar invalidates Hajj. Other duties missed may be made up with a sacrifice. Learn the details from a scholar or your Hajj group before you travel.',
    },
  ],
};


export const WITR = {
  key: 'witr',
  title: 'Witr prayer',
  arabic: 'صلاة الوتر',
  intro: 'Witr is the odd-numbered prayer that closes the night, prayed after Isha. The Prophet ﷺ never left it, even when travelling. This guide shows the common way of three rakahs.',
  hadith: { text: 'Make Witr the last of your prayers at night.', source: 'Sahih al-Bukhari 998; Sahih Muslim 751' },
  steps: [
    {
      title: 'Know its time',
      icon: 'moon',
      body: 'Witr is prayed any time after Isha until Fajr begins. If you trust yourself to wake up, the last part of the night is best; otherwise pray it before you sleep.',
      source: 'Sunan Abi Dawud 1418; Sahih Muslim 755',
    },
    {
      title: 'Intention',
      posture: 'Standing',
      icon: 'heart',
      body: 'Stand facing the Qibla and intend in your heart to pray Witr, three rakahs. Then say “Allahu Akbar”, raising your hands, as in any prayer.',
      source: 'Sahih al-Bukhari 1',
    },
    {
      title: 'First rakah',
      posture: 'Standing',
      icon: 'book-open',
      body: 'Recite Al-Fatiha, then Surah Al-A‘la (Sabbih isma rabbika al-a‘la), then bow and prostrate as normal.',
      source: 'Sunan Abi Dawud 1423',
    },
    {
      title: 'Second rakah',
      posture: 'Sitting',
      icon: 'pause',
      body: 'Recite Al-Fatiha, then Surah Al-Kafirun. After the two prostrations, sit for the tashahhud. Two ways are narrated: end with salam here and then pray the third rakah on its own, or stand up for the third rakah without salam. Follow your imam or what you were taught.',
      source: 'Sahih al-Bukhari 991; Sunan Abi Dawud 1423',
    },
    {
      title: 'Third rakah',
      posture: 'Standing',
      icon: 'book-open',
      body: 'Recite Al-Fatiha, then Surah Al-Ikhlas. Sometimes the Prophet ﷺ also recited Al-Falaq and An-Nas.',
      source: 'Sunan Abi Dawud 1423, 1424',
    },
    {
      title: 'The qunut dua',
      posture: 'Standing',
      icon: 'sun',
      body: 'Raise your hands and make the qunut dua that the Prophet ﷺ taught his grandson al-Hasan. Many say it after the recitation, before bowing (saying “Allahu Akbar” first); others say it after rising from bowing. Both are accepted.',
      arabic: 'اللَّهُمَّ اهْدِنِي فِيمَنْ هَدَيْتَ، وَعَافِنِي فِيمَنْ عَافَيْتَ، وَتَوَلَّنِي فِيمَنْ تَوَلَّيْتَ، وَبَارِكْ لِي فِيمَا أَعْطَيْتَ، وَقِنِي شَرَّ مَا قَضَيْتَ، فَإِنَّكَ تَقْضِي وَلَا يُقْضَى عَلَيْكَ، وَإِنَّهُ لَا يَذِلُّ مَنْ وَالَيْتَ، تَبَارَكْتَ رَبَّنَا وَتَعَالَيْتَ',
      translit: 'Allāhummah-dinī fīman hadayt, wa ‘āfinī fīman ‘āfayt, wa tawallanī fīman tawallayt, wa bārik lī fīmā a‘ṭayt, wa qinī sharra mā qaḍayt, fa innaka taqḍī wa lā yuqḍā ‘alayk, wa innahū lā yadhillu man wālayt, tabārakta rabbanā wa ta‘ālayt',
      meaning: 'O Allah, guide me among those You have guided, grant me well-being among those You have granted well-being, take care of me among those You take care of, bless me in what You have given, and protect me from the evil of what You have decreed. For You decree and nothing is decreed against You. The one You befriend is never humbled. Blessed are You, our Lord, and Exalted.',
      source: 'Sunan Abi Dawud 1425; Jami‘ at-Tirmidhi 464; Sunan Ibn Majah 1182',
      extraLabel: 'Also widely recited, reported from Umar ibn al-Khattab (common in South Asia):',
      extra: {
        arabic: 'اللَّهُمَّ إِنَّا نَسْتَعِينُكَ وَنَسْتَغْفِرُكَ، وَنُؤْمِنُ بِكَ وَنَتَوَكَّلُ عَلَيْكَ، وَنُثْنِي عَلَيْكَ الْخَيْرَ، وَنَشْكُرُكَ وَلَا نَكْفُرُكَ، وَنَخْلَعُ وَنَتْرُكُ مَنْ يَفْجُرُكَ، اللَّهُمَّ إِيَّاكَ نَعْبُدُ، وَلَكَ نُصَلِّي وَنَسْجُدُ، وَإِلَيْكَ نَسْعَى وَنَحْفِدُ، وَنَرْجُو رَحْمَتَكَ، وَنَخْشَى عَذَابَكَ، إِنَّ عَذَابَكَ بِالْكُفَّارِ مُلْحِقٌ',
        translit: 'Allāhumma innā nasta‘īnuka wa nastaghfiruk, wa nu’minu bika wa natawakkalu ‘alayk, wa nuthnī ‘alaykal-khayr, wa nashkuruka wa lā nakfuruk, wa nakhla‘u wa natruku man yafjuruk. Allāhumma iyyāka na‘bud, wa laka nuṣallī wa nasjud, wa ilayka nas‘ā wa naḥfid, wa narjū raḥmatak, wa nakhshā ‘adhābak, inna ‘adhābaka bil-kuffāri mulḥiq',
        meaning: 'O Allah, we seek Your help and Your forgiveness, we believe in You and rely on You, we praise You with all good, we thank You and are not ungrateful to You, and we leave whoever disobeys You. O Allah, You alone we worship, to You we pray and prostrate, to You we hasten and strive. We hope for Your mercy and fear Your punishment; surely Your punishment will reach the disbelievers.',
        source: 'Musannaf Ibn Abi Shaybah; as-Sunan al-Kubra al-Bayhaqi',
      },
    },
    {
      title: 'Complete the prayer',
      posture: 'Sitting',
      icon: 'log-out',
      body: 'Bow and prostrate as normal, then sit for the final tashahhud, send blessings on the Prophet ﷺ, supplicate, and end with salam to the right and left.',
      source: 'Sahih al-Bukhari 831, 3370',
    },
    {
      title: 'After Witr',
      icon: 'star',
      times: 3,
      body: 'After the salam, say this three times, raising your voice a little on the third.',
      arabic: 'سُبْحَانَ الْمَلِكِ الْقُدُّوسِ',
      translit: 'Subḥānal-Malikil-Quddūs',
      meaning: 'Glory be to the King, the Most Pure.',
      source: 'Sunan Abi Dawud 1430; Sunan an-Nasa’i 1699',
    },
  ],
  extras: [
    {
      title: 'Other ways to pray Witr',
      icon: 'layers',
      items: [
        'One rakah on its own is enough: “Witr is one rakah at the end of the night” (Sahih Muslim 752).',
        'You may also pray five, seven or more, always an odd number (Sunan Abi Dawud 1422).',
        'If you pray Tahajjud, make Witr the last prayer of your night (Sahih al-Bukhari 998).',
      ],
    },
    {
      title: 'Good to know',
      icon: 'info',
      items: [
        'If you sleep through Witr or forget it, pray it when you wake up or remember (Sunan Abi Dawud 1431).',
        'Do not pray Witr twice in one night (Sunan Abi Dawud 1439; Jami‘ at-Tirmidhi 470).',
        'The Prophet ﷺ prayed Witr even while travelling (Sahih al-Bukhari 999).',
      ],
    },
  ],
};

export const JUMUAH = {
  key: 'jumuah',
  title: 'Jumu‘ah prayer',
  arabic: 'صلاة الجمعة',
  intro: 'The Friday prayer replaces Dhuhr for those who attend it. It is two rakahs led by an imam after two sermons (khutbahs), prayed in congregation at the masjid.',
  hadith: { text: 'The best day on which the sun has risen is Friday.', source: 'Sahih Muslim 854' },
  steps: [
    {
      title: 'Prepare for Jumu‘ah',
      icon: 'droplet',
      body: 'Take a bath (ghusl), clean your teeth, wear your best clothes and, for men, put on perfume.',
      source: 'Sahih al-Bukhari 858, 880',
    },
    {
      title: 'Go early',
      icon: 'clock',
      body: 'Walk to the masjid early if you can. Those who come earliest earn the greatest reward, like offering a camel in charity; the angels stop recording arrivals when the imam comes out.',
      source: 'Sahih al-Bukhari 881',
    },
    {
      title: 'Pray while you wait',
      posture: 'Standing',
      icon: 'user',
      body: 'On arriving, pray two rakahs to greet the masjid, then pray what you are able to, or sit in dhikr and Quran until the imam comes.',
      source: 'Sahih al-Bukhari 883',
    },
    {
      title: 'Listen to the two khutbahs',
      posture: 'Sitting',
      icon: 'mic',
      body: 'The imam gives two sermons with a short sitting between them. Listen in silence: do not talk, or even tell someone else to be quiet, while the imam is speaking.',
      source: 'Sahih al-Bukhari 920, 934',
    },
    {
      title: 'Pray the two rakahs',
      posture: 'Standing',
      icon: 'users',
      body: 'After the khutbah the iqamah is given and the imam leads two rakahs, reciting aloud. The Prophet ﷺ often recited Al-A‘la and Al-Ghashiyah, or Al-Jumu‘ah and Al-Munafiqun. Follow the imam as in any congregational prayer.',
      source: 'Sahih Muslim 877, 878',
    },
    {
      title: 'Pray after Jumu‘ah',
      posture: 'Standing',
      icon: 'repeat',
      body: 'The Prophet ﷺ said: whoever of you prays after Jumu‘ah, let him pray four rakahs. He himself would pray two rakahs at home.',
      source: 'Sahih Muslim 881; Sahih al-Bukhari 937',
    },
    {
      title: 'The rest of Friday',
      icon: 'sun',
      body: 'Recite Surah Al-Kahf, send many blessings on the Prophet ﷺ, and make dua, especially in the last hour before Maghrib, when dua is answered.',
      source: 'Sunan Abi Dawud 1047, 1048; Al-Mustadrak al-Hakim',
    },
  ],
  extras: [
    {
      title: 'Who must attend',
      icon: 'info',
      items: [
        'Jumu‘ah is required of every adult Muslim man who is settled (not travelling) and able to attend.',
        'It is not required of women, children, the sick, or travellers, though they may attend; if they do, it counts in place of Dhuhr.',
      ],
      note: 'Sunan Abi Dawud 1067',
    },
    {
      title: 'If you miss it',
      icon: 'alert-circle',
      items: [
        'Whoever misses Jumu‘ah prays Dhuhr instead: four rakahs.',
        'Do not leave it without an excuse: the Prophet ﷺ warned that whoever leaves three Jumu‘ahs out of carelessness, Allah seals his heart (Sunan Abi Dawud 1052).',
      ],
    },
  ],
};

export const GUIDES = { wudu: WUDU, prayer: PRAYER, witr: WITR, jumuah: JUMUAH, eid: EID, umrah: UMRAH, hajj: HAJJ };
