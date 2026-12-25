// בנק האנגלית — תוספת 3: קטעים בסגנון מבחן הידע באנגלית של מכון תיל (הבנת הנקרא).
// הכול מקורי. מהדוגמאות הרשמיות נלקח רק המבנה: 1–3 משפטים עם שאלה אחת, קטע של כ־100 מילים,
// שאלה שנגמרת ב"…", ומסיחים שמשתמשים במילים מהקטע.
// מוסיפים רק בסוף כל רשימה: המזהה הוא מספר השורה, ושאלות שמורות תלויות בו.
// רמה: 1 קל יותר, 2 כמו הדוגמאות הרשמיות, 3 מעל, 4 מאתגר.

// קטע קצרצר: סוג|רמה|קטע|שאלה|נכון|שלושה מסיחים|הסבר
const M = `
rInfer|1|Dana usually walks to school, but today it is raining, so her father is driving her.|Today, Dana…|is going to school by car|is walking in the rain;is staying at home;is driving her father|usually = בדרך כלל, but today = אבל היום. אבא מסיע אותה, כלומר היא נוסעת ברכב.
rDetail|1|The library is open from nine to five. On Fridays, it closes at noon.|On Fridays, the library…|closes earlier than usual|is open until five;opens at noon;is closed all day|noon = 12:00, מוקדם יותר מ־5. שים לב: closes at noon ולא opens at noon.
rInfer|1|Adam has two sisters. Both of them are older than he is.|Adam…|is the youngest of the three|is the oldest child;has two younger sisters;is older than one sister|שתי האחיות גדולות ממנו, ולכן הוא הצעיר מבין השלושה.
rDetail|1|Please do not feed the ducks. Bread makes them sick.|Why should people not feed the ducks?|Bread is bad for them|Bread is too expensive;The ducks are dangerous;The ducks are not hungry|makes them sick = עושה אותן חולות.
rInfer|1|Yael bought three tickets for the movie: one for herself and two for her friends.|How many friends are going with Yael?|Two|One;Three;Four|מתוך שלושת הכרטיסים אחד שלה, ולכן שתי חברות.
rPurpose|1|Dear Mr. Levi, I was sick yesterday and did not come to class. Can you please send me the homework? Thank you, Omri|Omri wrote this message to…|ask for the homework|send his homework;say that he is sick today;invite the teacher to class|המשפט עם הבקשה: Can you please send me the homework. הוא היה חולה אתמול, לא היום.
rDetail|1|The first bus leaves at 6:30. After that, there is a bus every twenty minutes.|When does the second bus leave?|At 6:50|At 6:20;At 6:30;At 7:00|6:30 ועוד 20 דקות.
rInfer|1|Maya put on her coat, took her umbrella and closed the window.|What is the weather probably like?|Cold and rainy|Hot and sunny;Warm and dry;Hot and windy|coat = מעיל, umbrella = מטרייה.
rMain|1|Every summer, Eden works in her uncle's shop. She puts the boxes on the shelves and helps people find what they need.|What is the text about?|Eden's summer job|Eden's shopping list;A new shop in town;How to open a shop|works in the shop כל קיץ = עבודת קיץ.
rDetail|1|Tom's new bicycle is blue. His old one was red, and he gave it to his cousin.|Tom's cousin now has…|a red bicycle|a new bicycle;a blue bicycle;two bicycles|it = האופניים הישנים, והם אדומים.
rInfer|1|"I can't hear you," said Grandpa. "The television is too loud."|Grandpa probably wants someone to…|turn down the television|speak more quietly;buy a new television;watch television with him|too loud = רועש מדי, ולכן צריך להנמיך (turn down).
rPurpose|1|LOST: small black bag, near the swimming pool. If you find it, please call Michal.|Who probably wrote this sign?|Someone who lost a bag|Someone who found a bag;Someone who sells bags;Someone who teaches swimming|LOST = אבד. מי שכתבה איבדה, לא מצאה.
rDetail|1|House cats sleep about fifteen hours a day. Lions sleep even more.|According to the text, lions…|sleep more than house cats|sleep fifteen hours a day;sleep less than house cats;sleep only at night|even more = אפילו יותר.
rInfer|1|Nadav is saving money for a new phone. He has 400 shekels, and the phone costs 900.|Nadav…|does not have enough money yet|can buy the phone today;needs 900 shekels more;already has a new phone|חסרים לו 500 שקל, לא 900.
rMain|1|Wear good shoes, start slowly, and drink water before you go out. After a few weeks, running will feel much easier.|The text gives advice about…|how to start running|how to buy shoes;how much to drink;how to walk slowly|נעליים, קצב ומים הם רק פרטים. הנושא: להתחיל לרוץ.
rDetail|1|Lunch is at one o'clock. Please wash your hands and sit down five minutes before.|When should people sit down?|At 12:55|At 1:00;At 1:05;At 12:05|חמש דקות לפני 13:00.
rInfer|2|Gil used to take the train to work, but since he moved, he can walk there in five minutes.|Gil…|now lives close to his work|takes the train every day;moved to a different job;lives far from his work|used to = בעבר, וכבר לא. moved = עבר דירה, ועכשיו זה חמש דקות הליכה.
rMain|2|More and more children spend hours in front of screens and hardly ever play outside. Doctors say that because of this, many of them are not active enough.|What problem does the text describe?|Children do not move enough|Children play outside too much;Doctors spend hours at screens;There are not enough screens|hardly ever = כמעט אף פעם. not active enough = לא זזים מספיק.
rDetail|2|The concert was supposed to start at eight, but the singer's flight was late, so it began an hour and a half later.|When did the concert begin?|At 9:30|At 8:00;At 8:30;At 9:00|was supposed to = היה אמור. 8:00 ועוד שעה וחצי.
rInfer|2|Although Roni had studied for only one day, she got the highest grade in the class.|Roni's grade was probably…|better than people expected|the lowest in the class;the result of long weeks of study;not as good as her friends' grades|Although = למרות ש. יום אחד של לימוד והציון הכי גבוה = הפתעה לטובה.
rPurpose|2|Dear customers, our store will be closed next week because we are building a new entrance. We will open again on Sunday, June 7.|The purpose of this notice is to…|explain why the store will be closed|invite customers to a new store;ask customers to help build;say that the store is closing forever|because = הסיבה לסגירה. We will open again: זה לא לתמיד.
rDetail|2|Unlike most birds, penguins cannot fly. They use their wings to swim, and they can stay under water for several minutes.|Penguins use their wings to…|move in the water|fly short distances;keep warm at night;breathe under water|to swim = move in the water. אותו רעיון במילים אחרות.
rInfer|2|Everyone in the office knew when Dov had arrived, because they could hear his laugh from the parking lot.|Dov probably…|laughs very loudly|arrives late to work;works in the parking lot;does not like his office|שומעים את הצחוק מהחניה, כלומר הוא צוחק חזק.
rMain|2|Learning to cook saves money and helps you eat healthier food. It can also be a lot of fun with friends.|The text is mainly about…|the advantages of cooking|the price of healthy food;how to make new friends;dishes that are easy to make|חיסכון, בריאות וכיף: שלושה יתרונות (advantages) של בישול.
rDetail|2|The museum is free for children under twelve. Students pay half price, and everyone else pays 40 shekels.|How much does a university student pay?|20 shekels|12 shekels;40 shekels;Nothing|half price = חצי מ־40.
rPurpose|2|My brother says he hates football. Yet every Saturday he sits next to me and watches the whole game.|Why does the writer use the word "Yet"?|To show a contrast|To give a reason;To add an example;To describe a time|Yet בתחילת משפט = ובכל זאת. הוא אומר דבר אחד ועושה אחר.
rInfer|2|The bakery is so popular that by ten in the morning there is usually no bread left.|If you want bread from this bakery, you should…|come early|come in the evening;bake it yourself;order a cake|by ten = עד עשר כבר לא נשאר. לכן באים מוקדם.
rDetail|2|Shoshana was born in Morocco, grew up in France, and moved to Israel when she was twenty.|Where did Shoshana spend most of her childhood?|In France|In Morocco;In Israel;The text does not say|grew up = גדלה.
rMain|2|Some people think that chess is boring. In fact, players have to plan, solve problems and stay calm when things go wrong.|What does the writer think about chess?|It teaches useful skills|It is a boring game;It makes people angry;It is too hard for most people|Some people think = דעה של אחרים. In fact = והאמת היא, ומכאן דעת הכותב.
rInfer|2|Amit looked at the bill, then at his wallet, and asked his friend if he could pay him back tomorrow.|What can we understand about Amit?|He did not have enough money|He forgot to order food;He wanted to pay for his friend;He lost his wallet|pay back = להחזיר כסף. הוא לווה מהחבר כי לא היה לו מספיק.
rDetail|2|The new park has a playground, a running path and a small lake. Dogs are welcome, but swimming is not allowed.|What can you NOT do in the park?|Swim in the lake|Run on the path;Walk with a dog;Play with children|NOT: מחפשים את מה שאסור. swimming is not allowed.
rPurpose|2|Bring a hat, two bottles of water and a sandwich. We will meet at the school gate at seven and come back in the afternoon.|This message was probably written for…|students before a trip|parents before a meeting;workers in a sandwich shop;a class before an exam|כובע, מים ופגישה בשער = טיול.
rInfer|2|Noga was about to leave the house when she remembered that it was Saturday. She smiled and went back to bed.|Noga…|had thought it was a school day|was late for school;felt too sick to leave;forgot where she was going|was about to = עמדה לצאת. היא שכחה ששבת.
rDetail|2|Bats are not blind, as many people believe. They can see, but at night they mostly use sound to find their way.|At night, bats mostly use…|their hearing|their eyes;light from the moon;their sense of smell|sound = קול, ולכן שמיעה (hearing).
rMain|2|When the elevator broke, the people in the building started using the stairs. A month later, neighbors who had never spoken knew each other's names.|What happened because the elevator broke?|The neighbors became friendlier|People left the building;The neighbors had a fight;Nobody used the stairs|קודם לא דיברו, ואחרי חודש הכירו בשמות.
rInfer|2|"If I had known it was your birthday, I would have brought you a present," said Tal.|Tal…|did not bring a present|brought a birthday present;knew about the birthday;did not like the present|If I had known, I would have = לא ידעתי, ולכן לא הבאתי.
rDetail|2|It took Einav three months to write her first story, but the second one took her only two weeks.|Einav's second story…|was finished faster than the first|took three months to write;was shorter than the first story;was better than the first|כתוב רק כמה זמן זה לקח. על האורך ועל האיכות לא כתוב כלום.
rPurpose|2|A good night's sleep is like charging a phone. Without it, nothing works well the next day.|Why does the writer mention a phone?|To explain why sleep is important|To warn people about phones;To say that phones disturb sleep;To help people choose a phone|הטלפון הוא רק השוואה (like). הנושא הוא שינה.
rInfer|2|Only four of the thirty students in the class had ever been on a plane.|Most of the students…|had never flown|had flown four times;were afraid of flying;were on a plane|4 מתוך 30 כן טסו, ולכן הרוב לא.
rMain|2|Many towns have turned old train tracks into bicycle paths. The paths are flat and quiet, and families use them all year.|What is the text about?|A new use for old train tracks|Why trains are quiet;A bicycle race for families;Building new train tracks|turned into = הפכו ל. מסילות ישנות קיבלו שימוש חדש.
rDetail|2|Sugar gives us energy quickly, but the feeling does not last. Nuts and fruit keep us full for longer.|According to the text, nuts and fruit…|help us stay full longer|give us energy more quickly;make us feel tired;have more sugar than candy|keep us full for longer = שובע לאורך זמן. quickly כתוב על סוכר.
rInfer|2|The waiter brought the soup again, and this time it was hot.|What probably happened before?|The soup was served cold|The waiter spilled the soup;The soup was too hot;The soup was forgotten|again + this time it was hot = בפעם הקודמת הוא לא היה חם.
rPurpose|2|Do you love animals but have only one free hour a week? The shelter needs people to walk dogs. Call us today!|The writer wants people to…|volunteer at the shelter|buy a dog from the shelter;walk for an hour every day;give money to the shelter|needs people to walk dogs = מחפשים מתנדבים. כסף לא מוזכר.
rDetail|2|Before 1990, the village had only one shop. Today there are twelve, and a new shopping center is being built.|The shopping center…|is not finished yet|was built before 1990;has twelve shops;replaced the only shop|is being built = נבנה עכשיו.
rMain|2|Some parents pay their children for good grades. Teachers worry that these children will stop learning when the money stops.|What are the teachers worried about?|Children will learn only for money|Parents will stop paying teachers;Children will spend all the money;Good grades cost too much|stop learning when the money stops = לומדים רק בשביל הכסף.
rInfer|2|Hila sat by the window and checked the clock every two minutes.|Hila was probably…|waiting for someone|fixing the clock;cleaning the window;falling asleep|בודקת שעון ומסתכלת מהחלון = מחכה.
rDetail|2|There are three brothers. Ido is taller than Barak, but Shay is the tallest.|Who is the shortest brother?|Barak|Ido;Shay;The text does not say|שי הכי גבוה, ועידו גבוה מברק. נשאר ברק.
rPurpose|2|Some people think that a computer never makes mistakes. Last week, a bank's computer sent the same letter to one woman 600 times.|Why does the writer tell us about the letter?|To show that computers can be wrong|To explain how banks send letters;To complain about slow mail;To show that computers work fast|הדוגמה סותרת את הדעה שבמשפט הראשון.
rInfer|2|The teacher said, "I would like to see fewer phones and more hands in the air."|The teacher wants the students to…|take part in the lesson|call the teacher after class;take pictures in class;leave the classroom|hands in the air = להצביע, כלומר להשתתף.
rDetail|2|In ancient times, people could not keep food cold. They used salt to keep meat fresh, so salt was worth a lot of money.|In ancient times, salt was expensive because…|it helped keep food fresh|it made food cold;people had no meat;it was hard to cook with|so = ולכן. הסיבה כתובה לפניו: שמר על הבשר טרי.
rMain|2|At first, Ella hated the rain in London. Then she bought good boots and a warm coat, and now she walks every day, whatever the weather.|What changed?|Ella got used to the weather|The rain in London stopped;Ella moved to another city;Ella stopped walking|whatever the weather = לא משנה מה מזג האוויר. got used to = התרגלה.
rInfer|2|The dog followed the boy all the way to school, so the teacher called its owner.|Who did the teacher call?|The owner of the dog|The boy's parents;The owner of the school;Another teacher|its = של הכלב. על הילד היה כתוב his.
rInfer|3|The new manager spoke little in her first month, but she wrote down everything the workers told her. By the second month, half of their ideas had become company rules.|The manager…|took the workers' ideas seriously|did not know what to say;refused to change the rules;wrote the rules by herself|היא רשמה הכול, וחצי מהרעיונות הפכו לכללים.
rMain|3|People expected paper books to disappear when e-books arrived. Instead, after a few years of fast growth, sales of e-books slowed down, while most readers went on buying paper.|What does the text say about paper books?|They are still popular|They have almost disappeared;They are cheaper than e-books;Their sales slowed down|Instead = אבל במקום זה. slowed down כתוב על e-books, לא על ספרי נייר.
rDetail|3|Olive trees grow slowly, need little water and can live for hundreds of years. However, they do not survive very cold winters.|Which sentence about olive trees is NOT correct?|They can grow in any climate|They can live for a very long time;They do not grow quickly;They do not need much water|NOT: מחפשים את הלא נכון. בחורף קר מאוד הם לא שורדים, ולכן לא בכל אקלים.
rPurpose|3|People often say that they do not have time to read. The same people spend, on average, more than two hours a day on social media.|The writer mentions social media in order to…|suggest that people do have time to read|recommend reading on social media;explain why people stopped reading;show that people read faster today|אם יש שעתיים לרשתות, יש גם זמן לקרוא.
rInfer|3|If the driver had not noticed the child, the evening would have ended very differently.|What do we learn from the sentence?|The driver saw the child in time|The driver hit the child;The child was driving;The driver did not see the child|If ... had not noticed = תנאי שלא קרה. בפועל הנהג כן ראה.
rDetail|3|The study followed 500 teenagers for three years. Those who ate breakfast did slightly better in school, but the researchers could not say that breakfast was the reason.|The researchers…|were not sure what caused the difference|proved that breakfast improves grades;told teenagers to skip breakfast;found no difference between the groups|היה הבדל קטן, אבל could not say that breakfast was the reason.
rMain|3|Tourists bring money and jobs to small islands. They also leave behind tons of garbage and use water that the local people need.|The text shows that tourism…|has both good and bad sides|should be stopped on islands;helps only the tourists;solves the water problem|משפט אחד יתרון, משפט אחד חיסרון.
rInfer|3|Uri read the letter twice, folded it carefully and put it in the drawer where he kept his grandfather's watch.|The letter was probably…|important to Uri|hard to understand;written by mistake;about a broken watch|הוא שמר אותו בזהירות ליד השעון של סבא.
rPurpose|3|"Buy one, get one free" sounds like a gift. But many people pay for something they did not need in the first place.|The writer is trying to…|warn readers about a sales trick|advertise a special offer;explain how to choose a gift;complain about free things|But הופך את הכיוון: זה נשמע כמו מתנה, ובעצם זו מלכודת.
rDetail|3|Unlike her sister, who became famous in one night, Lena spent ten years singing in small clubs before anyone knew her name.|Lena's success…|came slowly|came before her sister's;happened in one night;ended after ten years|Unlike = בניגוד ל. in one night כתוב על האחות.
rInfer|3|The sign on the door said "Back in five minutes." The coffee next to it was already cold, and there was dust on the sign.|What can we understand?|The owner left a long time ago|The shop has just opened;The owner is making coffee;The owner will be back very soon|קפה קר ואבק = עבר הרבה יותר מחמש דקות.
rDetail|3|When the city made buses free, the number of passengers doubled. Traffic, however, stayed the same, because most of the new passengers used to walk.|Why did the traffic stay the same?|The new passengers had not used cars before|The buses were too expensive;People preferred to drive;There were not enough buses|used to walk = קודם הלכו ברגל, ולכן לא ירדו מכוניות מהכביש.
rPurpose|3|The octopus may be the smartest animal in the sea. It can open jars, escape from tanks and even recognize people.|Why does the writer mention jars?|To give an example of how clever it is|To explain what it likes to eat;To describe the place where it lives;To show that it can be dangerous|פתיחת צנצנת היא דוגמה לחוכמה שבמשפט הראשון.
rInfer|3|The instructions were so vague that each of us built something different.|The word "vague" probably means…|not clear|very long;easy to follow;written by hand|כל אחד בנה משהו אחר, כלומר ההוראות לא היו ברורות.
rInfer|3|After walking in the desert for hours, we were parched and finished all our water in a minute.|The word "parched" probably means…|very thirsty|very lost;very cold;very careful|מדבר, שעות הליכה וסיימו את המים בדקה = צמאים מאוד.
rDetail|3|Most of the volunteers were students. Of the rest, nearly all were retired teachers, and only two people had other jobs.|Who were most of the other volunteers?|Retired teachers|People without jobs;Students' parents;Young teachers|the rest = השאר. nearly all = כמעט כולם.
rMain|3|It is easy to blame farmers for using too much water. But they grow the food that we buy, and we throw away about a third of it.|The writer's main point is that…|buyers also share the blame|farmers do not use much water;food is too expensive;farmers throw away food|But we = גם אנחנו אחראים. blame = אשמה.
rInfer|3|By the time the second advertisement appeared, not one ticket was left.|The second advertisement was…|not necessary|for a different show;very successful;shown before the first one|not one ticket was left = הכול כבר נמכר לפניה.
rDetail|3|The bridge was planned to take two years. It was completed in eighteen months, even though floods stopped the work for a few weeks.|The bridge was finished…|six months early|two years late;a few weeks late;before the floods|18 חודשים במקום 24.
rPurpose|3|Critics said the school garden was a waste of time. Last week, its students won first prize in the national science competition.|Why does the writer mention the prize?|To show that the critics were wrong|To invite readers to a competition;To explain what grows in the garden;To show that science is a waste of time|הפרס סותר את waste of time.
rInfer|4|Few people would have predicted that the quiet boy in the last row would one day speak to thousands.|What do we learn about the boy?|He surprised people later in life|People expected him to be famous;He spoke a lot in class;He was afraid to speak all his life|Few people = כמעט אף אחד לא חזה את זה.
rMain|4|We tend to remember one criticism and forget ten compliments. This habit once kept people alive, since missing a danger cost them more than missing good news.|According to the text, why do we remember criticism?|It once helped people survive|Compliments are usually false;It is said more loudly;Good news is less common|kept people alive = עזר להם לשרוד (survive).
rDetail|4|The museum neither confirmed nor denied the report that the painting was a copy.|The museum…|gave no clear answer|said the painting was a copy;sold the painting;said the report was false|neither ... nor = לא זה ולא זה.
rPurpose|4|The mayor praised the new stadium at length. He did not mention that it had cost twice as much as planned.|The writer adds the second sentence in order to…|criticize the mayor|praise the stadium;explain how stadiums are built;show that the stadium was cheap|הכותב מגלה מה ראש העיר השמיט, וזו ביקורת.
rPurpose|1|Dear Grandma, thank you for the beautiful sweater. It is warm, and blue is my favorite color. Love, Ella|Ella wrote this letter to…|thank her grandmother|ask for a new sweater;tell her grandmother about the weather;send her grandmother a present|thank you for = תודה על. היא כבר קיבלה את הסוודר.
rPurpose|1|The swimming pool is closed today. Please come back tomorrow at nine.|The purpose of the sign is to…|tell people that they cannot swim today|sell tickets to the pool;ask people to swim more quietly;teach people how to swim at the pool|closed today = סגור היום.
rPurpose|1|Hi Tom, my bus is late. Please start the movie without me. I will be there in twenty minutes.|The writer wants Tom to…|begin the movie|wait for the bus;come in twenty minutes;choose another movie|start without me = להתחיל בלעדיי. start = begin.
rMain|1|My uncle has a small farm. He wakes up at five, feeds the chickens, and then takes the eggs to the market.|What is the text about?|A farmer's morning|A farmer's holiday;How to cook eggs;The price of chickens|כל הפעולות הן מה שהדוד עושה בבוקר.
rMain|1|On Monday I lost my keys. On Tuesday I forgot my lunch. On Wednesday I missed the bus. I hope tomorrow will be better!|What is the text about?|A bad week|A long bus ride;A forgotten friend;A lost lunch box|שלוש צרות בשלושה ימים. כל אחת היא רק פרט.
rMain|1|There are many ways to say hello. In some countries people shake hands, and in others they bow or kiss.|The text is about…|different ways to greet people|people who do not like to talk;countries that are far away;how to learn a new language|greet = לברך לשלום. handshake, bow, kiss הן דוגמאות.
rPurpose|2|Are you tired of waiting in line at the supermarket? Order from us before noon, and your food will be at your door by evening.|The text was written to…|advertise a delivery service|explain how to shop quickly;complain about a supermarket;invite people to a dinner|מציעים להזמין ולקבל עד הבית = פרסומת למשלוחים.
rPurpose|2|I waited forty minutes for my pizza, and it arrived cold. When I called, nobody answered the phone. I will not order again.|Why did the customer write this?|To complain about the service|To order another pizza;To ask for the phone number;To recommend the restaurant|איחור, פיצה קרה ואין מענה = תלונה (complain).
rPurpose|2|Many people think that sharks attack humans all the time. In fact, more people are hurt every year by falling out of bed.|Why does the writer mention falling out of bed?|To show that shark attacks are rare|To explain how sharks sleep;To warn people about their beds;To show that sharks are very strong|ההשוואה מראה כמה זה נדיר (rare).
rPurpose|2|First, mix the flour and the eggs. Then add the milk slowly. If the mixture is too thick, add some water.|The text was written for someone who…|is preparing food|is buying food;is eating at a restaurant;is trying to eat less|flour, eggs, mix = מתכון.
rPurpose|2|My grandfather never went to school, but he read every newspaper from the first page to the last. "A day without a new word," he used to say, "is a lost day."|Why does the writer quote his grandfather?|To show how much he loved learning|To explain why he did not go to school;To show that he had a lot of free time;To say that newspapers are too long|מילה חדשה בכל יום = אהבה ללמידה.
rPurpose|2|Please remember: the test starts at 8:00, not at 8:30 as we wrote last week. We are sorry for the mistake.|The writer sent this message in order to…|correct a mistake|cancel the test;change the place of the test;wish the students good luck|we are sorry for the mistake = תיקון של השעה.
rMain|2|A smile costs nothing, but it can change someone's day. Studies show that people who are smiled at are more likely to help a stranger.|What does the text say about smiling?|It has a good effect on others|It is difficult for strangers;It costs more than people think;It makes people work faster|change someone's day ו־more likely to help = השפעה טובה.
rMain|2|In the past, people in the village knew the time by looking at the sun. Then a clock was built in the square. Now everyone looks at a phone, and the clock has stopped.|What does the text describe?|How telling the time has changed|How to repair an old clock;Why the village has no phones;Why the sun is important|שמש, שעון, טלפון: שלושה שלבים של אותו דבר.
rMain|2|You do not need a big yard to grow vegetables. Tomatoes, lettuce and herbs can grow in pots on a small balcony, if they get enough sun.|What is the main idea?|You can grow food in a small space|Vegetables need a big garden;Balconies are too hot for plants;Tomatoes grow faster than lettuce|do not need a big yard = גם במקום קטן.
rMain|2|Rivka is eighty-two. Last year she learned to use a computer, and this year she started a course in Italian. "I am too busy to be old," she laughs.|What is the text mainly about?|A woman who keeps learning|A teacher of computers;A trip to Italy;A woman who feels too old|מחשב, איטלקית, ובגיל 82: היא לא מפסיקה ללמוד.
rMain|2|Cars today are much safer than they were fifty years ago. They have better brakes and air bags. But no car can protect a driver who is looking at a phone.|What is the writer's message?|Drivers must still be careful|Old cars were safer;Phones make driving easier;Cars need more air bags|But מוביל למסר: גם רכב בטוח לא יעזור לנהג שלא מרוכז.
rDetail|2|The swimming lesson is on Sundays and Wednesdays, except in August, when it is only on Sundays.|How many lessons are there each week in August?|One|Two;Three;None|except in August = חוץ מאוגוסט. אז יש רק ביום ראשון.
rDetail|2|Shira wanted to buy the red shoes, but they were too small. The black ones were too expensive, so she left with the brown ones.|Which shoes did Shira buy?|The brown ones|The red ones;The black ones;She did not buy shoes|left with the brown ones = יצאה עם החומות.
rPurpose|3|Some cities have started to paint their roofs white. A dark roof can reach seventy degrees on a summer day, while a white one stays much cooler.|Why does the writer give the temperature of a dark roof?|To explain why roofs are painted white|To show that summers are getting shorter;To say that dark roofs are cheaper;To warn people not to climb on roofs|המספר מסביר את הסיבה: גג כהה מתחמם מאוד.
rPurpose|3|You would not leave your front door open all night. Yet many people use "123456" as their password.|Why does the writer mention a front door?|To compare it to a weak password|To give advice about locks;To describe a robbery at night;To explain how doors are opened|השוואה: סיסמה חלשה היא כמו דלת פתוחה.
rPurpose|3|The new law sounds perfect on paper. So did the last one, and the one before it.|The writer probably wants to say that…|the new law may not work|the law was written on paper;the last law was perfect;there are not enough laws|So did the last one = גם הקודם נשמע מושלם, והכוונה שהוא לא עבד.
rMain|3|Children who grow up with two languages sometimes start speaking a little later. By the age of five, however, most of them have caught up, and they find it easier to learn a third language.|What does the text say about two languages?|The delay is short and there is a benefit|Children should learn one language first;Most children never catch up;A third language is too difficult|a little later = עיכוב קטן. caught up = השלימו את הפער, ויש גם יתרון.
rMain|3|The first cameras were so slow that people had to sit still for several minutes. This may be why nobody smiles in very old photographs.|What does the text explain?|Why people in old photos look serious|How to take a better photograph;Why people were unhappy in the past;Who invented the first camera|קשה לחייך כמה דקות בלי לזוז. לכן הם נראים רציניים.
`;

