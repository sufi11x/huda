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

export const GUIDES = { wudu: WUDU, prayer: PRAYER };
