import type { Language } from '../lib/i18n.ts'

/** [muscles worked, three steps, the one thing to keep in mind] */
export type GuideText = [works: string, start: string, move: string, back: string, tip: string]

/** How to do each built-in exercise, by exercise id. Every exercise in exercises.ts needs one (tested). */
export const GUIDES: Record<string, Record<Language, GuideText>> = {
  // Bröst
  'lib-bankpress': {
    sv: ['Bröst, triceps och framsida axlar', 'Ligg med ögonen under stången, fötterna i golvet och skulderbladen ihopdragna.', 'Sänk stången kontrollerat till mitten av bröstet.', 'Pressa upp tills armarna är raka.', 'Använd säkerhetsstöd eller be någon passa när det blir tungt.'],
    en: ['Chest, triceps and front shoulders', 'Lie with your eyes under the bar, feet on the floor and shoulder blades pulled together.', 'Lower the bar under control to the middle of your chest.', 'Press up until your arms are straight.', 'Use safety bars or ask someone to spot you when it gets heavy.'],
  },
  'lib-lutande-bankpress': {
    sv: ['Övre bröst, framsida axlar och triceps', 'Ställ bänken i ungefär 30 graders lutning och dra ihop skulderbladen.', 'Sänk stången kontrollerat till övre delen av bröstet.', 'Pressa rakt upp tills armarna är raka.', 'Räkna med lägre vikt än i vanlig bänkpress, och använd säkerhetsstöd.'],
    en: ['Upper chest, front shoulders and triceps', 'Set the bench to about 30 degrees and pull your shoulder blades together.', 'Lower the bar under control to your upper chest.', 'Press straight up until your arms are straight.', 'Expect to use less weight than on a flat bench, and use safety bars.'],
  },
  'lib-nedatlutande-bankpress': {
    sv: ['Nedre bröst och triceps', 'Lås fast benen i bänken innan du tar stången.', 'Sänk stången kontrollerat till nedre delen av bröstet.', 'Pressa upp tills armarna är raka.', 'Ha någon som passar, det är svårt att ta sig loss själv.'],
    en: ['Lower chest and triceps', 'Lock your legs into the bench before you take the bar.', 'Lower the bar under control to your lower chest.', 'Press up until your arms are straight.', 'Have someone spot you, as it is hard to get free on your own.'],
  },
  'lib-hantelpress': {
    sv: ['Bröst, triceps och framsida axlar', 'Ligg på bänken med en hantel i varje hand ovanför bröstet.', 'Sänk hantlarna till sidan av bröstet, med armbågarna snett ner från axlarna.', 'Pressa upp tills armarna är raka.', 'Ta upp hantlarna från låren när du lägger dig, så slipper du lyfta dem från golvet.'],
    en: ['Chest, triceps and front shoulders', 'Lie on the bench with a dumbbell in each hand above your chest.', 'Lower the dumbbells to the sides of your chest, elbows angled down from the shoulders.', 'Press up until your arms are straight.', 'Rest the dumbbells on your thighs as you lie back, so you do not lift them from the floor.'],
  },
  'lib-lutande-hantelpress': {
    sv: ['Övre bröst, framsida axlar och triceps', 'Ställ bänken i ungefär 30 graders lutning och håll hantlarna ovanför bröstet.', 'Sänk dem kontrollerat till sidan av övre bröstet.', 'Pressa upp tills armarna är raka.', 'Lutar bänken för mycket tar axlarna över.'],
    en: ['Upper chest, front shoulders and triceps', 'Set the bench to about 30 degrees and hold the dumbbells above your chest.', 'Lower them under control to the sides of your upper chest.', 'Press up until your arms are straight.', 'If the bench is too steep, your shoulders take over.'],
  },
  'lib-hantelflyes': {
    sv: ['Bröst', 'Ligg på bänken med hantlarna ovanför bröstet och lätt böjda armbågar.', 'Sänk armarna ut åt sidorna i en båge tills det stramar i bröstet.', 'För ihop hantlarna samma väg, som en stor kram.', 'Börja lätt och gå inte djupare än vad som känns bra i axlarna.'],
    en: ['Chest', 'Lie on the bench with the dumbbells above your chest and elbows slightly bent.', 'Lower your arms out to the sides in an arc until you feel a stretch in your chest.', 'Bring the dumbbells together the same way, like a big hug.', 'Start light and go no deeper than feels good in your shoulders.'],
  },
  'lib-kabelflyes': {
    sv: ['Bröst', 'Stå mellan kablarna med ett handtag i varje hand och ena foten fram.', 'För ihop händerna framför bröstet med lätt böjda armbågar.', 'Släpp tillbaka långsamt tills det stramar i bröstet.', 'Håll samma vinkel i armbågarna hela tiden, annars blir det en press.'],
    en: ['Chest', 'Stand between the cables with a handle in each hand and one foot forward.', 'Bring your hands together in front of your chest with elbows slightly bent.', 'Let them back slowly until you feel a stretch in your chest.', 'Keep the same elbow angle throughout, or it turns into a press.'],
  },
  'lib-brostpress-i-maskin': {
    sv: ['Bröst, triceps och framsida axlar', 'Ställ in sätet så att handtagen är i höjd med mitten av bröstet.', 'Pressa fram tills armarna nästan är raka.', 'Släpp tillbaka långsamt utan att vikterna slår i.', 'Håll rygg och huvud mot ryggstödet och axlarna nere.'],
    en: ['Chest, triceps and front shoulders', 'Set the seat so the handles are level with the middle of your chest.', 'Press forward until your arms are almost straight.', 'Let it back slowly without the weights touching down.', 'Keep your back and head against the pad and your shoulders down.'],
  },
  'lib-pec-deck': {
    sv: ['Bröst', 'Ställ in sätet så att handtagen är i brösthöjd.', 'För ihop armarna framför dig och kläm åt med bröstet.', 'Släpp tillbaka långsamt tills det stramar lätt.', 'Håll ryggen mot stödet och låt inte axlarna åka fram.'],
    en: ['Chest', 'Set the seat so the handles are at chest height.', 'Bring your arms together in front of you and squeeze your chest.', 'Let them back slowly until you feel a light stretch.', 'Keep your back against the pad and do not let your shoulders roll forward.'],
  },
  'lib-armhavningar': {
    sv: ['Bröst, triceps, framsida axlar och mage', 'Stå på händer och tår med händerna lite bredare än axlarna.', 'Sänk kroppen tills bröstet nästan nuddar golvet.', 'Tryck dig upp tills armarna är raka.', 'Håll kroppen rak som en planka. För tungt? Sätt händerna på en bänk.'],
    en: ['Chest, triceps, front shoulders and abs', 'Get on your hands and toes, hands slightly wider than your shoulders.', 'Lower your body until your chest almost touches the floor.', 'Push up until your arms are straight.', 'Keep your body straight as a plank. Too hard? Put your hands on a bench.'],
  },
  'lib-armhavningar-pa-kna': {
    sv: ['Bröst, triceps och framsida axlar', 'Stå på händer och knän och flytta fram händerna tills kroppen är rak från knä till huvud.', 'Sänk bröstet mot golvet.', 'Tryck dig upp tills armarna är raka.', 'Låt höften följa med ner, så att du inte bara böjer på nacken.'],
    en: ['Chest, triceps and front shoulders', 'Get on your hands and knees and walk your hands forward until you are straight from knees to head.', 'Lower your chest towards the floor.', 'Push up until your arms are straight.', 'Let your hips come down too, so you are not just bending your neck.'],
  },
  'lib-hantelpress-pa-golvet': {
    sv: ['Bröst, triceps och framsida axlar', 'Ligg på golvet med böjda knän och hantlarna ovanför bröstet.', 'Sänk tills överarmarna nuddar golvet.', 'Pressa upp tills armarna är raka.', 'Sänk mjukt, så att armbågarna inte slår i golvet.'],
    en: ['Chest, triceps and front shoulders', 'Lie on the floor with bent knees and the dumbbells above your chest.', 'Lower until your upper arms touch the floor.', 'Press up until your arms are straight.', 'Lower gently so your elbows do not hit the floor.'],
  },
  'lib-dips': {
    sv: ['Bröst, triceps och framsida axlar', 'Håll dig uppe på räckena med raka armar.', 'Luta dig lite framåt och sänk dig tills överarmarna är ungefär vågräta.', 'Tryck dig upp tills armarna är raka.', 'Gå inte djupare än vad axlarna klarar. Maskin eller gummiband gör det lättare.'],
    en: ['Chest, triceps and front shoulders', 'Hold yourself up on the bars with straight arms.', 'Lean slightly forward and lower until your upper arms are about level.', 'Push up until your arms are straight.', 'Go no deeper than your shoulders can handle. A machine or band makes it easier.'],
  },
  // Rygg
  'lib-marklyft': {
    sv: ['Baksida lår, rumpa och rygg', 'Stå med stången över mitten av foten, böj dig ner och greppa strax utanför benen.', 'Spänn magen, håll ryggen rak och tryck ifrån med benen tills du står upp.', 'Skjut höften bakåt och sänk stången nära benen.', 'Rundas ryggen är det för tungt. Börja lätt och lär dig rörelsen först.'],
    en: ['Hamstrings, glutes and back', 'Stand with the bar over the middle of your feet, bend down and grip just outside your legs.', 'Brace your abs, keep your back straight and push with your legs until you stand up.', 'Push your hips back and lower the bar close to your legs.', 'If your back rounds, it is too heavy. Start light and learn the movement first.'],
  },
  'lib-skivstangsrodd': {
    sv: ['Övre rygg, lats och biceps', 'Håll stången och fäll fram överkroppen från höften, med rak rygg och lätt böjda knän.', 'Dra stången mot nedre delen av magen.', 'Sänk långsamt tills armarna är raka.', 'Håll överkroppen stilla. Måste du rycka är det för tungt.'],
    en: ['Upper back, lats and biceps', 'Hold the bar and lean forward from the hips, back straight and knees slightly bent.', 'Pull the bar towards your lower stomach.', 'Lower slowly until your arms are straight.', 'Keep your upper body still. If you have to jerk, it is too heavy.'],
  },
  'lib-pendlayrodd': {
    sv: ['Övre rygg, lats och biceps', 'Stå med stången på golvet och överkroppen nästan vågrät, med rak rygg.', 'Dra stången snabbt mot nedre delen av bröstet.', 'Sänk tillbaka till golvet och börja om från stillastående.', 'Håll överkroppen i samma vinkel genom hela lyftet.'],
    en: ['Upper back, lats and biceps', 'Stand with the bar on the floor and your upper body almost level, back straight.', 'Pull the bar quickly towards your lower chest.', 'Lower it back to the floor and start again from a dead stop.', 'Keep your upper body at the same angle through the whole lift.'],
  },
  'lib-t-bar-rodd': {
    sv: ['Övre rygg, lats och biceps', 'Stå över stången med lätt böjda knän, fäll fram från höften och håll ryggen rak.', 'Dra handtaget mot magen och kläm ihop skulderbladen.', 'Sänk långsamt tills armarna är raka.', 'Håll ryggen rak och undvik att gunga med överkroppen.'],
    en: ['Upper back, lats and biceps', 'Stand over the bar with knees slightly bent, lean forward from the hips and keep your back straight.', 'Pull the handle towards your stomach and squeeze your shoulder blades together.', 'Lower slowly until your arms are straight.', 'Keep your back straight and avoid swinging your upper body.'],
  },
  'lib-hantelrodd': {
    sv: ['Lats, övre rygg och biceps', 'Stöd ena handen på en bänk eller stol och håll ryggen rak, med hanteln i andra handen.', 'Dra hanteln mot höften med armbågen nära kroppen.', 'Sänk långsamt tills armen är rak. Byt sida när du är klar.', 'Vrid inte upp överkroppen för att få upp vikten.'],
    en: ['Lats, upper back and biceps', 'Support one hand on a bench or chair and keep your back straight, dumbbell in the other hand.', 'Pull the dumbbell towards your hip with your elbow close to your body.', 'Lower slowly until your arm is straight. Switch sides when you are done.', 'Do not twist your upper body to get the weight up.'],
  },
  'lib-chins': {
    sv: ['Lats och biceps', 'Häng i stången med handflatorna mot dig, ungefär axelbrett.', 'Dra dig upp tills hakan är över stången.', 'Sänk dig långsamt tills armarna är raka.', 'Klarar du inga än? Ta hjälp av ett gummiband eller gör bara den långsamma vägen ner.'],
    en: ['Lats and biceps', 'Hang from the bar with your palms facing you, about shoulder width.', 'Pull yourself up until your chin is over the bar.', 'Lower slowly until your arms are straight.', 'Cannot do one yet? Use a band or do only the slow way down.'],
  },
  'lib-pull-ups': {
    sv: ['Lats, övre rygg och biceps', 'Häng i stången med handflatorna från dig, lite bredare än axlarna.', 'Dra ner armbågarna tills hakan är över stången.', 'Sänk dig långsamt tills armarna är raka.', 'Ta inte fart med benen. Ett gummiband gör det lättare i början.'],
    en: ['Lats, upper back and biceps', 'Hang from the bar with your palms facing away, slightly wider than your shoulders.', 'Pull your elbows down until your chin is over the bar.', 'Lower slowly until your arms are straight.', 'Do not swing your legs. A band makes it easier at first.'],
  },
  'lib-latsdrag': {
    sv: ['Lats, övre rygg och biceps', 'Sätt dig med låren under stödet och greppa stången lite bredare än axlarna.', 'Dra ner stången mot övre bröstet, led med armbågarna.', 'Släpp upp långsamt tills armarna är raka.', 'Dra framför ansiktet, inte bakom nacken, och luta dig bara lite bakåt.'],
    en: ['Lats, upper back and biceps', 'Sit with your thighs under the pad and grip the bar slightly wider than your shoulders.', 'Pull the bar down towards your upper chest, leading with your elbows.', 'Let it up slowly until your arms are straight.', 'Pull in front of your face, not behind your neck, and lean back only a little.'],
  },
  'lib-latsdrag-med-smalt-grepp': {
    sv: ['Lats och biceps', 'Sätt dig med låren under stödet och ta det smala handtaget.', 'Dra ner handtaget mot övre bröstet med armbågarna nära kroppen.', 'Släpp upp långsamt tills armarna är raka.', 'Håll bröstet uppe och gunga inte med överkroppen.'],
    en: ['Lats and biceps', 'Sit with your thighs under the pad and take the narrow handle.', 'Pull the handle down towards your upper chest with your elbows close to your body.', 'Let it up slowly until your arms are straight.', 'Keep your chest up and do not swing your upper body.'],
  },
  'lib-sittande-kabelrodd': {
    sv: ['Övre rygg, lats och biceps', 'Sitt med fötterna mot stöden, lätt böjda knän och rak rygg.', 'Dra handtaget mot magen och kläm ihop skulderbladen.', 'Släpp fram långsamt tills armarna är raka.', 'Låt armar och rygg göra jobbet, inte en gungande överkropp.'],
    en: ['Upper back, lats and biceps', 'Sit with your feet against the supports, knees slightly bent and back straight.', 'Pull the handle towards your stomach and squeeze your shoulder blades together.', 'Let it forward slowly until your arms are straight.', 'Let your arms and back do the work, not a swinging upper body.'],
  },
  'lib-raka-armar-pulldown': {
    sv: ['Lats', 'Stå vänd mot kabeln, luta dig lite framåt och håll stången med nästan raka armar.', 'Dra ner stången i en båge mot låren.', 'Släpp upp långsamt till ansiktshöjd.', 'Böj inte armbågarna mer på vägen ner, då tar triceps över.'],
    en: ['Lats', 'Face the cable, lean slightly forward and hold the bar with almost straight arms.', 'Pull the bar down in an arc towards your thighs.', 'Let it up slowly to face height.', 'Do not bend your elbows more on the way down, or your triceps take over.'],
  },
  'lib-rodd-i-maskin': {
    sv: ['Övre rygg, lats och biceps', 'Ställ in sätet så att bröststödet ligger mot bröstet och du når handtagen med raka armar.', 'Dra handtagen mot dig och kläm ihop skulderbladen.', 'Släpp fram långsamt tills armarna är raka.', 'Håll bröstet mot stödet hela tiden.'],
    en: ['Upper back, lats and biceps', 'Set the seat so the pad is against your chest and you reach the handles with straight arms.', 'Pull the handles towards you and squeeze your shoulder blades together.', 'Let them forward slowly until your arms are straight.', 'Keep your chest against the pad the whole time.'],
  },
  'lib-ryggresningar': {
    sv: ['Nedre rygg, rumpa och baksida lår', 'Ställ in stödet strax under höften och lås fast fötterna.', 'Fäll överkroppen framåt med rak rygg.', 'Res dig tills kroppen är en rak linje.', 'Stanna när du är rak, svanka inte bakåt.'],
    en: ['Lower back, glutes and hamstrings', 'Set the pad just below your hips and lock your feet.', 'Lower your upper body forward with a straight back.', 'Rise until your body is in a straight line.', 'Stop when you are straight, do not arch backwards.'],
  },
  'lib-superman': {
    sv: ['Nedre rygg och rumpa', 'Ligg på mage med armarna sträckta framåt.', 'Lyft armar, bröst och ben en bit från golvet.', 'Håll kvar någon sekund och sänk långsamt.', 'Titta ner i golvet så att nacken är rak.'],
    en: ['Lower back and glutes', 'Lie on your stomach with your arms stretched forward.', 'Lift your arms, chest and legs a little off the floor.', 'Hold for a second and lower slowly.', 'Look down at the floor to keep your neck straight.'],
  },
  'lib-omvanda-snoanglar': {
    sv: ['Övre rygg och baksida axlar', 'Ligg på mage med armarna längs sidorna och lyft bröst och händer en aning.', 'För armarna i en båge ut och fram över huvudet.', 'För dem samma väg tillbaka till höften.', 'Håll händerna ovanför golvet hela tiden och rör dig långsamt.'],
    en: ['Upper back and rear shoulders', 'Lie on your stomach with your arms by your sides and lift your chest and hands slightly.', 'Move your arms in an arc out and over your head.', 'Bring them the same way back to your hips.', 'Keep your hands off the floor the whole time and move slowly.'],
  },
  'lib-good-mornings': {
    sv: ['Baksida lår, rumpa och nedre rygg', 'Stå med stången på övre ryggen och lätt böjda knän.', 'Skjut höften bakåt och fäll fram överkroppen med rak rygg.', 'Skjut fram höften tills du står upp.', 'Börja med bara stången. Stanna innan ryggen börjar rundas.'],
    en: ['Hamstrings, glutes and lower back', 'Stand with the bar on your upper back and knees slightly bent.', 'Push your hips back and lean forward with a straight back.', 'Push your hips forward until you stand up.', 'Start with just the bar. Stop before your back begins to round.'],
  },
  'lib-shrugs': {
    sv: ['Kappmuskeln, mellan axlar och nacke', 'Stå rak med en hantel i varje hand längs sidorna.', 'Lyft axlarna rakt upp mot öronen.', 'Håll kvar en sekund och sänk långsamt.', 'Rulla inte med axlarna, bara upp och ner.'],
    en: ['Traps, between shoulders and neck', 'Stand tall with a dumbbell in each hand by your sides.', 'Lift your shoulders straight up towards your ears.', 'Hold for a second and lower slowly.', 'Do not roll your shoulders, just go up and down.'],
  },
  'lib-skivstangsshrugs': {
    sv: ['Kappmuskeln, mellan axlar och nacke', 'Stå rak och håll stången framför låren med raka armar.', 'Lyft axlarna rakt upp mot öronen.', 'Håll kvar en sekund och sänk långsamt.', 'Böj inte armarna, det är axlarna som ska lyfta.'],
    en: ['Traps, between shoulders and neck', 'Stand tall and hold the bar in front of your thighs with straight arms.', 'Lift your shoulders straight up towards your ears.', 'Hold for a second and lower slowly.', 'Do not bend your arms, your shoulders should do the lifting.'],
  },
  // Axlar
  'lib-militarpress': {
    sv: ['Axlar och triceps', 'Stå med stången vid nyckelbenen och händerna strax utanför axlarna.', 'Spänn mage och rumpa och pressa stången rakt upp över huvudet.', 'Sänk kontrollerat tillbaka till nyckelbenen.', 'Flytta huvudet lite bakåt när stången passerar, men svanka inte.'],
    en: ['Shoulders and triceps', 'Stand with the bar at your collarbones and hands just outside your shoulders.', 'Brace your abs and glutes and press the bar straight up over your head.', 'Lower under control back to your collarbones.', 'Move your head back slightly as the bar passes, but do not arch your back.'],
  },
  'lib-push-press': {
    sv: ['Axlar, triceps och ben', 'Stå med stången vid nyckelbenen och fötterna höftbrett.', 'Böj knäna lite, skjut ifrån med benen och pressa upp stången i samma rörelse.', 'Sänk kontrollerat till nyckelbenen och mjuka upp med knäna.', 'Böj knäna rakt ner utan att fälla överkroppen framåt.'],
    en: ['Shoulders, triceps and legs', 'Stand with the bar at your collarbones and feet hip width apart.', 'Bend your knees slightly, drive with your legs and press the bar up in one movement.', 'Lower under control to your collarbones and soften your knees.', 'Dip straight down without leaning your upper body forward.'],
  },
  'lib-sittande-hantelpress': {
    sv: ['Axlar och triceps', 'Sitt med ryggen mot stödet och hantlarna i höjd med axlarna.', 'Pressa upp tills armarna är raka över huvudet.', 'Sänk långsamt till axelhöjd.', 'Håll armbågarna lite framför kroppen, det är snällare mot axlarna.'],
    en: ['Shoulders and triceps', 'Sit with your back against the pad and the dumbbells at shoulder height.', 'Press up until your arms are straight over your head.', 'Lower slowly to shoulder height.', 'Keep your elbows slightly in front of your body, it is kinder to your shoulders.'],
  },
  'lib-arnoldpress': {
    sv: ['Axlar och triceps', 'Sitt med hantlarna framför axlarna och handflatorna mot dig.', 'Pressa upp och vrid samtidigt händerna så att handflatorna pekar framåt.', 'Sänk och vrid tillbaka samma väg.', 'Vrid mjukt genom hela rörelsen och välj lägre vikt än i vanlig hantelpress.'],
    en: ['Shoulders and triceps', 'Sit with the dumbbells in front of your shoulders, palms facing you.', 'Press up while turning your hands so your palms face forward.', 'Lower and turn back the same way.', 'Turn smoothly all the way and use less weight than in a normal shoulder press.'],
  },
  'lib-sidolyft': {
    sv: ['Sidan av axlarna', 'Stå med en hantel i varje hand och lätt böjda armbågar.', 'Lyft armarna ut åt sidorna till axelhöjd.', 'Sänk långsamt.', 'Välj en lätt vikt. Måste du ta fart är det för tungt.'],
    en: ['Side shoulders', 'Stand with a dumbbell in each hand and elbows slightly bent.', 'Lift your arms out to the sides to shoulder height.', 'Lower slowly.', 'Pick a light weight. If you have to swing, it is too heavy.'],
  },
  'lib-sidolyft-i-kabel': {
    sv: ['Sidan av axlarna', 'Stå med sidan mot en låg kabel och ta handtaget med handen längst bort.', 'Lyft armen ut åt sidan till axelhöjd.', 'Sänk långsamt. Byt sida när du är klar.', 'Stå stilla med överkroppen och dra inte upp axeln mot örat.'],
    en: ['Side shoulders', 'Stand side-on to a low cable and take the handle with the hand furthest away.', 'Lift your arm out to the side to shoulder height.', 'Lower slowly. Switch sides when you are done.', 'Keep your upper body still and do not pull your shoulder up to your ear.'],
  },
  'lib-framatlyft': {
    sv: ['Framsida axlar', 'Stå med hantlarna framför låren och nästan raka armar.', 'Lyft armarna rakt fram till axelhöjd.', 'Sänk långsamt.', 'Luta dig inte bakåt för att få upp vikten.'],
    en: ['Front shoulders', 'Stand with the dumbbells in front of your thighs and arms almost straight.', 'Lift your arms straight forward to shoulder height.', 'Lower slowly.', 'Do not lean back to get the weight up.'],
  },
  'lib-omvanda-flyes': {
    sv: ['Baksida axlar och övre rygg', 'Fäll fram överkroppen med rak rygg och låt hantlarna hänga under bröstet.', 'Lyft armarna ut åt sidorna med lätt böjda armbågar.', 'Sänk långsamt.', 'Använd lätta vikter och håll överkroppen stilla.'],
    en: ['Rear shoulders and upper back', 'Lean forward with a straight back and let the dumbbells hang below your chest.', 'Lift your arms out to the sides with elbows slightly bent.', 'Lower slowly.', 'Use light weights and keep your upper body still.'],
  },
  'lib-facepulls': {
    sv: ['Baksida axlar och övre rygg', 'Ställ kabeln i ansiktshöjd och håll ett rep med båda händerna.', 'Dra repet mot ansiktet och för isär händerna, med armbågarna högt.', 'Släpp fram långsamt tills armarna är raka.', 'Välj en vikt där du kan hålla kvar en sekund vid ansiktet.'],
    en: ['Rear shoulders and upper back', 'Set the cable at face height and hold a rope with both hands.', 'Pull the rope towards your face and spread your hands, elbows high.', 'Let it forward slowly until your arms are straight.', 'Pick a weight you can hold for a second at your face.'],
  },
  'lib-axelpress-i-maskin': {
    sv: ['Axlar och triceps', 'Ställ in sätet så att handtagen är ungefär i axelhöjd.', 'Pressa upp tills armarna nästan är raka.', 'Sänk långsamt utan att vikterna slår i.', 'Håll ryggen mot stödet och svanka inte.'],
    en: ['Shoulders and triceps', 'Set the seat so the handles are at about shoulder height.', 'Press up until your arms are almost straight.', 'Lower slowly without the weights touching down.', 'Keep your back against the pad and do not arch it.'],
  },
  'lib-uppratt-rodd': {
    sv: ['Sidan av axlarna och kappmuskeln', 'Stå med stången framför låren och händerna ungefär axelbrett.', 'Dra stången uppåt nära kroppen, led med armbågarna.', 'Stanna vid nedre bröstet och sänk långsamt.', 'Lyft inte armbågarna över axelhöjd. Känns det i axeln, välj sidolyft i stället.'],
    en: ['Side shoulders and traps', 'Stand with the bar in front of your thighs and hands about shoulder width apart.', 'Pull the bar up close to your body, leading with your elbows.', 'Stop at your lower chest and lower slowly.', 'Do not lift your elbows above shoulder height. If your shoulder hurts, do lateral raises instead.'],
  },
  // Ben
  'lib-knaboj': {
    sv: ['Framsida lår och rumpa', 'Stå med stången på övre ryggen och fötterna ungefär axelbrett, tårna lite utåt.', 'Spänn magen och sätt dig ner tills låren är ungefär vågräta.', 'Tryck ifrån med hela foten tills du står upp.', 'Låt knäna peka åt samma håll som tårna. Ställ in säkerhetsstöden innan du börjar.'],
    en: ['Front thighs and glutes', 'Stand with the bar on your upper back and feet about shoulder width apart, toes slightly out.', 'Brace your abs and sit down until your thighs are about level.', 'Push through your whole foot until you stand up.', 'Let your knees point the same way as your toes. Set the safety bars before you start.'],
  },
  'lib-frontboj': {
    sv: ['Framsida lår, rumpa och mage', 'Vila stången på framsidan av axlarna med armbågarna högt.', 'Sätt dig rakt ner med upprätt överkropp.', 'Tryck ifrån med hela foten tills du står upp.', 'Håll armbågarna högt hela tiden, annars rullar stången framåt.'],
    en: ['Front thighs, glutes and abs', 'Rest the bar on the front of your shoulders with your elbows high.', 'Sit straight down with your upper body upright.', 'Push through your whole foot until you stand up.', 'Keep your elbows high the whole time, or the bar rolls forward.'],
  },
  'lib-rumanska-marklyft': {
    sv: ['Baksida lår, rumpa och nedre rygg', 'Stå upp med stången framför låren och lätt böjda knän.', 'Skjut höften bakåt och låt stången glida ner längs benen tills det stramar på baksidan.', 'Skjut fram höften tills du står upp.', 'Håll ryggen rak. Du behöver inte nå golvet, stanna när det stramar.'],
    en: ['Hamstrings, glutes and lower back', 'Stand up with the bar in front of your thighs and knees slightly bent.', 'Push your hips back and let the bar slide down your legs until your hamstrings feel tight.', 'Push your hips forward until you stand up.', 'Keep your back straight. You do not need to reach the floor, stop at the stretch.'],
  },
  'lib-raka-marklyft': {
    sv: ['Baksida lår, rumpa och nedre rygg', 'Stå höftbrett med stången på golvet, nästan raka ben och rak rygg.', 'Lyft genom att skjuta fram höften tills du står upp.', 'Skjut höften bakåt och sänk stången nära benen.', 'Kommer du inte ner med rak rygg, böj knäna mer eller börja med stången högre upp.'],
    en: ['Hamstrings, glutes and lower back', 'Stand hip width apart with the bar on the floor, legs almost straight and back straight.', 'Lift by pushing your hips forward until you stand up.', 'Push your hips back and lower the bar close to your legs.', 'If you cannot get down with a straight back, bend your knees more or start with the bar higher up.'],
  },
  'lib-hoftlyft': {
    sv: ['Rumpa och baksida lår', 'Sitt med övre ryggen mot en bänk och stången över höften, gärna med en dyna.', 'Tryck ifrån med hälarna tills kroppen är rak från knä till axlar.', 'Kläm åt med rumpan en sekund och sänk långsamt.', 'Håll hakan lite nere och svanka inte högst upp.'],
    en: ['Glutes and hamstrings', 'Sit with your upper back against a bench and the bar over your hips, ideally with a pad.', 'Push through your heels until you are straight from knees to shoulders.', 'Squeeze your glutes for a second and lower slowly.', 'Keep your chin slightly down and do not arch your back at the top.'],
  },
  'lib-utfall': {
    sv: ['Framsida lår och rumpa', 'Stå rak med en hantel i varje hand.', 'Ta ett stort steg fram och sänk dig tills bakre knät nästan nuddar golvet.', 'Tryck ifrån med främre foten och gå tillbaka. Byt ben.', 'Håll främre foten platt i golvet och överkroppen upprätt.'],
    en: ['Front thighs and glutes', 'Stand tall with a dumbbell in each hand.', 'Take a big step forward and lower until your back knee almost touches the floor.', 'Push off with your front foot and step back. Switch legs.', 'Keep your front foot flat on the floor and your upper body upright.'],
  },
  'lib-bulgarian-split-squat': {
    sv: ['Framsida lår och rumpa', 'Stå ett stort steg framför en bänk och lägg bakre foten på den.', 'Sänk dig rakt ner tills främre låret är ungefär vågrätt.', 'Tryck ifrån med främre foten. Byt ben när du är klar.', 'Prova utan vikt först, balansen är det svåra i början.'],
    en: ['Front thighs and glutes', 'Stand a big step in front of a bench and put your back foot on it.', 'Lower straight down until your front thigh is about level.', 'Push up with your front foot. Switch legs when you are done.', 'Try it without weight first, as balance is the hard part at the start.'],
  },
  'lib-gobletboj': {
    sv: ['Framsida lår och rumpa', 'Håll en hantel upprätt mot bröstet och stå ungefär axelbrett.', 'Sätt dig ner mellan benen med bröstet uppe.', 'Tryck ifrån med hela foten tills du står upp.', 'Håll hälarna i golvet och låt knäna peka åt samma håll som tårna.'],
    en: ['Front thighs and glutes', 'Hold a dumbbell upright against your chest and stand about shoulder width apart.', 'Sit down between your legs with your chest up.', 'Push through your whole foot until you stand up.', 'Keep your heels on the floor and let your knees point the same way as your toes.'],
  },
  'lib-step-ups': {
    sv: ['Framsida lår och rumpa', 'Stå framför en stadig bänk eller låda med en hantel i varje hand.', 'Sätt upp hela foten och kliv upp tills benet är rakt.', 'Kliv ner långsamt med samma ben kvar på lådan. Byt ben när du är klar.', 'Låt det övre benet göra jobbet, skjut inte ifrån med foten på golvet.'],
    en: ['Front thighs and glutes', 'Stand in front of a steady bench or box with a dumbbell in each hand.', 'Put your whole foot up and step up until your leg is straight.', 'Step down slowly, keeping the same foot on the box. Switch legs when you are done.', 'Let the upper leg do the work, do not push off with the foot on the floor.'],
  },
  'lib-benpress': {
    sv: ['Framsida lår och rumpa', 'Sitt med ryggen mot stödet och fötterna ungefär höftbrett mitt på plattan.', 'Böj knäna och sänk kontrollerat till ungefär 90 grader.', 'Pressa ut med hela foten tills benen nästan är raka.', 'Lås inte knäna, och stanna innan rumpan lyfter från sätet.'],
    en: ['Front thighs and glutes', 'Sit with your back against the pad and feet about hip width apart in the middle of the plate.', 'Bend your knees and lower under control to about 90 degrees.', 'Press out through your whole foot until your legs are almost straight.', 'Do not lock your knees, and stop before your bottom lifts off the seat.'],
  },
  'lib-hackenschmidt': {
    sv: ['Framsida lår och rumpa', 'Stå med ryggen mot stödet, axlarna under dynorna och fötterna axelbrett på plattan.', 'Lossa spärren och sänk dig kontrollerat tills låren är ungefär vågräta.', 'Tryck ifrån med hela foten tills benen nästan är raka.', 'Håll ryggen mot stödet och hälarna i plattan.'],
    en: ['Front thighs and glutes', 'Stand with your back against the pad, shoulders under the pads and feet shoulder width apart.', 'Release the safety and lower under control until your thighs are about level.', 'Push through your whole foot until your legs are almost straight.', 'Keep your back against the pad and your heels on the plate.'],
  },
  'lib-benspark': {
    sv: ['Framsida lår', 'Ställ in maskinen så att knäna är i linje med dess led och dynan ligger strax ovanför foten.', 'Sträck benen tills de är raka.', 'Sänk långsamt.', 'Sparka inte upp vikten, lyft den lugnt.'],
    en: ['Front thighs', 'Set the machine so your knees line up with its joint and the pad sits just above your feet.', 'Straighten your legs fully.', 'Lower slowly.', 'Do not kick the weight up, lift it calmly.'],
  },
  'lib-liggande-larcurl': {
    sv: ['Baksida lår', 'Ligg på mage med knäna strax utanför bänken och dynan ovanför hälarna.', 'Böj knäna och dra hälarna mot rumpan.', 'Sänk långsamt tills benen nästan är raka.', 'Håll höften mot bänken hela tiden.'],
    en: ['Hamstrings', 'Lie on your stomach with your knees just off the bench and the pad above your heels.', 'Bend your knees and pull your heels towards your bottom.', 'Lower slowly until your legs are almost straight.', 'Keep your hips against the bench the whole time.'],
  },
  'lib-sittande-larcurl': {
    sv: ['Baksida lår', 'Ställ in maskinen så att knäna är i linje med dess led och fäst stödet över låren.', 'Böj knäna och dra hälarna bakåt under dig.', 'Släpp upp långsamt tills benen nästan är raka.', 'Sitt kvar med ryggen mot stödet.'],
    en: ['Hamstrings', 'Set the machine so your knees line up with its joint and secure the pad over your thighs.', 'Bend your knees and pull your heels back under you.', 'Let it up slowly until your legs are almost straight.', 'Keep your back against the pad.'],
  },
  'lib-staende-vadpress': {
    sv: ['Vader', 'Stå med främre delen av foten på plattan och axlarna under dynorna.', 'Sänk hälarna tills det stramar i vaderna.', 'Gå upp så högt du kan på tå och håll kvar en sekund.', 'Gör hela rörelsen lugnt, studsa inte i botten.'],
    en: ['Calves', 'Stand with the front of your feet on the plate and shoulders under the pads.', 'Lower your heels until you feel a stretch in your calves.', 'Rise as high as you can on your toes and hold for a second.', 'Do the full movement calmly, do not bounce at the bottom.'],
  },
  'lib-sittande-vadpress': {
    sv: ['Vader', 'Sitt med främre delen av foten på plattan och dynan över låren, nära knäna.', 'Sänk hälarna tills det stramar i vaderna.', 'Pressa upp så högt du kan och håll kvar en sekund.', 'Gör hela rörelsen lugnt, studsa inte i botten.'],
    en: ['Calves', 'Sit with the front of your feet on the plate and the pad over your thighs, near your knees.', 'Lower your heels until you feel a stretch in your calves.', 'Press up as high as you can and hold for a second.', 'Do the full movement calmly, do not bounce at the bottom.'],
  },
  'lib-adduktormaskin': {
    sv: ['Insida lår', 'Sitt med benen isär och dynorna mot insidan av knäna.', 'Pressa ihop benen.', 'Släpp isär långsamt tills det stramar lätt.', 'Ställ inte in maskinen bredare än vad som känns bekvämt.'],
    en: ['Inner thighs', 'Sit with your legs apart and the pads against the inside of your knees.', 'Press your legs together.', 'Let them apart slowly until you feel a light stretch.', 'Do not set the machine wider than feels comfortable.'],
  },
  'lib-abduktormaskin': {
    sv: ['Utsidan av rumpan', 'Sitt med benen ihop och dynorna mot utsidan av knäna.', 'Pressa isär benen så långt du kan med kontroll.', 'Släpp ihop långsamt utan att vikterna slår i.', 'Sitt stilla och ta inte fart med överkroppen.'],
    en: ['Outer glutes', 'Sit with your legs together and the pads against the outside of your knees.', 'Press your legs apart as far as you can with control.', 'Let them together slowly without the weights touching down.', 'Sit still and do not swing your upper body.'],
  },
  'lib-kettlebellsving': {
    sv: ['Rumpa, baksida lår och rygg', 'Stå lite bredare än höften, fäll fram med rak rygg och ta kettlebellen med båda händerna.', 'Svinga den bakåt mellan benen och skjut sedan fram höften kraftfullt.', 'Låt den flyga upp till brösthöjd och följ med den tillbaka mellan benen.', 'Kraften kommer från höften. Armarna håller bara i.'],
    en: ['Glutes, hamstrings and back', 'Stand slightly wider than your hips, lean forward with a straight back and take the kettlebell with both hands.', 'Swing it back between your legs, then drive your hips forward hard.', 'Let it float up to chest height and follow it back between your legs.', 'The power comes from your hips. Your arms just hold on.'],
  },
  'lib-rumanska-marklyft-med-hantlar': {
    sv: ['Baksida lår, rumpa och nedre rygg', 'Stå upp med hantlarna framför låren och lätt böjda knän.', 'Skjut höften bakåt och sänk hantlarna nära benen tills det stramar på baksidan.', 'Skjut fram höften tills du står upp.', 'Håll ryggen rak. Tänk att du stänger en dörr med rumpan.'],
    en: ['Hamstrings, glutes and lower back', 'Stand up with the dumbbells in front of your thighs and knees slightly bent.', 'Push your hips back and lower the dumbbells close to your legs until your hamstrings feel tight.', 'Push your hips forward until you stand up.', 'Keep your back straight. Imagine closing a door with your bottom.'],
  },
  'lib-knaboj-med-kroppsvikt': {
    sv: ['Framsida lår och rumpa', 'Stå ungefär axelbrett med tårna lite utåt och armarna framåt.', 'Sätt dig ner som på en låg stol, med bröstet uppe.', 'Tryck ifrån med hela foten tills du står upp.', 'Håll hälarna i golvet. Svårt? Sätt dig på en riktig stol och res dig.'],
    en: ['Front thighs and glutes', 'Stand about shoulder width apart with toes slightly out and arms forward.', 'Sit down as if onto a low chair, with your chest up.', 'Push through your whole foot until you stand up.', 'Keep your heels on the floor. Too hard? Sit down on a real chair and stand up.'],
  },
  'lib-utfall-med-kroppsvikt': {
    sv: ['Framsida lår och rumpa', 'Stå rak med händerna på höften.', 'Ta ett stort steg fram och sänk dig tills bakre knät nästan nuddar golvet.', 'Tryck ifrån med främre foten och gå tillbaka. Byt ben.', 'Håll i en vägg eller stol om balansen är svår.'],
    en: ['Front thighs and glutes', 'Stand tall with your hands on your hips.', 'Take a big step forward and lower until your back knee almost touches the floor.', 'Push off with your front foot and step back. Switch legs.', 'Hold on to a wall or chair if balance is difficult.'],
  },
  'lib-hoftlyft-pa-golvet': {
    sv: ['Rumpa och baksida lår', 'Ligg på rygg med böjda knän och fötterna i golvet nära rumpan.', 'Tryck ifrån med hälarna och lyft höften tills kroppen är rak från knä till axlar.', 'Kläm åt med rumpan en sekund och sänk långsamt.', 'Känns det mest i ryggen har du lyft för högt.'],
    en: ['Glutes and hamstrings', 'Lie on your back with bent knees and feet on the floor near your bottom.', 'Push through your heels and lift your hips until you are straight from knees to shoulders.', 'Squeeze your glutes for a second and lower slowly.', 'If you feel it mostly in your back, you have lifted too high.'],
  },
  'lib-pistol-squats': {
    sv: ['Framsida lår, rumpa och balans', 'Stå på ett ben med det andra sträckt framåt.', 'Sänk dig långsamt så djupt du kan med hälen i golvet.', 'Tryck dig upp på samma ben. Byt ben när du är klar.', 'Svår övning. Börja med att sätta dig på en bänk eller hålla i något.'],
    en: ['Front thighs, glutes and balance', 'Stand on one leg with the other stretched forward.', 'Lower slowly as deep as you can with your heel on the floor.', 'Push up on the same leg. Switch legs when you are done.', 'A hard exercise. Start by sitting down on a bench or holding on to something.'],
  },
  // Biceps
  'lib-skivstangscurl': {
    sv: ['Biceps', 'Stå med stången framför låren och handflatorna framåt.', 'Böj armarna och lyft stången mot axlarna.', 'Sänk långsamt tills armarna är raka.', 'Håll armbågarna vid sidorna och gunga inte med ryggen.'],
    en: ['Biceps', 'Stand with the bar in front of your thighs and palms facing forward.', 'Bend your arms and lift the bar towards your shoulders.', 'Lower slowly until your arms are straight.', 'Keep your elbows at your sides and do not swing your back.'],
  },
  'lib-ez-stangscurl': {
    sv: ['Biceps', 'Håll den böjda stången där händerna vinklas lite inåt.', 'Böj armarna och lyft stången mot axlarna.', 'Sänk långsamt tills armarna är raka.', 'Håll armbågarna stilla vid sidorna. Greppet är ofta skönare för handlederna.'],
    en: ['Biceps', 'Hold the curved bar where your hands angle slightly inwards.', 'Bend your arms and lift the bar towards your shoulders.', 'Lower slowly until your arms are straight.', 'Keep your elbows still at your sides. This grip is often easier on the wrists.'],
  },
  'lib-hantelcurl': {
    sv: ['Biceps', 'Stå med en hantel i varje hand och handflatorna framåt.', 'Böj armarna och lyft hantlarna mot axlarna.', 'Sänk långsamt tills armarna är raka.', 'Håll armbågarna stilla vid sidorna och ta inte fart.'],
    en: ['Biceps', 'Stand with a dumbbell in each hand and palms facing forward.', 'Bend your arms and lift the dumbbells towards your shoulders.', 'Lower slowly until your arms are straight.', 'Keep your elbows still at your sides and do not swing.'],
  },
  'lib-hammercurl': {
    sv: ['Biceps och underarmar', 'Stå med en hantel i varje hand och handflatorna mot kroppen.', 'Böj armarna och lyft med tummarna uppåt hela vägen.', 'Sänk långsamt tills armarna är raka.', 'Håll armbågarna stilla vid sidorna.'],
    en: ['Biceps and forearms', 'Stand with a dumbbell in each hand and palms facing your body.', 'Bend your arms and lift with your thumbs up all the way.', 'Lower slowly until your arms are straight.', 'Keep your elbows still at your sides.'],
  },
  'lib-lutande-hantelcurl': {
    sv: ['Biceps', 'Sitt tillbakalutad på en bänk och låt armarna hänga rakt ner.', 'Böj armarna och lyft hantlarna mot axlarna.', 'Sänk långsamt tills armarna är raka.', 'Låt överarmarna hänga stilla. Välj lägre vikt än stående.'],
    en: ['Biceps', 'Sit leaning back on an incline bench and let your arms hang straight down.', 'Bend your arms and lift the dumbbells towards your shoulders.', 'Lower slowly until your arms are straight.', 'Let your upper arms hang still. Use less weight than when standing.'],
  },
  'lib-koncentrationscurl': {
    sv: ['Biceps', 'Sitt med benen isär och stöd armbågen mot insidan av låret.', 'Böj armen och lyft hanteln mot axeln.', 'Sänk långsamt tills armen är rak. Byt arm när du är klar.', 'Håll överarmen stilla mot låret.'],
    en: ['Biceps', 'Sit with your legs apart and rest your elbow against your inner thigh.', 'Bend your arm and lift the dumbbell towards your shoulder.', 'Lower slowly until your arm is straight. Switch arms when you are done.', 'Keep your upper arm still against your thigh.'],
  },
  'lib-scottcurl': {
    sv: ['Biceps', 'Ställ in sätet så att överarmarna vilar platt på dynan.', 'Böj armarna och lyft handtaget mot axlarna.', 'Sänk långsamt tills armarna nästan är raka.', 'Släpp inte ner vikten snabbt, det belastar armbågarna.'],
    en: ['Biceps', 'Set the seat so your upper arms rest flat on the pad.', 'Bend your arms and lift the handle towards your shoulders.', 'Lower slowly until your arms are almost straight.', 'Do not drop the weight quickly, as it strains your elbows.'],
  },
  'lib-kabelcurl': {
    sv: ['Biceps', 'Stå vänd mot en låg kabel och håll stången med handflatorna uppåt.', 'Böj armarna och dra stången mot axlarna.', 'Sänk långsamt tills armarna är raka.', 'Håll armbågarna vid sidorna och luta dig inte bakåt.'],
    en: ['Biceps', 'Face a low cable and hold the bar with your palms up.', 'Bend your arms and pull the bar towards your shoulders.', 'Lower slowly until your arms are straight.', 'Keep your elbows at your sides and do not lean back.'],
  },
  // Triceps
  'lib-smal-bankpress': {
    sv: ['Triceps, bröst och framsida axlar', 'Ligg som i vanlig bänkpress men greppa ungefär axelbrett.', 'Sänk stången till nedre bröstet med armbågarna nära kroppen.', 'Pressa upp tills armarna är raka.', 'Greppa inte smalare än axelbrett, det sliter på handlederna. Använd säkerhetsstöd.'],
    en: ['Triceps, chest and front shoulders', 'Lie as for a normal bench press but grip about shoulder width.', 'Lower the bar to your lower chest with your elbows close to your body.', 'Press up until your arms are straight.', 'Do not grip narrower than your shoulders, as it strains your wrists. Use safety bars.'],
  },
  'lib-skull-crushers': {
    sv: ['Triceps', 'Ligg på en bänk med stången ovanför bröstet och raka armar.', 'Böj bara armbågarna och sänk stången mot pannan eller strax bakom huvudet.', 'Sträck armarna utan att flytta överarmarna.', 'Börja lätt och sänk långsamt, stången är nära ansiktet.'],
    en: ['Triceps', 'Lie on a bench with the bar above your chest and arms straight.', 'Bend only your elbows and lower the bar towards your forehead or just behind your head.', 'Straighten your arms without moving your upper arms.', 'Start light and lower slowly, as the bar is close to your face.'],
  },
  'lib-triceps-pushdown': {
    sv: ['Triceps', 'Stå vänd mot en hög kabel med armbågarna vid sidorna.', 'Tryck ner stången tills armarna är raka.', 'Släpp upp långsamt till ungefär brösthöjd.', 'Bara underarmarna ska röra sig.'],
    en: ['Triceps', 'Face a high cable with your elbows at your sides.', 'Push the bar down until your arms are straight.', 'Let it up slowly to about chest height.', 'Only your forearms should move.'],
  },
  'lib-triceps-pushdown-med-rep': {
    sv: ['Triceps', 'Stå vänd mot en hög kabel, håll repets ändar och ha armbågarna vid sidorna.', 'Tryck ner och för isär repet när armarna blir raka.', 'Släpp upp långsamt till ungefär brösthöjd.', 'Håll armbågarna stilla och häng inte över repet.'],
    en: ['Triceps', 'Face a high cable, hold the ends of the rope and keep your elbows at your sides.', 'Push down and spread the rope as your arms straighten.', 'Let it up slowly to about chest height.', 'Keep your elbows still and do not hang over the rope.'],
  },
  'lib-fransk-press-over-huvudet': {
    sv: ['Triceps', 'Stå med ryggen mot kabeln och håll repet bakom huvudet, med armbågarna framåt.', 'Sträck armarna snett uppåt tills de är raka.', 'Släpp tillbaka långsamt tills det stramar i triceps.', 'Håll överarmarna stilla och spänn magen så att du inte svankar.'],
    en: ['Triceps', 'Stand with your back to the cable and hold the rope behind your head, elbows forward.', 'Straighten your arms up and forward until they are straight.', 'Let it back slowly until you feel a stretch in your triceps.', 'Keep your upper arms still and brace your abs so you do not arch your back.'],
  },
  'lib-tricepsextension-med-hantel': {
    sv: ['Triceps', 'Sitt eller stå och håll en hantel med båda händerna över huvudet.', 'Böj armbågarna och sänk hanteln bakom huvudet.', 'Sträck armarna tills de är raka.', 'Håll i hanteln ordentligt och låt armbågarna peka framåt.'],
    en: ['Triceps', 'Sit or stand and hold one dumbbell with both hands over your head.', 'Bend your elbows and lower the dumbbell behind your head.', 'Straighten your arms fully.', 'Hold the dumbbell firmly and let your elbows point forward.'],
  },
  'lib-kickbacks': {
    sv: ['Triceps', 'Fäll fram överkroppen med rak rygg och håll överarmarna längs sidorna.', 'Sträck armarna bakåt tills de är raka.', 'Böj långsamt tillbaka.', 'Använd lätta vikter och håll överarmarna stilla.'],
    en: ['Triceps', 'Lean forward with a straight back and keep your upper arms along your sides.', 'Straighten your arms backwards fully.', 'Bend back slowly.', 'Use light weights and keep your upper arms still.'],
  },
  'lib-bankdips': {
    sv: ['Triceps, bröst och framsida axlar', 'Sätt händerna på kanten av en stadig bänk bakom dig och flytta fram rumpan.', 'Böj armbågarna och sänk dig nära bänken.', 'Tryck dig upp tills armarna är raka.', 'Stanna senast när överarmarna är vågräta. Böjda knän gör det lättare.'],
    en: ['Triceps, chest and front shoulders', 'Put your hands on the edge of a steady bench behind you and move your bottom forward.', 'Bend your elbows and lower yourself close to the bench.', 'Push up until your arms are straight.', 'Stop when your upper arms are level at the latest. Bent knees make it easier.'],
  },
  // Mage
  'lib-plankan': {
    sv: ['Mage och bål', 'Stöd dig på underarmar och tår med armbågarna under axlarna.', 'Spänn mage och rumpa så att kroppen är helt rak.', 'Håll kvar och andas lugnt.', 'Sluta när höften börjar sjunka. Knäna i golvet gör det lättare.'],
    en: ['Abs and core', 'Support yourself on your forearms and toes, elbows under your shoulders.', 'Brace your abs and glutes so your body is completely straight.', 'Hold and breathe calmly.', 'Stop when your hips start to sink. Knees on the floor makes it easier.'],
  },
  'lib-sidoplanka': {
    sv: ['Sidan av magen', 'Ligg på sidan och stöd dig på underarmen, med armbågen under axeln.', 'Lyft höften tills kroppen är en rak linje.', 'Håll kvar och andas lugnt. Byt sida när du är klar.', 'Låt inte höften sjunka. Böjda knän i golvet gör det lättare.'],
    en: ['Side abs', 'Lie on your side and support yourself on your forearm, elbow under your shoulder.', 'Lift your hips until your body is in a straight line.', 'Hold and breathe calmly. Switch sides when you are done.', 'Do not let your hips sink. Bent knees on the floor makes it easier.'],
  },
  'lib-situps': {
    sv: ['Mage och höftböjare', 'Ligg på rygg med böjda knän och fötterna i golvet.', 'Rulla upp överkroppen tills du sitter.', 'Rulla ner långsamt, kota för kota.', 'Dra inte i nacken. Håll händerna på bröstet.'],
    en: ['Abs and hip flexors', 'Lie on your back with bent knees and feet on the floor.', 'Curl your upper body up until you are sitting.', 'Roll down slowly, one part of your back at a time.', 'Do not pull on your neck. Keep your hands on your chest.'],
  },
  'lib-crunches': {
    sv: ['Mage', 'Ligg på rygg med böjda knän och fötterna i golvet.', 'Rulla upp huvud och skulderblad från golvet.', 'Håll kvar en sekund och sänk långsamt.', 'Nedre ryggen ska ligga kvar i golvet hela tiden.'],
    en: ['Abs', 'Lie on your back with bent knees and feet on the floor.', 'Curl your head and shoulder blades off the floor.', 'Hold for a second and lower slowly.', 'Your lower back should stay on the floor the whole time.'],
  },
  'lib-hangande-benlyft': {
    sv: ['Mage och höftböjare', 'Häng i en stång med raka armar.', 'Lyft benen framåt till ungefär höfthöjd.', 'Sänk långsamt utan att börja gunga.', 'För svårt? Böj knäna och dra dem mot bröstet.'],
    en: ['Abs and hip flexors', 'Hang from a bar with straight arms.', 'Lift your legs forward to about hip height.', 'Lower slowly without starting to swing.', 'Too hard? Bend your knees and pull them towards your chest.'],
  },
  'lib-kabelcrunch': {
    sv: ['Mage', 'Stå på knä framför en hög kabel och håll repet vid huvudet.', 'Rulla ihop överkroppen så att armbågarna rör sig mot låren.', 'Res dig långsamt till utgångsläget.', 'Böj ryggen med magen, dra inte med armarna.'],
    en: ['Abs', 'Kneel in front of a high cable and hold the rope by your head.', 'Curl your upper body so your elbows move towards your thighs.', 'Rise slowly back to the start.', 'Curl with your abs, do not pull with your arms.'],
  },
  'lib-ab-wheel': {
    sv: ['Mage, bål och lats', 'Stå på knä och håll hjulet under axlarna.', 'Spänn magen och rulla fram så långt du kan med kontroll.', 'Dra tillbaka hjulet med magen.', 'Rulla kort i början. Börjar du svanka har du gått för långt.'],
    en: ['Abs, core and lats', 'Kneel and hold the wheel under your shoulders.', 'Brace your abs and roll forward as far as you can with control.', 'Pull the wheel back using your abs.', 'Roll a short way at first. If your back arches, you have gone too far.'],
  },
  'lib-dead-bug': {
    sv: ['Mage och bål', 'Ligg på rygg med armarna mot taket och knäna böjda i 90 grader över höften.', 'Sänk ena armen bakåt och motsatt ben framåt, nära golvet.', 'För tillbaka och byt sida.', 'Tryck nedre ryggen mot golvet hela tiden.'],
    en: ['Abs and core', 'Lie on your back with arms towards the ceiling and knees bent at 90 degrees above your hips.', 'Lower one arm back and the opposite leg forward, close to the floor.', 'Bring them back and switch sides.', 'Press your lower back into the floor the whole time.'],
  },
  'lib-russian-twist': {
    sv: ['Mage, särskilt sidorna', 'Sitt med böjda knän och luta dig lite bakåt med rak rygg.', 'Vrid överkroppen åt ena sidan.', 'Vrid lugnt över till andra sidan.', 'Vrid hela bröstkorgen, inte bara armarna. Ha fötterna i golvet i början.'],
    en: ['Abs, especially the sides', 'Sit with bent knees and lean back slightly with a straight back.', 'Turn your upper body to one side.', 'Turn calmly over to the other side.', 'Turn your whole chest, not just your arms. Keep your feet on the floor at first.'],
  },
  'lib-pallof-press': {
    sv: ['Mage och bål', 'Stå med sidan mot en kabel i brösthöjd och håll handtaget mot bröstet med båda händerna.', 'Sträck armarna rakt fram utan att låta kabeln vrida dig.', 'Håll kvar en sekund och dra tillbaka. Byt sida när du är klar.', 'Poängen är att stå emot, så överkroppen ska vara helt stilla.'],
    en: ['Abs and core', 'Stand side-on to a cable at chest height and hold the handle to your chest with both hands.', 'Straighten your arms forward without letting the cable turn you.', 'Hold for a second and pull back. Switch sides when you are done.', 'The point is to resist, so your upper body should stay completely still.'],
  },
  // Kondition
  'lib-lopband': {
    sv: ['Kondition och ben', 'Fäst säkerhetsklämman i kläderna och börja med att gå.', 'Öka farten lite i taget till ett tempo du kan hålla.', 'Sänk farten och gå de sista minuterna.', 'Håll inte i räcket när du springer. Kan du prata i korta meningar är tempot lagom.'],
    en: ['Cardio and legs', 'Attach the safety clip to your clothes and start by walking.', 'Raise the speed a little at a time to a pace you can keep.', 'Lower the speed and walk for the last few minutes.', 'Do not hold the rail while running. If you can talk in short sentences, the pace is right.'],
  },
  'lib-roddmaskin': {
    sv: ['Kondition, ben och rygg', 'Spänn fast fötterna och sitt framme med böjda knän och raka armar.', 'Tryck ifrån med benen, luta dig lite bakåt och dra handtaget mot magen.', 'Åk tillbaka i omvänd ordning: armar, överkropp, ben.', 'Det mesta av kraften ska komma från benen. Håll ryggen rak.'],
    en: ['Cardio, legs and back', 'Strap in your feet and sit forward with bent knees and straight arms.', 'Push with your legs, lean back slightly and pull the handle towards your stomach.', 'Go back in reverse order: arms, upper body, legs.', 'Most of the power should come from your legs. Keep your back straight.'],
  },
  'lib-crosstrainer': {
    sv: ['Kondition, ben och överkropp', 'Ställ dig på pedalerna och ta tag i handtagen.', 'Trampa framåt och tryck och dra med armarna i samma takt.', 'Öka motståndet när det blir för lätt, och varva ner på slutet.', 'Stå upprätt och häng inte på handtagen.'],
    en: ['Cardio, legs and upper body', 'Step onto the pedals and take hold of the handles.', 'Pedal forward, pushing and pulling with your arms in the same rhythm.', 'Add resistance when it gets too easy, and slow down at the end.', 'Stand upright and do not hang on the handles.'],
  },
  'lib-motionscykel': {
    sv: ['Kondition och ben', 'Ställ in sadeln så att benet är lätt böjt när pedalen är längst ner.', 'Trampa lätt några minuter och öka sedan motståndet.', 'Varva ner med lätt motstånd på slutet.', 'Gungar höften i sidled sitter du för högt.'],
    en: ['Cardio and legs', 'Set the saddle so your leg is slightly bent when the pedal is at the bottom.', 'Pedal easily for a few minutes, then add resistance.', 'Slow down with light resistance at the end.', 'If your hips rock from side to side, you are sitting too high.'],
  },
  'lib-airbike': {
    sv: ['Kondition, ben och överkropp', 'Ställ in sadeln så att benet är lätt böjt när pedalen är längst ner.', 'Trampa samtidigt som du trycker och drar i handtagen.', 'Trampa lätt den sista stunden.', 'Motståndet ökar ju hårdare du tar i, så börja lugnt.'],
    en: ['Cardio, legs and upper body', 'Set the saddle so your leg is slightly bent when the pedal is at the bottom.', 'Pedal while pushing and pulling the handles.', 'Pedal easily for the last stretch.', 'The resistance grows the harder you go, so start calmly.'],
  },
  'lib-hopprep': {
    sv: ['Kondition och vader', 'Håll handtagen vid höften med repet bakom dig.', 'Snurra repet med handlederna och hoppa lågt på främre delen av foten.', 'Landa mjukt med lätt böjda knän.', 'Några centimeter räcker. Kör korta omgångar i början.'],
    en: ['Cardio and calves', 'Hold the handles by your hips with the rope behind you.', 'Turn the rope with your wrists and jump low on the front of your feet.', 'Land softly with knees slightly bent.', 'A few centimetres is enough. Do short rounds at first.'],
  },
  'lib-burpees': {
    sv: ['Kondition och hela kroppen', 'Stå upp, sätt händerna i golvet och hoppa bak med fötterna till en planka.', 'Sänk bröstet mot golvet och tryck dig upp.', 'Hoppa fram med fötterna, res dig och hoppa upp.', 'Lättare: kliv i stället för att hoppa och hoppa över armhävningen.'],
    en: ['Cardio and the whole body', 'Stand, put your hands on the floor and jump your feet back into a plank.', 'Lower your chest towards the floor and push up.', 'Jump your feet forward, stand up and jump.', 'Easier: step instead of jumping and skip the push-up.'],
  },
  'lib-farmers-walk': {
    sv: ['Grepp, övre rygg, bål och ben', 'Lyft en tung hantel i varje hand med rak rygg.', 'Gå med korta, lugna steg och axlarna nere.', 'Stanna och ställ ner vikterna med rak rygg.', 'Gå upprätt och sluta innan greppet släpper.'],
    en: ['Grip, upper back, core and legs', 'Lift a heavy dumbbell in each hand with a straight back.', 'Walk with short, calm steps and your shoulders down.', 'Stop and put the weights down with a straight back.', 'Walk upright and stop before your grip gives out.'],
  },
}