// קטע עם 3 שאלות: רמה|כותרת|קטע, ואחריו >סוג|שאלה|נכון|שלושה מסיחים|הסבר
const P = `
1|A New Neighbor|Last week, a new family moved into the apartment above ours. On the first evening, we heard a violin. My father was not happy, because he wakes up very early for work. The next day, a girl knocked on our door with a plate of cookies. "I'm Lia," she said. "I have a concert soon, so I must practice every day. What time is best for you?" Now she plays only in the afternoon, and my father opens the window to listen.
>rDetail|Why was the writer's father unhappy at first?|He gets up early in the morning|He does not like cookies;He had a concert soon;The new family was angry|he wakes up very early for work, והכינור נשמע בערב.
>rInfer|At the end, the father…|enjoys Lia's music|asks Lia to stop playing;moves to another apartment;closes the window|הוא פותח את החלון כדי להקשיב.
>rMain|What is the text about?|A problem solved in a friendly way|A family that sells homemade cookies;A father who learns to play the violin;A concert in a new apartment|הרעש היה בעיה, ושאלה מנומסת פתרה אותה.
1|The Wrong Bus|On my first day at the new school, I got on the wrong bus. When I saw the sea, I understood my mistake, because my school is far from the beach. The driver smiled and said, "Stay here. In ten minutes I drive back." He gave me half of his orange and told me about his own first day of work, when he drove to the wrong street. I arrived an hour late, but I was not sad.
>rInfer|How did the writer know it was the wrong bus?|The bus came to the beach|The driver told him;The bus was empty;He arrived an hour late|When I saw the sea, I understood my mistake.
>rDetail|What did the driver tell the writer?|He had also made a mistake|He did not like oranges;The school was closed;He was new at his job|גם הוא נסע לרחוב הלא נכון ביום הראשון שלו. זה היה בעבר, לא היום.
>rMain|What is the best title for the text?|A Mistake with a Happy End|How to Become a Bus Driver;A Class Trip to the Beach;The Driver Who Was Late|טעות באוטובוס, ובסוף I was not sad.
2|A Cold Night|Popsicles were invented by an eleven-year-old boy. In 1905, Frank Epperson mixed sweet powder with water in a cup and left it outside with the mixing stick still inside. That night was very cold. In the morning, Frank found that his drink had frozen around the stick. He pulled it out and tasted it. For years he made the frozen drink only for his friends. Eighteen years later, when he was already a father, he started selling it, and it quickly became a success.
>rInfer|The first popsicle was made…|by accident|by a famous cook;for a school project;in a factory|הוא שכח את הכוס בחוץ והיא קפאה. אף אחד לא תכנן את זה.
>rDetail|When did Frank begin to sell his invention?|When he was an adult|When he was eleven;On the next morning;Before he had children|Eighteen years later, when he was already a father.
>rDetail|Why did the drink become hard?|The night was very cold|He used too much powder;The stick was made of ice;He put it in a freezer|had frozen אחרי לילה קר.
2|The Glue That Did Not Work|In 1968, a scientist named Spencer Silver tried to make a very strong glue. Instead, he made a weak one. It held paper, but the paper could easily be pulled off again. For years nobody knew what to do with it. Then his coworker, Art Fry, had an idea. He sang in a choir, and the small papers that marked the songs in his book always fell out. He put some of the weak glue on them, and they stayed in place. Today, sticky notes are used in offices all over the world.
>rDetail|What was special about Silver's glue?|It did not hold paper strongly|It was the strongest glue in the world;It could mark songs;It was made of paper|weak = חלשה. אפשר להוריד את הנייר בקלות.
>rInfer|Art Fry used the glue because…|his papers kept falling out|he wanted to sell it to singers;his book was broken;Silver asked him to test it|always fell out: הסימניות נפלו מהספר.
>rMain|The main idea of the text is that…|a failure can become a success|strong glue is very hard to make;singers need better song books;offices today use too much paper|ניסיון שלא הצליח הפך למוצר שמשתמשים בו בכל העולם.
2|Lights on the Beach|Sea turtles lay their eggs in the sand at night. About two months later, the baby turtles come out and move toward the brightest place they can see. For thousands of years, that place was the sea, which shines under the moon and stars. Today, however, hotels and streets near the beach are brighter than the water. Many baby turtles walk the wrong way and never reach the sea. In some towns, people now turn off the lights near the beach during the summer months.
>rDetail|How do baby turtles find the sea?|They go toward the light|They follow their mothers;They listen to the water;They walk on the street|move toward the brightest place.
>rInfer|Why do some towns turn off their lights?|To help the turtles reach the water|To save money in the summer;To help people see the stars;To keep turtles away from the sea|אורות העיר מבלבלים את הצבים.
>rMain|What problem does the text describe?|City lights confuse baby turtles|Turtles lay too many eggs on the beach;Hotels are too close to each other;The sea is no longer safe for people|אור העיר חזק יותר מהים, והצבים הולכים לכיוון הלא נכון.
2|Reading with Fingers|Louis Braille was born in France in 1809. When he was three years old, he hurt his eye while playing with one of his father's tools, and soon he became blind. At his school in Paris there were only a few books for blind students, and they were large and very slow to read. When Louis was twelve, he heard about a code of raised dots that soldiers could read in the dark. He spent three years making it simpler. Today, blind people all over the world read with his system.
>rDetail|Why did Braille become blind?|He had an accident as a child|He was born blind;He was a soldier;He read too much in the dark|he hurt his eye while playing. הוא לא נולד עיוור.
>rInfer|The soldiers' code was useful for Braille because…|people could read it by touch|it was written in large books;it was made for blind students;it was printed in Paris|raised dots = נקודות בולטות, שקוראים באצבעות.
>rDetail|How old was Louis when he finished his system?|Fifteen|Three;Twelve;Nine|גיל 12 ועוד שלוש שנים.
2|The Tower Nobody Wanted|The Eiffel Tower was built for a world fair in Paris in 1889. Many famous artists hated it. They wrote an angry letter to a newspaper and called the tower ugly and useless. The plan was to let it stand for only twenty years and then take it down. But Gustave Eiffel wanted to save his tower, so he let scientists use it for experiments. When people discovered that it was an excellent place for sending radio messages, the city decided to keep it. Today, millions of people visit it every year.
>rDetail|Why did the city keep the tower?|It was useful for radio|The artists asked for it;It was too heavy to move;Eiffel paid the city|excellent place for sending radio messages, ואז the city decided to keep it.
>rInfer|The artists who wrote the letter…|wanted the tower to disappear|helped to plan the tower;worked for a newspaper;visited the tower every year|הם שנאו אותו וקראו לו מכוער וחסר תועלת.
>rPurpose|Why does the writer mention scientists?|To explain how the tower was saved|To show that the tower was ugly;To describe the world fair;To tell us who built the tower|so he let scientists use it: זו הדרך של אייפל להציל אותו.
2|A School Without Bells|Two years ago, a high school in the north stopped using its bell. The principal thought that the loud noise made students nervous. At first, teachers were afraid that everyone would be late. In the first week, some students really did miss the beginning of their lessons. But after a month, almost everyone came on time, because students had learned to look at the clock. "The bell told us when to move," says Yarden, a student. "Now we decide."
>rDetail|Why did the principal stop the bell?|He thought it was stressful|The bell was broken;Students asked for quiet;Teachers did not hear it|made students nervous = מלחיץ (stressful).
>rInfer|Yarden thinks that the change made students…|more independent|more nervous;late for lessons;angry at the principal|Now we decide = עכשיו אנחנו מחליטים, כלומר עצמאיים.
>rMain|What happened in the end?|Students learned to manage their time|The school decided to bring the bell back;Most of the students still came late;Teachers bought a new clock for every class|אחרי חודש כמעט כולם הגיעו בזמן בלי צלצול.
2|The Last Orange|Two sisters were fighting over the last orange in the kitchen. Their mother cut it in half and gave each girl one part. The older sister ate the inside and threw away the peel. The younger sister used only the peel, for a cake, and threw away the rest. If someone had asked them why they wanted the orange, each girl could have had everything she needed. Teachers often use this story when they talk about solving arguments.
>rDetail|What did the younger sister need?|Only the peel|Half of the inside;The whole orange;A piece of cake|used only the peel. peel = קליפה.
>rInfer|What was the mother's mistake?|She did not ask any questions|She ate the orange;She gave one girl more;She baked a cake|If someone had asked them why: אף אחד לא שאל.
>rPurpose|Teachers use the story to show that…|we should ask what each side wants|sisters always fight over small things;it is best to cut things in half;the older child should choose first|הסיפור מלמד לשאול למה, לפני שמחלקים.
3|A Lucky Mistake|In September 1928, Alexander Fleming returned to his laboratory in London after a holiday. He had left some dishes with bacteria on his table, and one of them was now covered with mold. Most scientists would have thrown it away. Fleming, however, looked closely and saw that the bacteria near the mold had died. He understood that the mold was producing something that killed them, and he called it penicillin. It took more than ten years, and the work of other scientists, before it became a medicine. Since then, it has saved millions of lives.
>rDetail|What did Fleming notice about the dish?|Bacteria close to the mold had died|The mold had disappeared;Someone had cleaned it;The bacteria had killed the mold|the bacteria near the mold had died. לא להפוך את הסדר.
>rInfer|The text suggests that Fleming was…|a careful observer|a very clean worker;the only person who made the medicine;disappointed by his holiday|looked closely: הוא שם לב למה שאחרים היו זורקים.
>rDetail|Which sentence is NOT true according to the text?|Penicillin was sold as a medicine in 1928|Other scientists worked on penicillin;Fleming worked in London;Penicillin has helped many people|It took more than ten years עד שזה הפך לתרופה.
3|Alone over the Ocean|In May 1932, Amelia Earhart climbed into a small red plane in Newfoundland, which is now part of Canada, and flew east. She wanted to be the first woman to cross the Atlantic Ocean alone. During the night, ice formed on the wings, and one of her instruments stopped working. She had planned to land in Paris, but because of the bad weather and a problem with the engine she came down in a field in Northern Ireland instead. A surprised farmer asked her, "Have you come far?" "From America," she answered.
>rDetail|Where did Earhart land?|In a field|In Paris;In Canada;On the ocean|came down in a field. פריז הייתה רק התוכנית.
>rInfer|The farmer was surprised because…|he did not expect a plane there|he knew Earhart very well;he was waiting for her in Paris;his field was covered with ice|מטוס שנוחת פתאום בשדה שלו.
>rMain|The text is mainly about…|a brave flight with an unexpected end|a farmer who wanted to become a pilot;how planes were built in the past;the bad weather in Northern Ireland|היא חצתה את האוקיינוס לבד, אבל עם תקלות ונחיתה במקום אחר.
3|Four Days a Week|A small company decided to try something unusual: its workers would work four days a week instead of five, for the same pay. The manager was worried that less work would be done. To save time, the workers made meetings shorter and stopped answering every message immediately. After six months, the company was producing as much as before, and fewer workers were sick. Still, not everyone was happy. Some workers said that the four days were now so full that there was no time to talk to each other.
>rDetail|What did the workers do to save time?|They had shorter meetings|They worked at night;They stopped all meetings;They talked more to each other|made meetings shorter. לא ביטלו אותן.
>rInfer|After six months, the manager's worry…|turned out to be wrong|became much bigger;was shared by all the workers;made the company close|as much as before: העבודה לא ירדה.
>rPurpose|Why does the writer add the last two sentences?|To show a disadvantage of the change|To prove that the whole plan failed;To explain why the company closed;To suggest working six days a week|Still, not everyone was happy = גם חיסרון, אבל לא כישלון.
3|One Thing at a Time|Many students are proud that they can study, listen to music and answer messages at the same time. Researchers say that the brain does not really work that way. When we think we are doing two things together, we are in fact switching quickly between them, and every switch costs time and attention. In one experiment, people who were interrupted by messages needed longer to finish a task and made more mistakes. The good news is that attention can be trained, for example by working without a phone for only twenty minutes at a time.
>rMain|The main idea of the text is that…|doing two things at once does not work well|students should never listen to any music;the brain can be trained to do many things together;people who study a lot make more mistakes|הקטע מסביר שהמוח רק מחליף מהר בין משימות, וזה עולה בזמן ובריכוז.
>rDetail|In the experiment, interrupted people…|worked more slowly|made fewer mistakes;finished the task early;switched off their phones|needed longer to finish.
>rInfer|The writer would probably advise a student to…|put the phone away while studying|study for many hours without a break;answer messages quickly;work on two subjects together|without a phone for twenty minutes.
3|Four-Legged Listeners|Some libraries offer an unusual service: children can read aloud to a dog. The idea is simple. Many children who find reading difficult are afraid that others will laugh at their mistakes. A dog does not laugh, correct or hurry anyone. It just lies there and listens. Librarians say that children who refused to read in class sometimes stay for half an hour with the dog. Nobody claims that dogs can teach reading. What they give the children is the courage to practice, and practice does the rest.
>rInfer|Why do some children prefer reading to a dog?|They do not feel judged|Dogs understand the stories;The books are easier;Teachers are not in the library|A dog does not laugh or correct: הילד לא מרגיש שבוחנים אותו.
>rDetail|According to the text, dogs…|do not teach children to read|correct children's mistakes;stay in the classroom;are afraid of children|Nobody claims that dogs can teach reading.
>rPurpose|In the last sentence, "practice does the rest" means that…|children improve because they read more|children should rest after reading;dogs need more practice;reading is not important|הכלב נותן אומץ, והתרגול הוא מה שמשפר.
1|Moving Day|Last Sunday, my family moved to a new house. My brother and I packed our books in small boxes, because books are very heavy. My mother wrote the name of the room on every box. When we arrived, the driver put all the boxes in the kitchen. It took us three hours to carry them to the right rooms. In the evening we were too tired to cook, so we ate pizza on the floor.
>rDetail|Why did the children use small boxes?|Books weigh a lot|They had no big boxes;The driver asked for them;The new house was small|because books are very heavy = שוקלים הרבה.
>rInfer|The names on the boxes helped the family to…|put each box in the right place|remember who packed each box;find the way to the new house;carry more boxes at one time|My mother wrote the name of the room on every box. כך ידעו לאן כל ארגז שייך.
>rDetail|What did the family do in the evening?|They ordered simple food|They cooked in the new kitchen;They went to a restaurant;They carried the boxes for three hours|we ate pizza on the floor, כי היו עייפים מכדי לבשל.
1|The School Play|Tamir was very nervous before the school play. He had only one sentence to say, but he practiced it every day in front of the mirror. On the big evening, he walked onto the stage, looked at all the people and forgot his sentence. Nobody spoke. Then he smiled and said, "I'm sorry, I forgot what to say." Everyone laughed, because they thought it was part of the play.
>rDetail|How did Tamir prepare for the play?|He said his sentence again and again|He learned many different sentences;He wrote the play by himself;He practiced with all his friends|he practiced it every day in front of the mirror.
>rInfer|The people in the audience did not know that Tamir…|had made a mistake|was in the play;had one sentence;was on the stage|they thought it was part of the play.
>rMain|What is the best title for the story?|A Funny Mistake on the Stage|The Longest Play in the School;How to Buy a Good Mirror;A Boy Who Never Speaks|forgot his sentence, ובסוף כולם צחקו.
1|A Message from the Coach|Hi everyone, tomorrow's training will not be at the school, because the gym is being painted. We will meet at the beach at five o'clock instead. Please bring a towel and a bottle of water. We will run on the sand for half an hour and then swim. If you do not know how to swim, tell me before we start. Parents can come at seven to take you home. See you tomorrow, Coach Dana
>rPurpose|Why did the coach write this message?|To tell the team about a change|To invite parents to swim;To cancel the training;To ask for help with painting|will not be at the school ... We will meet at the beach.
>rDetail|How long will the training take?|Two hours|Half an hour;One hour;Five hours|We will meet at the beach at five o'clock, והורים באים בשבע.
>rInfer|Who should speak to the coach before the training?|Someone who cannot swim|Someone who has no towel;Every parent;Everyone who can run|If you do not know how to swim, tell me before we start.
1|Grandpa's Garden|My grandfather is eighty years old, and he still works in his garden every morning. He grows tomatoes, onions and lemons. He never sells them. When a new neighbor arrives, he puts some vegetables in a basket and knocks on the door. "This is how I meet people," he says. Last winter he was ill for two weeks. Every day, a different neighbor came to water his plants.
>rDetail|What does Grandpa do with his vegetables?|He gives them away|He sells them at the market;He eats them all himself;He keeps them for winter|He never sells them ... puts some vegetables in a basket and knocks on the door.
>rInfer|Why did the neighbors water the plants?|They wanted to help Grandpa|He paid them to do it;They wanted his vegetables;It was very hot that winter|he was ill for two weeks. השכנים החזירו לו טובה.
>rMain|The story shows that Grandpa's garden…|helps him make friends|is too much work for him;makes a lot of money;is the biggest in the street|This is how I meet people.
1|The Broken Phone|Yesterday, Lior's phone fell into the water. She was afraid that all her photos were gone. Her cousin told her to put the phone in a bag of rice for one night. In the morning she turned it on, but nothing happened. Then she remembered something: two weeks ago, her father had copied all the photos to his computer. The phone was dead, but Lior was happy.
>rDetail|What was Lior worried about?|Losing her pictures|Buying a new phone;Telling her father;Waiting for one night|She was afraid that all her photos were gone.
>rInfer|Why was Lior happy in the end?|She still had her photos|The rice fixed the phone;Her father bought a phone;Her cousin gave her a phone|her father had copied all the photos to his computer.
>rDetail|Which sentence is NOT true?|The phone worked again in the morning|The phone fell into the water;The phone was in rice for a night;Lior's father has a computer|she turned it on, but nothing happened.
1|A Rainy Picnic|On Saturday morning the sky was blue, so we decided to have a picnic. We walked to the forest and opened our food. Five minutes later, it started to rain. We ran to an old stone house near the path. Inside, we found another family. They had hot tea but no food, and we had food but nothing hot to drink. We stayed there for two hours, and now we meet every month.
>rDetail|Why did the writer's family go into the stone house?|To stay dry|To eat with friends;To drink hot tea;To look for the path|it started to rain ... We ran to an old stone house.
>rInfer|The two families probably…|shared their food and tea|lived in the stone house;knew each other before;went home right away|They had hot tea but no food, and we had food but nothing hot to drink.
>rMain|What is the story about?|How bad weather led to a friendship|How to choose a good place for a picnic;Why people should not walk in a forest;An old house that nobody visits|now we meet every month.
2|A Walk with a Dog|In 1941, a Swiss engineer named George de Mestral went for a walk in the mountains with his dog. When they came home, small seeds were stuck to his trousers and to the dog's hair. He was curious, so he looked at the seeds under a microscope. He saw that each one was covered with tiny hooks. He thought that the same idea could be used to close clothes and bags. It took him more than ten years to make it work, and today his invention is used in shoes, in hospitals and even in space.
>rDetail|Why did the seeds stay on the dog?|They had small hooks|They were wet and cold;They were very heavy;The dog was dirty|each one was covered with tiny hooks.
>rInfer|The invention described in the text is used to…|join two things together|look at very small things;clean dirty shoes and clothes;grow plants in the mountains|the same idea could be used to close clothes and bags.
>rDetail|Which sentence is true according to the text?|It was not easy to develop the invention|He finished the invention on the same day;He went to the mountains to look for seeds;His dog was lost during the walk|It took him more than ten years to make it work.
2|The Race to the South Pole|In 1911, two groups wanted to be the first to reach the South Pole. The Norwegian group, led by Roald Amundsen, used dogs to pull its sleds. Amundsen had learned from people who lived in the Arctic how to dress and travel in the cold. The British group, led by Robert Scott, used ponies and machines, but the machines broke and the ponies could not live in the cold. The men had to pull the sleds themselves. When they finally arrived, they found a Norwegian flag. Amundsen had been there five weeks earlier.
>rDetail|What helped Amundsen's group?|Learning from people who knew the cold|Using machines that never broke down;Leaving five weeks after the British;Having the strongest ponies in Norway|Amundsen had learned from people who lived in the Arctic.
>rInfer|What did the flag tell Scott's group?|They had lost the race|They were in the wrong place;Help was on the way;They could use the dogs|Amundsen had been there five weeks earlier.
>rDetail|Why did Scott's men pull the sleds themselves?|Their other methods had failed|They wanted to stay warm;Their dogs had run away;The sleds were very light|the machines broke and the ponies could not live in the cold.
2|The Wrong Way|In July 1938, a pilot named Douglas Corrigan asked for permission to fly from New York to Ireland. The answer was no, because his plane was old and not safe enough. So he said that he would fly to California instead. He took off early in the morning, turned east, and disappeared into the clouds. Twenty-eight hours later he landed in Ireland. He explained that his compass was broken and that he had made a mistake. Few people believed him, but when he came home, thousands of people cheered for him in the streets.
>rDetail|Why was Corrigan not allowed to fly to Ireland?|His plane was not good enough|He had never flown a plane before;The weather over the sea was bad;His compass was not working|because his plane was old and not safe enough.
>rInfer|Most people thought that Corrigan…|had planned to fly to Ireland|was really lost;should not have come home;had never left New York|Few people believed him = כמעט אף אחד לא האמין לו.
>rMain|The text is mainly about a pilot who…|did what he was told not to do|saved an old plane from the sea;fixed his compass during a flight;was the first to reach California|asked for permission to fly ... The answer was no, ובכל זאת הגיע לאירלנד.
2|A Cold Father|Emperor penguins have their young in the middle of the Antarctic winter, when it can be sixty degrees below zero. The mother lays one egg and then goes back to the sea to find food. The father puts the egg on his feet, under a warm fold of skin, and stands there for about two months. During this time he eats nothing. To stay warm, thousands of fathers stand close together and take turns in the middle, where it is warmest. When the mothers return, the fathers are finally free to eat.
>rDetail|What does the mother do after she lays the egg?|She leaves to look for food|She keeps the egg warm;She stands with the fathers;She eats nothing for two months|goes back to the sea to find food.
>rInfer|Why do the fathers "take turns in the middle"?|So everyone gets a chance to be warm|So they can look for food together;To hide the eggs from the mothers;Because there is no space on the ice|in the middle, where it is warmest.
>rDetail|During the two months, the father…|does not eat|swims in the sea;builds a nest;moves the egg to the ice|During this time he eats nothing.
2|A Library without Books|In some cities there is a new kind of library. Instead of books, people borrow tools, tents, sewing machines and even musical instruments. The idea is simple: most of us use a drill for only a few minutes in our whole life, so why should every family buy one? Members pay a small amount every year and return each thing after a week. People save money and space at home, and less is thrown away. The only problem is summer, when everybody wants a tent at the same time.
>rMain|What is special about this library?|It lends things that people rarely need|It gives people old books for free;It is open only in the summer months;It teaches people how to fix tools|people borrow tools, tents, sewing machines.
>rPurpose|Why does the writer mention a drill?|To explain why borrowing makes sense|To teach people how to use tools;To show that tools are dangerous;To complain about the price of tools|most of us use a drill for only a few minutes in our whole life.
>rDetail|What is the difficulty with this library?|Many people want the same thing in summer|The members think the yearly price is high;People forget to return the books they took;There is not enough space for all the tools|everybody wants a tent at the same time.
2|Why Do We Yawn?|When one person in a room yawns, others often start yawning too. You may even yawn while you read this text. For a long time, people believed that we yawn because the body needs more air. But in one experiment, people who breathed extra oxygen yawned just as much as before. Another idea is that yawning cools the brain. Scientists still do not agree on the reason. They do know that we "catch" yawns more easily from family and friends than from strangers.
>rDetail|What did the oxygen experiment show?|Lack of air is not the reason|Extra oxygen stops people from yawning;People yawn more often at night;Yawning is bad for the brain|people who breathed extra oxygen yawned just as much as before.
>rInfer|From whom are you most likely to "catch" a yawn?|Your sister|A bus driver;A new teacher;A person on television|more easily from family and friends than from strangers.
>rMain|According to the text, the reason for yawning is…|not completely clear|too little sleep at night;a need for more air;a room that is too hot|Scientists still do not agree on the reason.
2|One Now or Two Later|In a famous experiment, children sat alone in a room with one marshmallow. They were told that they could eat it now, or wait fifteen minutes and get a second one. Some ate it immediately. Others covered their eyes, sang songs or turned their chairs around so that they could not see it. The children who waited were not necessarily stronger. They simply knew how to think about something else. Later studies showed that this skill can be taught, and that children wait longer when they trust the adult who made the promise.
>rDetail|How did some children manage to wait?|They turned their attention away|They ate something else first;They left the room for a while;They asked the adult for help|covered their eyes, sang songs or turned their chairs around.
>rInfer|A child who does not trust the adult will probably…|eat the marshmallow quickly|wait more than fifteen minutes;ask for a different room;sing songs to the adult|children wait longer when they trust the adult.
>rMain|What can we learn from the text?|Waiting is a skill that people can learn|Children should not eat sweets at all;Only strong children know how to wait;Adults do not always keep their promises|this skill can be taught.
2|Without Shoes|At the 1960 Olympic Games in Rome, few people had heard of Abebe Bikila, a runner from Ethiopia. The new shoes he received for the marathon hurt his feet, so he decided to run without shoes, as he often did at home. People laughed when they saw him at the start. Two hours and fifteen minutes later nobody was laughing: he had won the race and broken the world record. Four years later he won again, this time with shoes, only a few weeks after an operation.
>rDetail|Why did Bikila run without shoes?|The shoes were not comfortable|He had lost his shoes in Rome;He could not buy running shoes;It was a rule of the race|The new shoes ... hurt his feet.
>rInfer|Why did people laugh at the start?|They did not expect him to do well|They knew he would win;He told them a joke;He started too early|few people had heard of Abebe Bikila, ורץ בלי נעליים.
>rDetail|Which sentence about the second race is true?|He won it soon after an operation|He ran it without any shoes again;He stopped before the finish line;It took place in Rome in 1964|only a few weeks after an operation.
2|Money That Grew on Trees|Hundreds of years ago, people in Central America used cacao beans as money. Cacao is the plant from which chocolate is made. A few beans could buy a fruit, and a hundred beans could buy a small animal. The beans were easy to carry and to count. But they had one big disadvantage: after some time they became too old to use, so nobody could save them for many years. Some people even cheated. They filled empty beans with earth and sold them as real ones.
>rDetail|What was the problem with cacao money?|It did not last for many years|It was too heavy to carry;It was difficult to count;It tasted like earth|after some time they became too old to use.
>rInfer|People who filled beans with earth wanted to…|make fake money|grow more plants;make better chocolate;save their beans for later|Some people even cheated ... sold them as real ones.
>rMain|What is the text about?|A plant that was used as money|How chocolate is made today;The price of animals long ago;Why people like chocolate|people in Central America used cacao beans as money.
2|The Quiet Hour|Every Tuesday afternoon, a supermarket in our town turns off its music and makes the lights less bright. The workers speak quietly, and there are no announcements. The manager started this "quiet hour" after a mother told her that shopping was very difficult for her son, who has autism and cannot stand loud noise. At first, the manager was afraid that customers would find it strange. Instead, many of them now prefer to come at that time. "I did it for one boy," she says, "but it turned out that everyone needed it."
>rDetail|Why did the manager start the quiet hour?|To help a boy who suffers from noise|To save money on lights and music;To let the workers rest for an hour;To bring more children to the store|shopping was very difficult for her son, who ... cannot stand loud noise.
>rInfer|What surprised the manager?|Many customers liked the change|The mother stopped coming to the shop;The workers were not able to be quiet;The boy asked for louder music|many of them now prefer to come at that time.
>rDetail|During the quiet hour, the supermarket…|is less bright than usual|is closed to most customers;gives free food;makes many announcements|makes the lights less bright.
3|The Gorilla Nobody Saw|In a well-known experiment, people watched a short film of students passing a ball and were asked to count the passes. In the middle of the film, a person in a gorilla suit walked slowly among the players, stopped, and walked away. When the film ended, the researchers asked whether anyone had seen something unusual. About half of the people had not noticed the gorilla at all, and some refused to believe it had been there. The experiment shows that when we focus on one task, we may miss what is right in front of our eyes.
>rDetail|What were the people asked to do?|Count how often the ball was passed|Look for something unusual in the film;Pass the ball to the other players;Describe the clothes of the students|were asked to count the passes.
>rInfer|Why did many people not see the gorilla?|Their attention was somewhere else|It appeared for less than a second;The film was old and not very clear;They closed their eyes in the middle|when we focus on one task, we may miss what is right in front of our eyes.
>rInfer|The experiment could help explain why…|drivers should not use phones|people are afraid of gorillas;students enjoy ball games;films should be longer|we may miss what is right in front of our eyes: מי שמתרכז בטלפון מפספס את הכביש.
3|Half Awake|Dolphins live in the water, but they breathe air. If they slept as deeply as we do, they would drown. Their solution is surprising: only half of the brain sleeps at a time. The other half stays awake, reminds the dolphin to come up for air, and keeps one eye open to watch for sharks. After about two hours, the two halves change places. Some birds do the same during long flights. Humans cannot, although researchers have found that on our first night in a new place, one side of our brain sleeps less deeply than the other.
>rDetail|What would happen if a dolphin slept like a human?|It would not come up to breathe|It would swim faster than before;It would be able to see less;It would wake up after two hours|If they slept as deeply as we do, they would drown.
>rInfer|Why might we sleep badly on the first night in a hotel?|Part of our brain stays more alert|Hotel beds are often uncomfortable;We need more air than we do at home;Both sides of our brain are awake|one side of our brain sleeps less deeply than the other.
>rMain|The text mainly explains…|how some animals sleep and stay safe|why sharks often attack dolphins;how birds learn to fly at night;why humans need so much sleep|only half of the brain sleeps at a time.
3|The Reward That Failed|A story is told about a city that had too many snakes. The government offered money for every dead snake, and at first the plan seemed to work: people brought in hundreds of them. After a while, however, officials noticed that the number of snakes in the streets was not going down. Some people had started to raise snakes at home in order to collect the reward. When the government discovered this, it stopped paying. The people then set their snakes free, and the city had more snakes than before.
>rDetail|Why did people raise snakes?|To earn money from the government|To sell them to people in other cities;To protect their homes from thieves;To help the officials count them|in order to collect the reward.
>rInfer|What is the lesson of the story?|A solution can make a problem worse|Snakes are more useful than we think;Governments should always pay more;People are usually afraid of snakes|the city had more snakes than before.
>rPurpose|The writer uses the words "seemed to work" to show that…|the success was not real|the plan was very clever;the officials were tired;the snakes were not dangerous|at first the plan seemed to work ... After a while, however.
3|Medicine without Medicine|When doctors test a new medicine, they usually give some of the patients a pill that contains nothing but sugar. The patients do not know which pill they received. Strangely, many of those who take the sugar pill also feel better. This is called the placebo effect. It does not mean that they were only pretending to be ill. Expecting to feel better can cause real changes in the body, especially when the problem is pain. That is why a new medicine must do more than help patients: it must help them more than sugar does.
>rDetail|What do the patients not know?|Whether their pill is real|What illness they have;Who their doctor is;How many pills to take|do not know which pill they received.
>rInfer|Why do doctors give some patients a sugar pill?|To compare it with the new medicine|To save money on expensive medicine;To see which patients are pretending;To help them get well more quickly|it must help them more than sugar does.
>rDetail|According to the text, the placebo effect…|can cause real changes|works only on children;proves that patients lie;is stronger than any medicine|Expecting to feel better can cause real changes in the body.
`;

