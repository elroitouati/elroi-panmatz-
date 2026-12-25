// בנק האנגלית — תוספת 2. מוסיפים רק בסוף: המזהה הוא מספר השורה, ושאלות שמורות תלויות בו.
// דקדוק: סוג|רמה|משפט עם ___|נכון|שלושה מסיחים|הסבר
const G = `
gPres|1|My uncle ___ the newspaper every evening.|reads|read;reading;is read|הרגל קבוע (every evening), ועם my uncle מוסיפים s: reads.
gPres|1|Look! The children ___ in the garden.|are playing|plays;play;is playing|Look! = קורה עכשיו, ולכן are + playing.
gPres|1|I ___ my grandmother every Friday.|visit|visits;am visiting;visiting|הרגל קבוע, ועם I הפועל בלי s.
gPres|2|She usually takes the bus, but today she ___ to work.|is walking|walks;walk;walked|usually = הרגל, אבל today זה מצב זמני עכשיו: is walking.
gPres|2|___ your brother speak French?|Does|Do;Is;Are|שאלה בהווה פשוט עם he מתחילה ב-Does.
gPres|2|We ___ dinner at the moment, so call us later.|are having|have;has;had|at the moment = עכשיו, ולכן are having.
gPres|2|The sun ___ in the east.|rises|rise;is rising;rose|עובדה קבועה = הווה פשוט, ועם the sun מוסיפים s.
gPres|3|He ___ what you mean, so explain it again.|doesn't understand|isn't understanding;don't understand;not understands|understand הוא פועל של מחשבה ולא בא בצורת ing.
gPres|3|Why ___ at me like that? Is something wrong?|are you looking|do you look;you are looking;does you look|קורה ברגע זה, ובשאלה are בא לפני you.
gPres|4|The company ___ more people these days than it did last year.|is hiring|hires;hire;has hire|these days = מגמה זמנית בהווה: is hiring.
gPast|1|We ___ a great film last night.|saw|see;seen;sees|last night = עבר. see → saw.
gPast|1|She ___ her keys yesterday.|lost|lose;loses;losing|yesterday = עבר. lose → lost.
gPast|1|I ___ go to school on Sunday because I was sick.|didn't|don't;wasn't;doesn't|שלילה בעבר: didn't + פועל בצורת הבסיס.
gPast|2|___ you finish your homework last night?|Did|Do;Were;Have|שאלה בעבר פשוט: Did + פועל בסיס.
gPast|2|They ___ the house in 1995 and still live there.|built|build;have built;builds|שנה מדויקת בעבר = עבר פשוט. build → built.
gPast|2|He ___ the letter and put it in his bag.|wrote|writed;written;writes|write → wrote. written הוא צורת V3.
gPast|2|When I was a child, I ___ in a small village.|lived|live;have lived;am living|when I was a child = תקופה שנגמרה: עבר פשוט.
gPast|3|How much ___ for that jacket?|did you pay|you paid;did you paid;do you paid|אחרי did הפועל חוזר לצורת הבסיס: did you pay.
gPast|3|The team ___ hard and won the match.|fought|fighted;fight;fighting|fight → fought, פועל לא סדיר.
gPast|4|No sooner had we sat down than the lights ___ out.|went|go;gone;had go|האירוע השני בעבר פשוט: went out.
gPastCont|1|I ___ TV when you called.|was watching|watched;am watching;were watching|פעולה שהייתה באמצע כשמשהו קרה: was + ing.
gPastCont|1|They ___ football at five o'clock yesterday.|were playing|was playing;are playing;play|רגע מסוים בעבר, ועם they משתמשים ב-were.
gPastCont|2|While Dana was cooking, her brother ___ the table.|was setting|sets;is setting;were setting|שתי פעולות במקביל בעבר: was ... was.
gPastCont|2|It ___ when we left the house, so we took umbrellas.|was raining|rains;is raining;has rained|הגשם היה באמצע ירידתו: was raining.
gPastCont|2|What ___ at eight last night?|were you doing|did you doing;was you doing;are you doing|שאלה בעבר מתמשך: were + you + doing.
gPastCont|3|He hurt his leg while he ___ down the stairs.|was running|runs;has run;is running|while + פעולה מתמשכת בעבר: was running.
gPastCont|3|The phone ___ while I was taking a shower.|rang|was rang;rings;ringed|פעולה קצרה שקטעה פעולה ארוכה = עבר פשוט: rang.
gPastCont|3|We weren't ___ to him when he told us the news.|listening|listen;listened;listens|אחרי weren't בא פועל עם ing.
gPastCont|4|I ___ about the problem all day when the answer suddenly came to me.|had been thinking|am thinking;think;have thought|פעולה שנמשכה עד רגע מסוים בעבר: had been + ing.
gPastCont|2|She ___ to music, so she didn't hear the bell.|was listening|listens;is listening;were listening|פעולה מתמשכת בעבר, ועם she משתמשים ב-was.
gPerf|2|I have never ___ sushi before.|eaten|ate;eat;eating|אחרי have בא V3: eat → eaten.
gPerf|2|She has lived in Haifa ___ 2015.|since|for;from;ago|since + נקודת התחלה. for + משך זמן.
gPerf|2|We have known each other ___ ten years.|for|since;from;during|for + משך זמן (ten years).
gPerf|2|Have you finished your project ___?|yet|already;since;ago|yet בא בסוף שאלה או משפט שלילה.
gPerf|2|He has ___ left. You can still catch him.|just|yet;ago;since|just = ממש עכשיו, בין has לפועל.
gPerf|3|I ___ him since we left school.|haven't seen|didn't see;don't see;not saw|since = מאז ועד עכשיו, ולכן הווה מושלם.
gPerf|3|How long ___ English?|have you studied|did you studied;do you studied;are you study|how long עד היום: have you studied.
gPerf|3|This is the best book I ___ ever read.|have|did;am;had been|אחרי the best ... ever משתמשים בהווה מושלם.
gPerf|3|They ___ to London twice this year.|have been|are been;has been;are being|this year עוד לא נגמרה, ועם they משתמשים ב-have.
gPerf|4|By the time we arrived, the film ___.|had already started|has already started;already starts;is starting|פעולה שקרתה לפני פעולה אחרת בעבר: had + V3.
gFut|1|I think it ___ rain tomorrow.|will|is;does;has|תחזית לעתיד: will + פועל בסיס.
gFut|1|She is going ___ a doctor.|to be|be;being;to being|be going to + פועל בסיס.
gFut|2|If you study, you ___ the test.|will pass|passed;passing;would passed|תנאי ראשון: If + הווה, ואז will + פועל.
gFut|2|If it ___ tomorrow, we will stay at home.|rains|will rain;rain;rained|אחרי If בתנאי ראשון משתמשים בהווה, לא ב-will.
gFut|2|I'm tired. I think I ___ to bed early tonight.|will go|going;went;goes|החלטה ברגע זה: will + go.
gFut|2|We ___ the museum on Monday. We already have tickets.|are visiting|visited;visits;will visiting|תוכנית קבועה לעתיד: am/is/are + ing.
gFut|3|We will start the meeting when everyone ___.|arrives|will arrive;arrived;arriving|אחרי when בעתיד משתמשים בהווה, לא ב-will.
gFut|3|Unless it stops snowing, the airport ___ closed.|will stay|stayed;staying;would stayed|unless = אם לא. תנאי ראשון: will + פועל.
gFut|3|Don't worry, I ___ anyone your secret.|won't tell|don't told;won't telling;am not tell|הבטחה: won't + פועל בסיס.
gFut|4|By next June, they ___ the new bridge.|will have finished|will finishing;have finished;finished|פעולה שתסתיים עד זמן מסוים בעתיד: will have + V3.
gComp|1|My bag is ___ than yours.|heavier|heavy;more heavy;heaviest|מילה קצרה שמסתיימת ב-y: heavy → heavier.
gComp|1|This is the ___ building in the city.|tallest|taller;tall;most tall|the + הכי = est: tallest.
gComp|2|This exercise is ___ than the last one.|more difficult|difficulter;most difficult;difficult|מילה ארוכה: more + difficult.
gComp|2|Your phone is ___ mine. They are the same model.|as good as|better;as better as;good as|שוויון: as + שם תואר רגיל + as.
gComp|2|She sings ___ than her sister.|better|gooder;more good;best|good / well → better.
gComp|2|Yesterday was the ___ day of my life.|worst|worse;baddest;most bad|bad → worse → the worst.
gComp|3|The train is not ___ as the plane.|as fast|faster;so faster;fast|not as ... as = לא כמו.
gComp|3|The more you practice, ___ you get.|the better|better;the best;more good|the more ..., the better ... = ככל ש..., כך...
gComp|3|There are ___ people here today than yesterday.|fewer|less;few;little|עם שם עצם שאפשר לספור (people): fewer.
gComp|4|It was by far ___ exam I have ever taken.|the most difficult|more difficult;most difficult;the more difficult|by far + the most = בפער הכי.
gPrep|1|We always go to the sea ___ August.|in|on;at;to|לפני חודש: in.
gPrep|1|The cat is sleeping ___ the table, on the floor.|under|between;at;to|under = מתחת.
gPrep|1|We have a test ___ Monday.|on|in;at;to|לפני יום בשבוע: on.
gPrep|2|She is very good ___ math.|at|in;on;with|good at = טוב ב...
gPrep|2|I'm waiting ___ the bus.|for|to;at;on|wait for = לחכות ל...
gPrep|2|He is afraid ___ dogs.|of|from;in;with|afraid of = מפחד מ...
gPrep|3|The success depends ___ the weather.|on|in;of;from|depend on = תלוי ב...
gPrep|3|She apologized ___ being late.|for|on;to;of|apologize for = להתנצל על.
gPrep|3|We were surprised ___ the news.|by|from;on;to|surprised by = מופתע מ...
gPrep|4|He insisted ___ paying for dinner.|on|for;to;in|insist on = להתעקש על.
gArt|1|I saw ___ elephant at the zoo.|an|a;some;any|לפני צליל של תנועה (e): an.
gArt|1|I don't have ___ money with me.|any|some;many;a|במשפט שלילה: any.
gArt|2|How ___ water do you drink every day?|much|many;few;a lot|water לא נספר: much.
gArt|2|How ___ brothers do you have?|many|much;any;a lot|brothers נספרים: many.
gArt|2|She is ___ best student in the class.|the|a;an;some|לפני "הכי" תמיד the.
gArt|2|He wants to be ___ engineer.|an|a;the;any|מקצוע אחד, ומתחיל בתנועה: an.
gArt|3|We have ___ time left, so please hurry.|little|few;many;a few|time לא נספר, ומעט מדי = little.
gArt|3|Only ___ students passed the difficult exam.|a few|a little;much;little|students נספרים: a few = כמה.
gArt|3|It took us ___ hour to get there.|an|a;the;some|ב-hour ה-h שותקת, ולכן an.
gArt|4|___ rich should help those who have less.|The|A;An;Any|the + שם תואר = קבוצה שלמה (העשירים).
gConn|1|I was hungry, ___ I made a sandwich.|so|but;because;or|so = לכן (תוצאה).
gConn|1|She stayed home ___ she was sick.|because|so;but;or|because = כי (סיבה).
gConn|2|___ it was cold, they went swimming.|Although|Because;So;But|although = למרות ש...
gConn|2|You can have tea ___ coffee, but not both.|or|and;so;because|or = או.
gConn|2|He didn't study. ___, he failed the test.|Therefore|However;Although;Because|therefore = לכן.
gConn|3|She is very talented. ___, she works hard.|Moreover|However;Although;Instead|moreover = יתר על כן, מוסיף עוד נקודה באותו כיוון.
gConn|3|___ the rain, the match continued.|Despite|Although;Because;However|despite + שם עצם = למרות.
gConn|3|I'll lend you the book ___ you promise to return it.|as long as|unless;in spite of;because of|as long as = בתנאי ש...
gConn|3|The game was cancelled ___ the storm.|because of|because;so;although|because of + שם עצם. because + משפט שלם.
gConn|4|He spoke quietly ___ he wouldn't wake the baby.|so that|because of;in order to;despite|so that + משפט = כדי ש...
gRel|1|The man ___ lives next door is a pilot.|who|which;where;when|who לאנשים.
gRel|2|This is the book ___ I told you about.|that|who;where;whose|that או which לדברים.
gRel|2|The school ___ I study is very big.|where|which;who;whose|where = שבו (מקום).
gRel|2|I remember the day ___ we met.|when|where;who;whose|when = שבו (זמן).
gRel|2|She has a dog ___ can open doors.|that|who's;where;whose|that לבעלי חיים ולדברים.
gRel|3|That's the girl ___ brother plays in the band.|whose|who;who's;which|whose = ש... שלה (שייכות).
gRel|3|My uncle, ___ is a doctor, works in Tel Aviv.|who|that;which;whose|בין פסיקים ולאדם: who, לא that.
gRel|3|The film ___ we saw last night was boring.|which|who;where;whose|which לדברים.
gRel|3|The people to ___ I spoke were very kind.|whom|who;that;which|אחרי מילת יחס ולאנשים: whom.
gRel|4|He passed the exam, ___ surprised everyone.|which|that;what;who|which מתייחס לכל המשפט הקודם.
gModal|1|You ___ smoke in the hospital. It's forbidden.|mustn't|don't have to;can;should|mustn't = אסור.
gModal|1|___ you swim when you were five?|Could|Can;Must;May|יכולת בעבר: could.
gModal|2|You look tired. You ___ go to bed early.|should|mustn't;can't;wouldn't|should = כדאי, עצה.
gModal|2|Tomorrow is a holiday, so we ___ get up early.|don't have to|mustn't;can't;aren't|don't have to = לא חייבים.
gModal|2|___ I open the window, please?|May|Must;Will;Would|בקשת רשות מנומסת: May I.
gModal|3|The lights are off. They ___ be at home.|can't|must;should;have to|can't be = לא ייתכן (מסקנה).
gModal|3|She isn't answering. She ___ be asleep.|might|mustn't;can;has|might = אולי.
gModal|3|He's been working all day. He ___ be tired.|must|can't;mustn't;shouldn't|must be = בטוח ש... (מסקנה).
gModal|3|You ___ have told me earlier! Now it's too late.|should|must;can;may|should have + V3 = היה צריך (ולא נעשה).
gModal|4|You ___ have seen Dan yesterday. He is abroad.|can't|must;should;would|can't have + V3 = לא ייתכן שקרה.
gPass|1|This song ___ by millions of people.|is loved|loves;is loving;loved|סביל בהווה: is + V3.
gPass|2|The window ___ yesterday.|was broken|broke;is broken;was breaking|סביל בעבר: was + V3.
gPass|2|These cars ___ in Japan.|are made|make;are making;is made|סביל בהווה, ברבים: are made.
gPass|2|The letters ___ tomorrow morning.|will be sent|will send;will sent;are send|סביל בעתיד: will be + V3.
gPass|2|If I ___ rich, I would travel the world.|were|am;will be;would be|תנאי שני (לא אמיתי): If + were / עבר.
gPass|3|If I had more time, I ___ guitar.|would learn|will learn;learned;would learned|תנאי שני: would + פועל בסיס.
gPass|3|The new road ___ at the moment.|is being built|is building;builds;was built|סביל מתמשך: is being + V3.
gPass|3|What would you do if you ___ a wallet in the street?|found|find;will find;would find|תנאי שני: if + עבר.
gPass|3|The work must ___ by Friday.|be finished|finish;finished;be finishing|אחרי must בסביל: be + V3.
gPass|4|If we had left earlier, we ___ the train.|wouldn't have missed|didn't miss;won't miss;wouldn't miss|תנאי שלישי: would have + V3.
`;
// מילה בהקשר: רמה|משפט|המילה כפי שהיא במשפט|נכון|שלושה מסיחים
const C = `
1|The soup is too salty. I can't eat it.|salty|מלוח|חם;מתוק;טעים
1|Be careful! The floor is wet.|careful|זהיר|מהיר;שקט;חזק
1|She forgot her umbrella at home.|forgot|שכחה|קנתה;מצאה;שברה
1|The baby is asleep, so please be quiet.|asleep|ישן|רעב;חולה;ער
2|He explained the rules to the new players.|explained|הסביר|שינה;שבר;שכח
2|We need to protect the animals in the forest.|protect|להגן על|לצוד;לספור;להאכיל
2|The journey took more than six hours.|journey|מסע|ארוחה;פגישה;הפסקה
2|She was proud of her son's success.|proud of|גאה ב|כועסת על;מודאגת מ;מקנאת ב
2|The shop offers a discount on all shoes this week.|discount|הנחה|מתנה;אחריות;תור
2|He refused to answer the question.|refused|סירב|הסכים;ניסה;הבטיח
2|The weather suddenly changed and it began to rain.|suddenly|פתאום|לאט;לפעמים;כרגיל
2|I prefer tea to coffee.|prefer|מעדיף|שונא;מכין;מחליף
3|The soldiers were exhausted after the long march.|exhausted|מותשים|גאים;מופתעים;מוכנים
3|She managed to finish the task on time.|managed to|הצליחה ל|ניסתה ל;שכחה ל;סירבה ל
3|The teacher encouraged us to ask questions.|encouraged|עודדה|אסרה;הזהירה;ביקרה
3|There is a severe lack of water in the area.|lack|מחסור|עודף;זרם;מקור
3|He admitted that he had made a mistake.|admitted|הודה|הכחיש;חשד;התעלם
3|The new law will affect thousands of families.|affect|להשפיע על|להעניש;להרחיק;לשכוח
3|They abandoned the old factory years ago.|abandoned|נטשו|שיפצו;קנו;בנו
3|His behavior was completely unacceptable.|behavior|התנהגות|תשובה;הופעה;החלטה
3|We must reduce the amount of plastic we use.|reduce|להקטין|להגדיל;למדוד;למיין
3|The evidence proved that he was innocent.|innocent|חף מפשע|אשם;מסוכן;עשיר
4|The committee reached a unanimous decision.|unanimous|פה אחד|חפוזה;סודית;זמנית
4|Her reluctance to speak worried us.|reluctance|חוסר רצון|יכולת;נכונות;עייפות
4|The city has undergone a remarkable transformation.|remarkable|יוצא דופן|איטי;רגיל;מסוכן
4|He is notorious for being late.|notorious|ידוע לשמצה|מוערך;חשוד;עסוק
4|The instructions were ambiguous, so we asked again.|ambiguous|דו־משמעיות|מפורטות;קצרות;חדשות
4|The factory had to dispose of the dangerous waste.|dispose of|להיפטר מ|לאחסן את;למכור את;לבדוק את
4|She overcame many obstacles on her way to success.|obstacles|מכשולים|הזדמנויות;יריבים;הצלחות
4|The two reports contradict each other.|contradict|סותרים|משלימים;מעתיקים;מסכמים
`;
// קטעי קריאה: רמה|כותרת|קטע, ואחריו 3 שאלות: >סוג|שאלה|נכון|מסיחים|הסבר
const P = `
2|The School Garden|Last spring, the students of Green Hill School turned an empty yard into a garden. At first, only ten students came to help, but after a few weeks more than fifty joined. They planted tomatoes, cucumbers and flowers. Every student was responsible for watering the plants one day a week. In June, they sold the vegetables at the local market and used the money to buy books for the library.
>rMain|What is the text mainly about?|How students created a garden|How to grow tomatoes at home;Why the library was closed;The best market in town|כל הקטע מספר איך התלמידים הפכו חצר ריקה לגינה.
>rDetail|What did the students do with the money?|They bought books|They bought more plants;They went on a trip;They gave it to the teachers|במשפט האחרון: used the money to buy books for the library.
>rInfer|What can we understand about the project?|It became more popular over time|It failed after a few weeks;Only teachers worked in it;It cost the school a lot of money|מ-10 תלמידים ליותר מ-50 — הפרויקט נעשה פופולרי.
2|A Different Kind of Bus|In a small village in the north, there is no library. Instead, a yellow bus full of books arrives every Tuesday. The driver, Miriam, used to be a teacher. She knows the children by name and remembers what each of them likes to read. Children can keep a book for two weeks. If they return it late, they do not pay. Instead, they must tell Miriam a short story about the book.
>rDetail|When does the bus come?|Every Tuesday|Every two weeks;Every morning;On weekends|arrives every Tuesday. שבועיים זה הזמן להחזרת ספר.
>rInfer|What can we understand about Miriam?|She cares about the children's reading|She doesn't like children;She writes books;She lives in the bus|היא זוכרת מה כל ילד אוהב לקרוא.
>rPurpose|Why does the writer mention the short story?|To show the unusual "punishment" for being late|To explain how to write stories;To show that Miriam is angry;To teach children to drive|במקום לשלם, הילד מספר סיפור — עונש לא רגיל.
2|Lost in the Museum|When Tom was eight, his class visited a large science museum. He stopped to look at a model of a rocket, and when he turned around, his class was gone. At first he wanted to cry, but then he remembered his mother's advice: "If you are lost, stay in one place." He sat down next to the rocket. Fifteen minutes later, his teacher came running. "You did exactly the right thing," she said.
>rDetail|Why did Tom lose his class?|He stopped to look at a rocket|He went to buy food;He wanted to go home;He fell asleep|He stopped to look at a model of a rocket.
>rInfer|Why did the teacher say Tom did the right thing?|Because staying in one place made him easy to find|Because he cried loudly;Because he built a rocket;Because he found the exit alone|הוא נשאר במקום אחד לפי העצה של אמו.
>rMain|What lesson does the story teach?|Staying calm and in one place helps when you are lost|Museums are dangerous;Children should not visit museums;Rockets are interesting|המסר: לא להיבהל ולהישאר במקום.
3|Sleep and Memory|Many students stay up late before an exam because they believe that more hours of study mean better results. However, researchers have found that sleep plays an important role in memory. While we sleep, the brain organizes the information that we learned during the day. In one study, students who slept eight hours remembered more words than students who studied all night. The researchers therefore recommend studying earlier in the week and sleeping well before the test.
>rMain|What is the main idea of the text?|Sleep helps us remember what we learn|Students should study all night;Exams are bad for students;The brain rests when we sleep|הקטע כולו מסביר ששינה עוזרת לזיכרון.
>rDetail|What did the study show?|Students who slept remembered more words|Students who studied all night did better;Sleep had no effect;Students need only five hours of sleep|slept eight hours remembered more words.
>rInfer|What would the writer probably advise a student the night before a test?|To go to bed on time|To study until morning;To drink a lot of coffee;To stop studying for a week|ההמלצה: sleeping well before the test.
3|The Return of the Wolves|For almost seventy years there were no wolves in Yellowstone Park. During that time, the number of deer grew quickly, and they ate so many young trees that some areas became almost empty. In 1995, scientists brought fourteen wolves back to the park. The wolves hunted some of the deer, but more importantly, the deer stopped staying in open areas near the rivers. Trees began to grow there again, and birds and other animals returned.
>rDetail|What happened when there were no wolves?|The number of deer increased|The rivers dried up;More trees grew;The park was closed|the number of deer grew quickly.
>rInfer|What does the text suggest about nature?|One animal can influence a whole area|Wolves are dangerous to trees;Deer are not important;Parks should not have animals|חזרת הזאבים השפיעה על האיילים, העצים והציפורים.
>rPurpose|Why does the writer mention birds?|To show that the change helped other animals too|To explain what wolves eat;To describe the weather in the park;To compare birds with deer|הציפורים שחזרו הן דוגמה להשפעה הרחבה.
3|Working from the Mountain|Lior used to spend three hours a day in traffic on his way to work. Two years ago, his company allowed employees to work from home, and he moved to a quiet village in the mountains. He says that he is now more productive and has time to hike before breakfast. Still, he admits that it is not perfect. He sometimes misses talking to people in the office, so once a week he drives to the city to meet his team.
>rDetail|Why does Lior drive to the city once a week?|To meet his team|To go hiking;To look for a new job;To visit his parents|he drives to the city to meet his team.
>rInfer|How does Lior feel about working from home?|Mostly positive, with some disadvantages|Completely negative;He wants to stop immediately;He has no opinion|הוא יעיל יותר, אבל לפעמים חסרים לו האנשים.
>rMain|What is the best title for the text?|The good and bad sides of working from home|How to climb mountains;Traffic in big cities;Why offices are dangerous|הקטע מציג יתרונות וגם חיסרון.
3|The Price of Fast Fashion|Clothes have never been cheaper. Some shops sell a new shirt for less than the price of lunch. But low prices have a hidden cost. To make one cotton shirt, factories use about 2,700 liters of water, and many shirts are thrown away after only a few uses. Some young people have decided to do something about it. They exchange clothes with friends, repair old ones, and buy less. "I have fewer clothes now," says Maya, 16, "but I like all of them."
>rMain|What is the text mainly about?|The environmental cost of cheap clothes|How to open a clothing shop;Why lunch is expensive;The history of cotton|המחיר הנסתר של בגדים זולים: מים ובזבוז.
>rDetail|What do some young people do?|Exchange and repair clothes|Work in factories;Buy a shirt every day;Sell cotton|exchange clothes with friends, repair old ones, and buy less.
>rInfer|What does Maya mean?|Owning less can be more satisfying|She wants more clothes;She doesn't like her clothes;Clothes are too expensive for her|פחות בגדים, אבל היא אוהבת את כולם.
4|The Paradox of Choice|It seems logical that the more options we have, the happier we will be. Psychologists, however, have shown that this is not always true. In a famous experiment, shoppers who were offered twenty-four kinds of jam were far less likely to buy one than shoppers who were offered only six. Too many options can make people anxious about choosing the wrong one. Even after they decide, they tend to wonder whether another choice would have been better.
>rMain|What is the main claim of the text?|Too many choices can make us less satisfied|People love jam;More options always make us happy;Shoppers never regret their choices|יותר מדי אפשרויות מקשות על הבחירה ומפחיתות שביעות רצון.
>rDetail|Who was more likely to buy jam?|Shoppers who saw six kinds|Shoppers who saw twenty-four kinds;Psychologists;Everyone equally|מי שראו 24 סוגים קנו פחות.
>rPurpose|Why does the writer describe the jam experiment?|To support the claim with evidence|To advertise jam;To show that shopping is fun;To explain how jam is made|הניסוי הוא ההוכחה לטענה.
2|Night Train|Noa and her sister took a night train from Prague to Vienna. They wanted to save money on a hotel, so they planned to sleep on the train. But a group of musicians was sitting in the same car, and at midnight they began to play. At first Noa was angry. After an hour, she was singing with them. "We didn't sleep at all," she told her parents, "but it was the best night of the whole trip."
>rDetail|Why did they choose a night train?|To save money on a hotel|To meet musicians;To see the view;To visit their parents|They wanted to save money on a hotel.
>rInfer|How did Noa's feelings change?|From angry to happy|From happy to sad;From tired to bored;They didn't change|בהתחלה angry, ובסוף the best night.
>rMain|What is the story mainly about?|A plan that changed into a great experience|How to buy train tickets;A dangerous trip;A famous group of musicians|התוכנית לישון נכשלה, אבל הלילה היה נהדר.
1|Dan's New Dog|Dan has a new dog. Its name is Bono. Bono is small and brown, and he loves to run. Every morning, Dan and Bono go to the park before school. Bono likes to play with other dogs, but he is afraid of cats. When he sees a cat, he hides behind Dan.
>rDetail|When do Dan and Bono go to the park?|Before school|After school;At night;On Saturday only|Every morning ... before school.
>rInfer|What does Bono do when he is afraid?|He hides behind Dan|He runs to school;He bites the cat;He plays with other dogs|he hides behind Dan.
>rMain|What is the text about?|A boy and his dog|A school day;Cats in the park;A lost dog|הקטע מתאר את דן ואת הכלב שלו.
`;
const lines = (s) => s.trim().split('\n');
export const EN_GRAMMAR_2 = lines(G).map((l, i) => { const [sub, lv, s, ok, w, e] = l.split('|'); return { id: `g${501 + i}`, sub, lv: Number(lv), s, o: [ok, ...w.split(';')], e }; });
export const EN_CONTEXT_2 = lines(C).map((l, i) => { const [lv, s, w, ok, x] = l.split('|'); return { id: `c${501 + i}`, lv: Number(lv), s, w, o: [ok, ...x.split(';')] }; });
export const EN_PASSAGES_2 = (() => {
  const out = [];
  for (const l of lines(P)) {
    if (l.startsWith('>')) { const [type, s, ok, w, e] = l.slice(1).split('|'); out[out.length - 1].q.push({ type, s, o: [ok, ...w.split(';')], e }); }
    else { const [lv, t, p] = l.split('|'); out.push({ id: `p${501 + out.length}`, lv: Number(lv), t, p, q: [] }); }
  }
  return out;
})();