// השלמת משפט — בחירת המילה הנכונה (gWord): רמה|משפט|נכון|שלושה מסיחים|הסבר
const W = `
1|The bus was full, so we arrived ten minutes ___.|late|lately;latest;later than|late = באיחור. lately = לאחרונה, latest = הכי חדש.
1|Can you ___ me a pen, please? I forgot mine at home.|lend|borrow;take;return|lend = להשאיל למישהו. borrow = לקחת בהשאלה ממישהו.
1|She ___ her homework before dinner every day.|does|makes;works;gives|עושים שיעורים = do homework, לא make.
1|My mother is ___ a cake for the party.|making|doing;working;building|מכינים אוכל = make.
1|Please ___ the truth.|tell|say;speak;talk|צירוף קבוע: tell the truth.
1|This is my book, and that one is ___.|yours|your;you;you're|yours = שלך, בלי שם עצם אחריו.
1|Yesterday, we ___ a very good movie on television.|watched|looked;showed;listened|צופים בסרט = watch a movie.
1|We ___ the game 3–1. Everyone was happy.|won|beat;earned;lost|מנצחים במשחק = win. beat בא עם שם היריב.
2|I haven't seen Yoni ___. Is he all right?|lately|late;latest;later|lately = לאחרונה, והוא בא עם have / haven't + V3.
2|He worked very ___ and finished the project in a week.|hard|hardly;harder than;hardest|hard = קשה. hardly = כמעט שלא, והמשמעות הפוכה.
2|It was so dark that I could ___ see the road.|hardly|hard;harder;hardest|hardly = כמעט שלא.
2|Please ___ me to call the dentist tomorrow.|remind|remember;forget;memory|remind = להזכיר למישהו. remember = לזכור.
2|The lesson was so ___ that nobody looked at the clock.|interesting|interested;interest;interests|השיעור עצמו מעניין = ing. מי שמתעניין = ed.
2|We were very ___ after the long trip.|tired|tiring;tire;tires|מה שאנשים מרגישים = ed. tiring = מעייף.
2|The cat hurt ___ leg and could not walk.|its|it's;it;his own's|its = שלו. it's = it is.
2|My parents sold ___ old car last month.|their|there;they're;them|their = שלהם. there = שם, they're = they are.
2|This room is ___ enough for a baby to sleep in.|quiet|quite;quietly;quick|quiet = שקט. quite = די, למדי.
2|Be careful not to ___ your ticket.|lose|loose;lost;miss|lose = לאבד. loose = רפוי.
2|My grandfather ___ me how to swim when I was five.|taught|learned;studied;knew|teach = ללמד מישהו. learn = ללמוד.
2|The ___ of this jacket is too high for me.|price|prize;cost of;pay|price = מחיר. prize = פרס.
2|Can you give me some ___ about schools in the area?|information|informations;informing;inform|information לא נספר, ולכן אין לו s ברבים.
2|The baby is sleeping, so please speak ___.|quietly|quiet;quite;more quiet|איך מדברים (פועל) = quietly, עם ly.
2|I ___ my bus this morning, so I had to walk.|missed|lost;failed;forgot|לפספס אוטובוס = miss the bus.
2|She made an important ___ about her future.|decision|decide;decided;decisive|אחרי an important בא שם עצם: decision.
3|The new medicine was very ___. Most patients felt better in two days.|effective|effect;affect;effectively|אחרי was very בא שם תואר: effective = יעיל.
3|Lack of sleep can ___ your grades.|affect|effect;effective;affection|affect = להשפיע (פועל). effect = השפעה (שם עצם).
3|His ___ surprised everyone, because he had failed the test twice.|success|succeed;successful;successfully|אחרי His בא שם עצם: success.
3|She ___ solved the problem in five minutes.|successfully|successful;success;succeed|מתאר איך פתרה (פועל), ולכן ly.
3|My teacher gave me some good ___ before the exam.|advice|advise;advices;adviser|advice = עצה (שם עצם, בלי s). advise = לייעץ.
3|The meeting was so ___ that two people fell asleep.|boring|bored;bore;boredom|הפגישה משעממת = ing. האנשים משועממים = bored.
3|There is not enough ___ between the two teams.|cooperation|cooperate;cooperative;cooperated|אחרי enough כאן בא שם עצם: cooperation = שיתוף פעולה.
3|We need to ___ a solution before Sunday.|find|found;invent of;look|find a solution = למצוא פתרון. found הוא העבר.
3|The storm ___ a lot of damage to the houses.|caused|made;did it;became|צירוף קבוע: cause damage = לגרום נזק.
3|He speaks English ___, almost like a native speaker.|fluently|fluent;fluency;more fluent|מתאר איך הוא מדבר (פועל) = fluently.
4|The two reports are ___ different: they disagree on almost everything.|completely|complete;completed;completing|לפני שם תואר (different) בא תואר הפועל: completely.
4|Because of the ___ in prices, many families buy less meat.|rise|raise;raising of;rose|rise = עלייה. raise = להעלות משהו.
`;

// משפטים בסגנון הדוגמה הרשמית: שני משפטים, והזמן משתנה ביניהם. תת־נושא|רמה|משפט|נכון|מסיחים|הסבר
const S = `
gPast|1|Today Noa is eating at home. Yesterday, she ___ at a restaurant.|ate|eats;is eating;will eat|Yesterday = עבר פשוט: eat הופך ל־ate.
gFut|1|Last year we went to the north. Next summer, we ___ to the south.|will go|went;have gone;goes|Next summer = עתיד: will + פועל בסיס.
gPres|1|Yesterday it was cold. Right now, the sun ___.|is shining|shone;shine;was shining|Right now = קורה עכשיו: is + ing.
gPast|1|Tomorrow Dan will take the train. Last week, he ___ the bus.|took|takes;will take;is taking|Last week = עבר פשוט: take הופך ל־took.
gPres|2|On most days Maya ___ to school, but today she is taking the bus.|walks|walked;is walking;has walked|On most days = הרגל: הווה פשוט, ועם Maya מוסיפים s.
gPerf|2|Avi moved to Haifa in 2020. He ___ there ever since.|has lived|lives;lived;is living|ever since = מאז ועד היום: has + V3.
gPast|2|Every winter my cousins visit us, but last winter they ___ at home.|stayed|stay;are staying;have stayed|last winter = עבר פשוט: stayed.
gFut|2|The shop is closed now. It ___ again at four o'clock this afternoon.|will open|opened;has opened;open|מאוחר יותר היום = עתיד: will + open.
gPastCont|2|At noon the children were in the yard. They ___ when the rain started.|were playing|are playing;play;have played|פעולה שהייתה באמצע כשהגשם התחיל: were + ing.
gPerf|2|I read that book last year, but my brother ___ it yet.|hasn't read|didn't reads;doesn't read;won't reading|yet בסוף משפט שלילי: hasn't + V3.
gPast|3|He usually forgets birthdays, so everyone was surprised when he ___ flowers yesterday.|brought|brings;has brought;would bring|yesterday = עבר פשוט: bring הופך ל־brought.
gPerf|3|When I met Tamar in May, she ___ her driving test the week before.|had passed|has passed;passes;was passed|מה שקרה לפני דבר אחר בעבר: had + V3.
gFut|3|She is only ten now, but by the time she ___ school, everything will be different.|finishes|will finish;finished;has finish|אחרי by the time בעתיד בא הווה פשוט, לא will.
gPast|1|We usually buy bread here, but yesterday we ___ it at the market.|bought|buy;are buying;will buy|yesterday = עבר פשוט: buy הופך ל־bought.
gPres|1|My cousin lives in Haifa. He ___ to school by train every day.|goes|go;going;is go|every day = הרגל, ועם he מוסיפים es: goes.
gPres|1|___ your parents speak English?|Do|Does;Are;Is|שאלה בהווה פשוט: parents הם they, ולכן Do.
gPres|1|My brother ___ like fish. He never eats it.|doesn't|don't;isn't;hasn't|שלילה עם he בהווה פשוט: doesn't + פועל בסיס.
gPres|2|Why ___ the baby crying? Is she hungry?|is|does;do;are|crying = קורה עכשיו, ולכן is + ing.
gPres|2|The train ___ stop here on Saturdays, so take the bus.|doesn't|don't;isn't;aren't|train הוא it: doesn't + פועל בסיס.
gPast|1|Where ___ you buy this shirt last week?|did|do;were;are|last week = עבר. שאלה: did + פועל בסיס.
gPast|1|We ___ see the sign, so we got lost.|didn't|don't;weren't;aren't|got lost = עבר. שלילה בעבר: didn't + פועל בסיס.
gPast|2|What time did the film ___ last night?|start|started;starts;starting|אחרי did הפועל חוזר לבסיס. העבר כבר נמצא ב־did.
gPast|2|They ___ at home yesterday evening, so nobody opened the door.|weren't|wasn't;didn't;aren't|לפני at home בא be ולא did. they בעבר: weren't.
gPast|2|She ___ her glasses in the car and went back to get them.|left|leaves;leave;was left|went back = עבר, ולכן left.
gPastCont|1|I ___ in the shower when you called.|was singing|am singing;were singing;sing|פעולה שהייתה באמצע כשמשהו קרה: was + ing.
gPastCont|2|We ___ along the river when it began to snow.|were walking|walk;are walking;was walking|began = עבר. עם we זה were + ing.
gPastCont|2|What ___ the children doing when the teacher came in?|were|was;did;are|children = they, ובעבר: were + ing.
gPerf|2|Have you ever ___ a horse?|ridden|rode;ride;riding|Have + V3: ride, rode, ridden.
gPerf|2|My sister has ___ two books this month.|written|wrote;write;writing|has + V3: write, wrote, written.
gPerf|2|We haven't ___ dinner yet. Do you want to join us?|had|have;having;has|haven't + V3: have הופך ל־had.
gPerf|2|The bus has already ___. We have to walk.|left|leave;leaves;leaving|has already + V3: left.
gFut|1|I promise I ___ late tomorrow.|won't be|am not;wasn't;don't be|tomorrow + הבטחה: won't + be.
gFut|2|When Mom ___ home, we will eat dinner.|comes|will come;came;coming|אחרי when על העתיד בא הווה פשוט, לא will.
gFut|2|If you ___ the window, the room will get cold.|open|will open;opened;opening|בחלק של if בא הווה פשוט. ה־will נמצא בחלק השני.
gModal|1|You ___ be quiet in the library.|must|can to;are;have|must + פועל בסיס, בלי to.
gModal|2|He ___ drive because he is only fifteen.|can't|mustn't to;doesn't;isn't|אין לו אפשרות: can't + פועל בסיס.
gModal|2|It's very late. We ___ go home now.|should|should to;are;have|עצה: should + פועל בסיס, בלי to.
gRel|1|I have an uncle ___ speaks five languages.|who|which;where;whose|uncle = אדם, ולכן who.
gRel|2|She is the teacher ___ helped me the most.|who|which;whom;where|על אדם שעושה את הפעולה: who.
gPrep|2|We arrived ___ the station ten minutes early.|at|to;on;into|arrive at מקום מסוים. לא אומרים arrive to.
gPrep|2|They arrived ___ Paris in the evening.|in|to;at;on|arrive in עיר או ארץ, arrive at מקום מסוים.
gPrep|2|I spoke ___ my teacher about the test.|to|at;on;for|צירוף קבוע: speak to someone.
`;

// כרטיסיות: מילים שחוזרות בשאלות ובקטעים. קבוצה: מילה|פירוש|משפט
const K = {
  'שאלות קריאה': `
according to the text|לפי הקטע|According to the text, why did he leave?
mainly about|עוסק בעיקר ב|The text is mainly about sleep.
the purpose of|המטרה של|The purpose of the letter is to ask for help.
in order to|כדי ל|He called in order to say thank you.
suggest|לרמוז, להציע|The text suggests that she was angry.
mention|להזכיר, לציין|Why does the writer mention birds?
probably|כנראה|He was probably tired.
in fact|למעשה, האמת היא|People say it is easy. In fact, it is hard.
instead|במקום זה|The bus was late, so we walked instead.
unlike|בניגוד ל|Unlike his brother, he likes to read.
used to|היה רגיל ל (בעבר)|I used to live in Haifa.
hardly ever|כמעט אף פעם|She hardly ever eats meat.
even though|למרות ש|He came even though he was sick.
as a result|כתוצאה מכך|It rained. As a result, the game was cancelled.
advantage|יתרון|One advantage of the train is the price.
disadvantage|חיסרון|A disadvantage of the city is the noise.
true / not true|נכון / לא נכון (שים לב ל־NOT)|Which sentence is NOT true?
except|חוץ מ|Everyone came except Dan.`,
  'מילות קטעים': `
expect|לצפות (שיקרה)|We did not expect such a success.
allow|להרשות, לאפשר|Dogs are not allowed here.
discover|לגלות|Scientists discovered a new star.
invent|להמציא|Who invented the telephone?
improve|לשפר, להשתפר|My English is improving.
cause|לגרום ל|The storm caused damage.
prevent|למנוע|Washing hands prevents illness.
increase|לגדול, להגדיל|The price increased by ten percent.
continue|להמשיך|They continued walking.
decide|להחליט|She decided to stay.
realize|להבין פתאום|He realized that he was wrong.
notice|לשים לב|Did you notice the sign?
succeed|להצליח|If you practice, you will succeed.
research|מחקר|Research shows that sleep helps memory.
researcher|חוקר|The researchers followed 500 teenagers.
however|אולם, אבל|It was cold. However, we went out.
therefore|לכן|He was sick. Therefore, he stayed home.
while|בזמן ש, ואילו|I read while he slept.
several|כמה, אחדים|I called you several times.
almost|כמעט|It is almost ten o'clock.
enough|מספיק|We do not have enough time.
instead of|במקום|He walked instead of taking the bus.
whole|כולו, שלם|She read the whole book.
common|נפוץ|It is a common mistake.
useful|שימושי|This is a useful tool.
valuable|בעל ערך|The ring is very valuable.
nervous|לחוץ|I was nervous before the exam.
tool|כלי|A hammer is a tool.
medicine|תרופה|Take this medicine twice a day.
neighbor|שכן|Our neighbor has two dogs.
customer|לקוח|The shop has many customers.
volunteer|להתנדב, מתנדב|She volunteers at a hospital.
opinion|דעה|What is your opinion?
reason|סיבה|What was the reason?
purpose|מטרה|The purpose of the trip was to learn.
owner|בעלים|The owner of the shop is my uncle.
crowded|צפוף|The bus was crowded.
ancient|עתיק|They found an ancient coin.
quickly|במהירות|He finished quickly.
lately|לאחרונה|I haven't seen her lately.
hardly|כמעט שלא|I could hardly hear him.
supposed to|אמור ל|The train was supposed to leave at six.
get used to|להתרגל ל|You will get used to the noise.
give up|לוותר|Don't give up!
turn off|לכבות|Please turn off the lights.
find out|לגלות, לברר|I want to find out the truth.`,
};

const lines = (s) => s.trim().split('\n');
const opts = (ok, w) => [ok, ...w.split(';')];
export const EN_MINI = lines(M).map((l, i) => {
  const [type, lv, p, s, ok, w, e] = l.split('|');
  return { id: `t${101 + i}`, lv: Number(lv), t: '', p, q: [{ type, s, o: opts(ok, w), e }] };
});
export const EN_PASSAGES_3 = (() => {
  const out = [];
  for (const l of lines(P)) {
    if (l.startsWith('>')) { const [type, s, ok, w, e] = l.slice(1).split('|'); out[out.length - 1].q.push({ type, s, o: opts(ok, w), e }); }
    else { const [lv, t, p] = l.split('|'); out.push({ id: `p${601 + out.length}`, lv: Number(lv), t, p, q: [], til: true }); }
  }
  return out;
})();
export const EN_GRAMMAR_3 = [
  ...lines(W).map((l, i) => { const [lv, s, ok, w, e] = l.split('|'); return { id: `g${701 + i}`, sub: 'gWord', lv: Number(lv), s, o: opts(ok, w), e }; }),
  ...lines(S).map((l, i) => { const [sub, lv, s, ok, w, e] = l.split('|'); return { id: `g${801 + i}`, sub, lv: Number(lv), s, o: opts(ok, w), e }; }),
];
export const EN_CARDS_3 = Object.entries(K).flatMap(([cat, raw]) => lines(raw).map((l) => { const [w, m, s] = l.split('|'); return { cat, w, m, s }; }));

// תיקון שאלות ישנות. התשובה הנכונה נשארה אותה תשובה; מה שהשתנה:
// בקריאה — הנכונה הייתה כמעט תמיד הארוכה ביותר, והמסיחים לא היו קשורים לקטע. בדקדוק — מסיח שגם הוא נכון.
// מזהה|נכון|שלושה מסיחים
const FIX = `
p01.0|Daniel's Saturdays at the beach|A summer festival for dogs;Why Daniel moved to the sea;Daniel's friends and their children
p02.0|Teenagers need to sleep later|Teenagers are too lazy to wake up;American students get better grades;Schools should have fewer lessons
p03.0|A special place that is in danger|How to float in salty water;The longest river in the world;Farming near the Jordan River
p04.0|A trip that did not go as planned|A dangerous night in a cave;How to climb Mount Meron;A guide who got lost
p05.0|The right way to recycle|The price of plastic bottles;Prizes for clean cities;Why paper gets wet
p06.0|How ants work together|How ants choose a leader;Why ants leave their nest;What ants like to eat
p07.0|The value of short daily practice|The best songs for the guitar;Why long practice is important;A family that plays together
p08.0|A climb that succeeded through teamwork|A competition between two climbers;The dangers of oxygen tanks;Reporters who climbed Everest
p09.0|We need water in every season|Winter makes people thirsty;Hot weather causes headaches;Doctors drink more than others
p10.0|How libraries have changed|Why people stopped reading;Where to buy musical instruments;How to study for exams
p11.0|A discovery about animals and tools|A chimpanzee that lived with people;How termites build their homes;A new way to catch chimpanzees
p12.0|How Noam dealt with a problem|Why Noam's bus was late;What to wear to an interview;How Noam's father found a job
p13.0|Students who help older neighbors|A café for high school students;Elderly people who teach students;How to use a smartphone
p14.0|The benefits of sleeping well|How to study late at night;The best time for exercise;Why teenagers sleep so much
p15.2|A cat that was lost and found|A cake for a cat's birthday;A neighbor who lost his cat;A photo of a grocery store
p17.0|A move that turned out well|A boy who wanted to move back;How to join a basketball team;A difficult math class
p18.0|A small price changed people's habits|Cloth bags are cheaper than plastic;Supermarkets became more expensive;Fish are in danger from fishing
p19.0|Bees matter, and there are fewer of them|Honey is healthier than sugar;Farms need more chemicals;Insects eat a third of our food
p20.0|How volunteering changed Tamar|How to choose the right dog;The rules of an animal shelter;Why Tamar's school needs volunteers
p21.0|A school rule about phones|A school that bought new phones;Teachers who are angry at students;Games for the lunch break
p22.0|Learning from a mistake at work|How to make good coffee;A manager who fired a waiter;A busy summer for cafés
p23.0|The history and purpose of the wall|A wall that was built in one year;How tourists damage the wall;The way soldiers built houses
p24.0|How music can help us remember|Why children like to sing;Teachers who write songs;The history of the alphabet
p25.0|A way to grow food with little water|The problem of too much rain;Fruit that grows only in Israel;How pipes are made
p27.0|A pleasant weekend with family|A birthday party in the park;How to make apple cake;A trip to the grandparents' house
p28.0|What the ancient Olympics were like|How the modern Olympics began;Why Greece is famous for olives;The first woman to win a race
p29.0|Apps are helpful but not enough|Apps are better than teachers;Grammar is not important;Streaks make people stop learning
p30.0|A driver who cared about a passenger|A driver who wanted a new job;A woman who missed her bus;The bus routes in Haifa
p31.0|The hidden price of cheap clothes|How to save money on clothes;Where cotton is grown;Why new styles are popular
p32.0|How camels live in the desert|How to cross the desert;Why camels store water;The life of desert people
p33.0|The good and bad sides of volcanoes|How volcanoes are formed;A week without electricity;Why people are leaving Iceland
p34.2|What Gal eats for lunch|How Gal makes her lunch;Gal's trip on Friday;Why apples are healthy
p35.0|Becoming a runner step by step|A doctor who loves to run;Why running is dangerous;A group that runs every day
p501.0|How students created a garden|How to grow tomatoes at home;Why the library needed books;The best market in town
p503.2|Stay calm and in one place when lost|Never visit a museum with your class;Always run after your teacher;Do not look at rockets
p504.0|Sleep helps us remember|Exams keep students awake;The brain rests at night;Studying all night works best
p506.2|Working from Home: Good and Bad|Moving Back to the City;How to Climb a Mountain;Traffic in the Village
p507.0|The real cost of cheap clothes|How to open a clothing shop;Why shirts cost more than lunch;The history of cotton
p508.0|Too many choices can be a problem|Shoppers like to try new food;More options make us happy;People never regret a choice
p509.2|A bad plan that became a great night|A cheap hotel in Vienna;A group of angry musicians;A train that arrived late
p510.2|A boy and his dog|A dog that likes cats;A school for dogs;A dog that ran away
p01.2|did not mind the festival|decided to stay away from people;was one of the festival's musicians;left his dog at home that day
p02.2|schools should start later|students should wake up earlier;grades do not depend on sleep;teenagers need less sleep than adults
p03.2|The problem may get worse|The problem has already been solved;The sea will soon grow bigger;It is too late to help
p05.2|Prizes can help people recycle|Big cities recycle less;Families recycle only for money;Prizes cost cities too much
p06.2|a group can do a lot together|ants prefer to work alone;every group needs a leader;small animals cannot work hard
p07.2|Small daily steps lead to success|Busy people cannot learn music;Practice once a week is enough;Learning music is always painful
p08.2|Teamwork mattered more to them than fame|They did not remember the climb;They were angry at each other;They thought the reporters were rude
p10.2|Libraries offer them new services|Libraries do not allow phones;Libraries give them free books;They have stopped using phones
p17.2|Happier than before|Still very worried;Angry at his parents;Tired of basketball
p18.2|To show another benefit of the change|To describe a family holiday;To explain where bags are made;To compare Israel with other countries
p19.2|using fewer chemicals on farms|eating less fruit and vegetables;moving bees to other countries;building more farms
p20.2|It took him a long time to find a home|He was Tamar's dog from the start;He was a young and happy puppy;He was sick when Tamar met him
p21.2|Because students were against the rule at first|Because the teachers were angry;Because the breaks became shorter;Because nobody answered the questions
p26.2|help more students ride bikes|make the street busier;cost the mayor his job;stop cars from using the street
p30.2|Moshe did more than his job|Esther found a job as a driver;The company sent her a friend;Moshe was her old neighbor
p31.2|To show another hidden cost|To explain how T-shirts are made;To thank people for their work;To show that the clothes are good
p35.2|small steps can lead to big results|running is only for young people;walking is a waste of time;doctors give bad advice
p508.2|To support the main claim|To advertise a kind of jam;To show that shopping is fun;To explain how jam is made
g220|saw|has seen;see;was seen
g222|was eating|were eating;am eating;eat
g225|was washing|were washing;am washing;wash
g227|was shining|is shining;shines;has shone
g263|in|into;at;of
g269|across|between;among;during
g272|an|a;any;some
g576|an|a;some;any
g304|don't have to|must;has to;am going to
g604|don't have to|must;doesn't have to;aren't
g521|was watching|were watching;am watching;watch
p04.2|She can change plans quickly|She was afraid of the heavy rain;She did not know the area well;She wanted to cancel the trip
p12.2|He stayed calm and responsible|He wore expensive clothes;He had friends in the company;He arrived before everyone else
p13.2|the project is a success|the project needs more money;students are tired of the project;elderly people do not like visitors
p14.2|go to sleep at a normal hour|study until the sun comes up;drink coffee and stay awake;exercise late in the evening
p15.1|So people could help find her cat|So the owner could buy her cat;Because she worked in the store;To make the store look nicer
p16.2|continues from year to year|is open only in the summer;belongs to the parents;is the biggest in the city
p22.2|To help them feel less afraid|To make them laugh at Rina;To show that he is the best worker;To warn them that they may be fired
p24.2|To connect the topic to the reader|To check the reader's memory;To show that songs are boring;To ask the reader to sing a song
p27.2|is known for her cake|does not like apple cake;came to visit in the morning;went to the park with them
p28.2|less open to everyone|much larger and longer;held every single year;mainly for women and children
p29.2|To show how apps keep people practicing|To say that people practice too much;To explain a rule of English grammar;To describe a popular television show
p33.2|nature can affect places far away|Iceland has too many airports;ash clouds are good for flights;volcanoes are not really dangerous
p502.1|She cares about the children|She does not like her new job;She writes books for children;She lives inside the yellow bus
p502.2|To show an unusual way to "pay"|To explain how to write a story;To show that Miriam is often angry;To say that books are expensive
p503.1|He was easy to find there|He cried loudly for help;He built a model of a rocket;He found the exit by himself
p505.1|One animal can change a whole area|Wolves are dangerous to young trees;Deer are not important in nature;Parks should not have many animals
p505.2|To show that other animals gained too|To explain what the wolves eat;To describe the weather in the park;To compare the birds with the deer
p506.1|Mostly positive, but not completely|Very unhappy since he moved;He wants to go back to the office;He does not have a clear opinion
p01.1|On Saturday mornings|On Friday evenings;On Sundays with friends;Only in the summer
p08.1|The air at the top has little oxygen|They needed them for cooking;Reporters asked them to take them;The weather was colder than expected
p09.1|It becomes harder to concentrate|The person sleeps better at night;The body stops losing water;The person feels stronger
p10.1|Musical instruments|Language teachers;Mobile phones;Computer games
p20.1|Her school required it|She wanted to get a dog;Her family asked her to;She needed the money
p21.1|During the lunch break|During math class;Only after school;At any time they like
p22.1|How to hold a tray|How to make coffee;How to train workers;How to clean the floor
p24.1|When reading or solving problems|When memorizing long lists;When learning the alphabet;When singing with children
p25.1|Directly to the roots, in thin pipes|By spraying the whole field with water;By collecting rain in large pools;By flooding the field once a year
p28.1|A crown of olive leaves|A medal made of gold;A house in the city;A horse for racing
p29.1|Learning words and basic grammar|Having long conversations;Reaching a very high level;Writing stories in the language
p30.1|She had not taken the bus for days|She called and asked him for help;She forgot her bag on the bus;The bus company sent him there
`;
export const EN_FIX = Object.fromEntries(lines(FIX).map((l) => { const [id, ok, w] = l.split('|'); return [id, opts(ok, w)]; }));
// כפולים: נשארים בבנק כדי ששאלות שמורות ייפתחו, אבל לא נבחרים יותר
export const EN_RETIRED = new Set(['g609', 'g505', 'p504', 'p507', 'c506', 'c521', 'g568', 'g571', 'g592']);
