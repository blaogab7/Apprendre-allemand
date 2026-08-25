const { useState, useEffect, useRef, useCallback, useMemo } = React;

// ---------------------------------------------------------------------------
// Programme complet : 24 leçons par niveau (A1 à C1) = 120 leçons.
// Format compact par leçon :
// [titre, point de grammaire, explication, exemple,
//   [[mot_de, mot_fr, genre], ...],           // vocabulaire (4 mots)
//   [[question, [options], indexBonneReponse], ...] ] // test (3 questions)
// ---------------------------------------------------------------------------

const RAW = {
  A1: [
    ["Begrüßung und Vorstellung", "sein im Präsens", "ich bin, du bist, er/sie/es ist, wir sind, ihr seid, sie/Sie sind.", "Ich bin Paul. Ich bin aus Kamerun.",
      [["Hallo","Salut","—"],["der Name","le nom","der"],["heißen","s'appeler","—"],["kommen","venir","—"]],
      [["Comment dit-on « je suis » ?",["ich bin","du bist","er ist","wir sind"],0],
       ["« heißen » signifie :",["venir","s'appeler","être","habiter"],1],
       ["Traduis : « Je viens du Cameroun »",["Ich bin aus Kamerun","Ich komme aus Kamerun","Ich heiße aus Kamerun","Ich habe aus Kamerun"],1]]],
    ["Alphabet und Aussprache", "Das deutsche Alphabet", "26 lettres plus les Umlaute (ä, ö, ü) et le ß (scharfes S). La prononciation diffère souvent du français.", "Ä wie 'ä', ß wie ein scharfes 's'.",
      [["der Buchstabe","la lettre","der"],["aussprechen","prononcer","—"],["das Wort","le mot","das"],["schreiben","écrire","—"]],
      [["Combien de lettres a l'alphabet allemand (hors Umlaute) ?",["24","26","28","30"],1],
       ["« der Buchstabe » signifie :",["le mot","la lettre","l'alphabet","la phrase"],1],
       ["« schreiben » signifie :",["lire","parler","écrire","épeler"],2]]],
    ["Zahlen 1–100", "Die Zahlen", "eins à zwölf sont irrégulières, puis on ajoute -zehn (13–19) et -zig (20, 30...). 21 = einundzwanzig (unité + und + dizaine).", "einundzwanzig, dreißig",
      [["elf","onze","—"],["zwölf","douze","—"],["einundzwanzig","vingt-et-un","—"],["dreißig","trente","—"]],
      [["Comment dit-on 21 ?",["zwanzigeins","einundzwanzig","eins-zwanzig","zwanzigundeins"],1],
       ["« zwölf » signifie :",["dix","onze","douze","treize"],2],
       ["Comment dit-on « trente » ?",["dreizehn","dreißig","drei","dreiig"],1]]],
    ["Persönliche Angaben", "W-Fragen (Wer, Wie, Woher)", "Les questions ouvertes commencent par un mot interrogatif suivi directement du verbe conjugué.", "Wie alt bist du? Woher kommst du?",
      [["das Alter","l'âge","das"],["die Adresse","l'adresse","die"],["der Beruf","le métier","der"],["die Nationalität","la nationalité","die"]],
      [["« Woher kommst du ? » demande :",["l'âge","l'origine","le métier","l'adresse"],1],
       ["« das Alter » signifie :",["l'adresse","le nom","l'âge","le métier"],2],
       ["Quel mot interrogatif pour l'âge (« Wie ... bist du ? ») ?",["Wer","Wie","Was","Wo"],1]]],
    ["Die Familie", "Possessivartikel mein/dein", "« mein » (mon/ma) et « dein » (ton/ta) s'accordent avec le genre du nom qui suit.", "mein Vater, meine Mutter",
      [["der Onkel","l'oncle","der"],["die Tante","la tante","die"],["die Großmutter","la grand-mère","die"],["der Großvater","le grand-père","der"]],
      [["« die Tante » signifie :",["l'oncle","la tante","la sœur","la mère"],1],
       ["Comment dit-on « mon père » ?",["mein Vater","meine Vater","mein Mutter","meine Vaters"],0],
       ["« der Großvater » signifie :",["le grand-père","la grand-mère","l'oncle","le père"],0]]],
    ["Berufe", "Berufsbezeichnungen: -er/-erin", "Beaucoup de métiers ajoutent -in au féminin.", "der Lehrer / die Lehrerin",
      [["der Arzt","le médecin","der"],["die Ärztin","la médecin","die"],["der Ingenieur","l'ingénieur","der"],["arbeiten als","travailler comme","—"]],
      [["Féminin de « der Lehrer » ?",["die Lehrer","die Lehrerin","das Lehrerin","die Lehrern"],1],
       ["« der Ingenieur » signifie :",["le médecin","l'ingénieur","le professeur","l'étudiant"],1],
       ["« arbeiten als » signifie :",["travailler pour","travailler comme","travailler chez","travailler avec"],1]]],
    ["Nationalitäten und Sprachen", "Adjektive der Nationalität", "Les adjectifs de nationalité s'écrivent en minuscule, contrairement aux noms de pays.", "Ich komme aus Kamerun. Ich spreche französisch.",
      [["kamerunisch","camerounais","—"],["deutsch","allemand","—"],["französisch","français","—"],["die Sprache","la langue","die"]],
      [["Les adjectifs de nationalité s'écrivent :",["en majuscule","en minuscule","les deux","ça dépend"],1],
       ["« die Sprache » signifie :",["le pays","la nationalité","la langue","l'accent"],2],
       ["Comment dit-on « allemand » (adjectif) ?",["Deutsch","deutsch","Deutscher","Deutschland"],1]]],
    ["Der Artikel: der/die/das", "Bestimmter Artikel", "Chaque nom a un genre grammatical fixe, souvent indépendant du sens. Il s'apprend avec le mot.", "der Tisch, die Lampe, das Buch",
      [["der Tisch","la table","der"],["die Lampe","la lampe","die"],["das Buch","le livre","das"],["der Stuhl","la chaise","der"]],
      [["Quel article pour « Lampe » ?",["der","die","das"],1],
       ["Quel article pour « Buch » ?",["der","die","das"],2],
       ["« der Stuhl » signifie :",["la table","la lampe","le livre","la chaise"],3]]],
    ["Plural der Nomen", "Pluralformen", "Il n'y a pas de règle unique : -e, -er, -(e)n, -s, ou Umlaut. Le pluriel s'apprend avec chaque mot.", "das Kind → die Kinder / der Tisch → die Tische",
      [["die Kinder","les enfants","die"],["die Tische","les tables","die"],["die Häuser","les maisons","die"],["die Autos","les voitures","die"]],
      [["Pluriel de « das Kind » ?",["die Kinds","die Kinder","die Kinden","die Kind"],1],
       ["Pluriel de « das Auto » ?",["die Autoer","die Auten","die Autos","die Autoe"],2],
       ["Le pluriel allemand suit :",["une règle unique","plusieurs formes à apprendre","toujours -s","toujours -er"],1]]],
    ["Verben im Präsens (regelmäßig)", "Regelmäßige Verben", "On enlève -en de l'infinitif et on ajoute : -e, -st, -t, -en, -t, -en.", "ich lerne, du lernst, er lernt",
      [["lernen","apprendre","—"],["machen","faire","—"],["spielen","jouer","—"],["wohnen","habiter","—"]],
      [["Terminaison pour « du » ?",["-e","-st","-t","-en"],1],
       ["« er lernt » signifie :",["j'apprends","tu apprends","il apprend","ils apprennent"],2],
       ["« machen » signifie :",["jouer","faire","habiter","apprendre"],1]]],
    ["Verben mit Vokalwechsel", "Verben mit Vokalwechsel", "Certains verbes changent de voyelle à la 2e/3e personne du singulier : e→i, e→ie, a→ä.", "ich esse, du isst / ich fahre, du fährst",
      [["essen","manger","—"],["sehen","voir","—"],["fahren","conduire","—"],["sprechen","parler","—"]],
      [["« du isst » vient de :",["essen","sehen","fahren","sprechen"],0],
       ["« er fährt » vient de :",["fahren","fühlen","führen","finden"],0],
       ["Changement de voyelle a → :",["e","i","ä","o"],2]]],
    ["Die Uhrzeit", "Uhrzeit ausdrücken", "À l'oral, « Viertel nach » et « halb » (= moitié avant l'heure suivante) sont fréquents.", "Es ist halb drei = il est 14h30.",
      [["die Uhr","l'heure","die"],["die Minute","la minute","die"],["halb","demi","—"],["das Viertel","le quart","das"]],
      [["« halb drei » signifie :",["3h30","2h30","3h15","2h15"],1],
       ["« die Minute » signifie :",["l'heure","la minute","la seconde","le quart"],1],
       ["Comment demande-t-on l'heure ?",["Wie spät ist es?","Wie viel kostet es?","Wie alt bist du?","Wo bist du?"],0]]],
    ["Der Tagesablauf", "Trennbare Verben — Einführung", "Certains verbes ont un préfixe séparable qui part en fin de phrase au présent.", "Ich stehe um 7 Uhr auf. (aufstehen)",
      [["aufstehen","se lever","—"],["frühstücken","prendre le petit-déjeuner","—"],["anfangen","commencer","—"],["aufhören","arrêter","—"]],
      [["« Ich stehe auf » vient de :",["stehen","aufstehen","stehenauf","aufsteigen"],1],
       ["« frühstücken » signifie :",["dîner","déjeuner","prendre le petit-déjeuner","se lever"],2],
       ["Où va le préfixe séparable ?",["au début","après le verbe","à la fin de la phrase","avant le sujet"],2]]],
    ["Wochentage und Monate", "Wochentage und Monate", "Les jours et les mois sont toujours masculins (der Montag, der Januar) et prennent une majuscule.", "am Montag, im Januar",
      [["der Montag","lundi","der"],["der Freitag","vendredi","der"],["der Januar","janvier","der"],["der Dezember","décembre","der"]],
      [["Quelle préposition avec un jour ?",["im","am","um","in"],1],
       ["Quelle préposition avec un mois ?",["im","am","um","in"],0],
       ["« der Freitag » signifie :",["jeudi","vendredi","samedi","dimanche"],1]]],
    ["Possessivartikel", "Possessivartikel (mein, dein, sein, ihr...)", "Chaque possessif s'accorde comme « ein » avec le genre et le cas du nom.", "sein Bruder, ihre Schwester, unser Haus",
      [["unser","notre","—"],["euer","votre (pl. familier)","—"],["sein","son (à lui)","—"],["ihr","son (à elle)","—"]],
      [["« sein Bruder » signifie :",["son frère (à elle)","son frère (à lui)","leur frère","notre frère"],1],
       ["« ihre Schwester » signifie :",["sa sœur (à lui)","leur sœur","sa sœur (à elle)","notre sœur"],2],
       ["« unser Haus » signifie :",["votre maison","notre maison","leur maison","sa maison"],1]]],
    ["Das Haus / die Wohnung", "Es gibt + Akkusativ", "« es gibt » (il y a) est toujours suivi de l'accusatif.", "Es gibt einen Balkon.",
      [["das Zimmer","la pièce","das"],["die Küche","la cuisine","die"],["das Badezimmer","la salle de bain","das"],["der Balkon","le balcon","der"]],
      [["« es gibt » est suivi de :",["nominatif","accusatif","datif","génitif"],1],
       ["« die Küche » signifie :",["la chambre","la cuisine","la salle de bain","le salon"],1],
       ["« das Zimmer » signifie :",["la maison","l'appartement","la pièce","le balcon"],2]]],
    ["Lebensmittel und Einkaufen", "Mengenangaben", "Les quantités s'expriment sans « de » comme en français.", "ein Liter Milch, zwei Kilo Reis",
      [["das Brot","le pain","das"],["die Milch","le lait","die"],["der Reis","le riz","der"],["einkaufen","faire les courses","—"]],
      [["Comment dit-on « un kilo de riz » ?",["ein Kilo von Reis","ein Kilo Reis","ein Kilo Reises","ein Kilo der Reis"],1],
       ["« die Milch » signifie :",["le pain","le lait","le riz","l'eau"],1],
       ["« einkaufen » signifie :",["cuisiner","manger","faire les courses","payer"],2]]],
    ["Im Restaurant bestellen", "Möchte-Form", "« ich möchte » (je voudrais) est la forme polie pour commander.", "Ich möchte einen Kaffee, bitte.",
      [["bestellen","commander","—"],["die Speisekarte","le menu","die"],["die Rechnung","l'addition","die"],["lecker","délicieux","—"]],
      [["Forme polie de « vouloir » :",["wollen","möchte","mögen","muss"],1],
       ["« die Rechnung » signifie :",["le menu","l'addition","la commande","la table"],1],
       ["« lecker » signifie :",["cher","délicieux","froid","chaud"],1]]],
    ["Kleidung und Farben", "Adjektive als Prädikat", "Après le verbe « sein », l'adjectif reste invariable.", "Das Hemd ist blau.",
      [["das Hemd","la chemise","das"],["die Hose","le pantalon","die"],["blau","bleu","—"],["rot","rouge","—"]],
      [["Après « sein », l'adjectif :",["s'accorde","reste invariable","disparaît","se met au pluriel"],1],
       ["« die Hose » signifie :",["la chemise","la robe","le pantalon","la veste"],2],
       ["« blau » signifie :",["rouge","vert","bleu","jaune"],2]]],
    ["Wetter und Jahreszeiten", "Unpersönliches « es »", "« es » impersonnel s'utilise pour parler de la météo.", "Es regnet. Es ist kalt.",
      [["der Sommer","l'été","der"],["der Winter","l'hiver","der"],["regnen","pleuvoir","—"],["die Sonne","le soleil","die"]],
      [["« Es regnet » signifie :",["il fait froid","il pleut","il neige","il fait chaud"],1],
       ["« der Winter » signifie :",["l'été","l'automne","l'hiver","le printemps"],2],
       ["« die Sonne » signifie :",["la pluie","le soleil","le vent","la neige"],1]]],
    ["Hobbys und Freizeit", "gern + Verb", "« gern » après un verbe exprime le fait d'aimer faire quelque chose ; il se place juste après le verbe conjugué.", "Ich spiele gern Fußball.",
      [["gern","volontiers","—"],["lesen","lire","—"],["schwimmen","nager","—"],["das Hobby","le loisir","das"]],
      [["Où se place « gern » ?",["avant le verbe","juste après le verbe conjugué","en fin de phrase","en début de phrase"],1],
       ["« Ich lese gern » signifie :",["j'aime lire","je lis mal","je ne lis pas","j'ai lu"],0],
       ["« schwimmen » signifie :",["courir","nager","voler","marcher"],1]]],
    ["Der Akkusativ", "Der Akkusativ", "L'accusatif marque le complément d'objet direct. Seul l'article masculin change : der → den.", "Ich sehe den Mann.",
      [["den","le (masc. accusatif)","—"],["sehen","voir","—"],["kaufen","acheter","—"],["der Apfel","la pomme","der"]],
      [["À l'accusatif, « der » devient :",["die","das","den","dem"],2],
       ["« Ich kaufe den Apfel » : quel cas pour « den Apfel » ?",["nominatif","accusatif","datif","génitif"],1],
       ["« kaufen » signifie :",["vendre","acheter","voir","manger"],1]]],
    ["Modalverben: können, müssen, wollen", "Modalverben", "Le verbe modal se conjugue en 2e position ; le verbe principal reste à l'infinitif en fin de phrase.", "Ich muss heute arbeiten.",
      [["können","pouvoir","—"],["müssen","devoir","—"],["wollen","vouloir","—"],["dürfen","avoir le droit de","—"]],
      [["Où va le verbe à l'infinitif ?",["en 2e position","en fin de phrase","au début","il n'y en a pas"],1],
       ["« Ich muss arbeiten » signifie :",["je peux travailler","je veux travailler","je dois travailler","j'ai travaillé"],2],
       ["« dürfen » signifie :",["devoir","pouvoir (capacité)","avoir le droit de","vouloir"],2]]],
    ["Wegbeschreibung", "Imperativ", "L'impératif s'utilise pour donner des indications : forme « du » sans -st, forme « Sie » = infinitif + Sie.", "Gehen Sie geradeaus!",
      [["geradeaus","tout droit","—"],["links","à gauche","—"],["rechts","à droite","—"],["die Kreuzung","le carrefour","die"]],
      [["« links » signifie :",["tout droit","à gauche","à droite","au carrefour"],1],
       ["Impératif poli de « gehen » (Sie) :",["Geh!","Gehst!","Gehen Sie!","Geht!"],2],
       ["« die Kreuzung » signifie :",["la rue","le carrefour","le pont","la place"],1]]],
  ],
  A2: [
    ["Perfekt mit haben", "Perfekt mit haben", "La majorité des verbes forment le Perfekt avec « haben » + participe passé en fin de phrase.", "Ich habe Deutsch gelernt.",
      [["haben","avoir","—"],["gelernt","appris","—"],["gemacht","fait","—"],["gespielt","joué","—"]],
      [["« Ich habe gelernt » = ?",["j'apprends","j'ai appris","j'apprenais","j'apprendrai"],1],
       ["Participe passé de « machen » ?",["gemacht","gemachen","machte","gemachst"],0],
       ["Où va le participe passé ?",["en 2e position","en fin de phrase","au début","après le sujet"],1]]],
    ["Perfekt mit sein", "Perfekt mit sein", "Les verbes de mouvement ou de changement d'état forment le Perfekt avec « sein ».", "Ich bin nach Berlin gefahren.",
      [["gefahren","allé (véhicule)","—"],["gekommen","venu","—"],["gewesen","été","—"],["geworden","devenu","—"]],
      [["« Ich bin gekommen » = ?",["je viens","je suis venu","je viendrai","je venais"],1],
       ["Quels verbes utilisent « sein » ?",["tous","mouvement/changement d'état","modaux","réfléchis"],1],
       ["Participe passé de « sein » ?",["gesein","gewesen","gesist","geworden"],1]]],
    ["Trennbare Verben im Perfekt", "Trennbare Verben im Perfekt", "Le préfixe séparable se recolle devant « ge- ».", "Ich bin um 7 Uhr aufgestanden.",
      [["aufgestanden","levé","—"],["angekommen","arrivé","—"],["eingekauft","fait les courses","—"],["ferngesehen","regardé la télé","—"]],
      [["Participe de « aufstehen » ?",["gestanden auf","aufgestanden","aufgestehen","standauf"],1],
       ["« angekommen » vient de :",["ankommen","kommen","ankommt","kam an"],0],
       ["Où se place « ge- » ?",["avant le préfixe","après le préfixe","entre les deux","il disparaît"],2]]],
    ["Untrennbare Verben", "Untrennbare Verben", "Les préfixes be-, ge-, er-, ver-, zer-, ent-, emp- ne se séparent jamais et ne prennent pas de « ge- ».", "Ich habe das Buch verstanden.",
      [["verstehen","comprendre","—"],["verstanden","compris","—"],["besuchen","rendre visite","—"],["erklären","expliquer","—"]],
      [["Participe de « verstehen » ?",["geverstanden","verstanden","verstehet","geverstehen"],1],
       ["« besuchen » signifie :",["visiter/rendre visite","demander","expliquer","répondre"],0],
       ["Les préfixes inséparables prennent « ge- » ?",["oui","non","parfois","seulement au passé"],1]]],
    ["Dativ — Einführung", "Der Dativ", "Le datif marque le complément d'objet indirect. Les articles changent : dem (masc/neutre), der (fém).", "Ich gebe dem Kind ein Buch.",
      [["dem","au (masc./neutre datif)","—"],["geben","donner","—"],["helfen","aider","—"],["das Kind","l'enfant","das"]],
      [["Le datif marque :",["le sujet","le COD","le COI","le lieu"],2],
       ["« der » féminin au datif devient :",["die","der","dem","den"],1],
       ["« helfen » se construit avec :",["accusatif","datif","génitif","nominatif"],1]]],
    ["Präpositionen mit Dativ", "Präpositionen mit Dativ", "aus, bei, mit, nach, seit, von, zu sont toujours suivies du datif.", "Ich komme mit dem Bus.",
      [["mit","avec","—"],["bei","chez","—"],["nach","après / vers","—"],["seit","depuis","—"]],
      [["« mit » est suivi de :",["accusatif","datif","génitif","nominatif"],1],
       ["« seit » signifie :",["avec","chez","depuis","vers"],2],
       ["« bei » signifie :",["chez","avec","vers","depuis"],0]]],
    ["Präpositionen mit Akkusativ", "Präpositionen mit Akkusativ", "durch, für, gegen, ohne, um sont toujours suivies de l'accusatif.", "Das Geschenk ist für dich.",
      [["für","pour","—"],["ohne","sans","—"],["gegen","contre","—"],["durch","à travers","—"]],
      [["« für » est suivi de :",["datif","accusatif","génitif","nominatif"],1],
       ["« ohne » signifie :",["avec","sans","pour","contre"],1],
       ["« durch » signifie :",["autour de","à travers","contre","sans"],1]]],
    ["Wechselpräpositionen", "Wechselpräpositionen", "in, an, auf, über, unter, vor, hinter, neben, zwischen prennent l'accusatif (mouvement) ou le datif (position).", "Ich lege das Buch auf den Tisch. / Das Buch liegt auf dem Tisch.",
      [["auf","sur","—"],["unter","sous","—"],["zwischen","entre","—"],["hinter","derrière","—"]],
      [["Mouvement → quel cas ?",["datif","accusatif","génitif","nominatif"],1],
       ["Position fixe → quel cas ?",["datif","accusatif","génitif","nominatif"],0],
       ["« zwischen » signifie :",["derrière","devant","entre","sous"],2]]],
    ["Komparativ und Superlativ", "Komparativ und Superlativ", "Comparatif : adjectif + er. Superlatif : am + adjectif + sten.", "schnell → schneller → am schnellsten",
      [["schneller","plus rapide","—"],["größer","plus grand","—"],["am besten","le meilleur","—"],["als","que (comparaison)","—"]],
      [["Comparatif de « schnell » ?",["schnell","schneller","am schnellsten","schnellst"],1],
       ["« als » dans une comparaison signifie :",["comme","que","mais","donc"],1],
       ["Superlatif de « gut » ?",["guter","am gutsten","am besten","bester"],2]]],
    ["Der Körper und Gesundheit", "Reflexive Verben mit Dativ", "Certains verbes réfléchis utilisent le pronom au datif quand il y a un COD.", "Ich putze mir die Zähne.",
      [["der Kopf","la tête","der"],["der Arm","le bras","der"],["krank","malade","—"],["gesund","en bonne santé","—"]],
      [["« krank » signifie :",["en bonne santé","malade","fatigué","fort"],1],
       ["« der Arm » signifie :",["la tête","le bras","la jambe","le dos"],1],
       ["« Ich putze mir die Zähne » : « mir » est au :",["nominatif","accusatif","datif","génitif"],2]]],
    ["Beim Arzt", "Schmerzen ausdrücken", "« Ich habe Schmerzen » ou « es tut mir weh » expriment une douleur.", "Mein Bauch tut weh.",
      [["der Schmerz","la douleur","der"],["weh tun","faire mal","—"],["das Medikament","le médicament","das"],["die Apotheke","la pharmacie","die"]],
      [["« weh tun » signifie :",["guérir","faire mal","soigner","prescrire"],1],
       ["« die Apotheke » signifie :",["l'hôpital","le médecin","la pharmacie","la clinique"],2],
       ["« das Medikament » signifie :",["la maladie","le médicament","la douleur","la santé"],1]]],
    ["Wohnung suchen und Möbel", "es gibt vs. haben", "« es gibt » décrit l'existence générale, « haben » la possession.", "Es gibt einen Aufzug. / Die Wohnung hat zwei Zimmer.",
      [["die Miete","le loyer","die"],["der Aufzug","l'ascenseur","der"],["das Möbel","le meuble","das"],["umziehen","déménager","—"]],
      [["« die Miete » signifie :",["le loyer","l'ascenseur","le meuble","l'immeuble"],0],
       ["« umziehen » signifie :",["emménager","déménager","visiter","acheter"],1],
       ["« der Aufzug » signifie :",["l'escalier","l'ascenseur","le balcon","le garage"],1]]],
    ["Reisen und Verkehrsmittel", "mit + Verkehrsmittel", "On utilise « mit dem/der » pour un moyen de transport.", "Ich fahre mit dem Zug.",
      [["der Zug","le train","der"],["das Flugzeug","l'avion","das"],["das Ticket","le billet","das"],["buchen","réserver","—"]],
      [["« mit dem Zug » signifie :",["en avion","en train","en voiture","à pied"],1],
       ["« buchen » signifie :",["acheter","réserver","voyager","partir"],1],
       ["« das Ticket » signifie :",["le passeport","le billet","le bagage","le quai"],1]]],
    ["Am Bahnhof / Flughafen", "Wortschatz: Ankunft und Abfahrt", "« ankommen » (arriver) et « abfahren » (partir) sont des verbes à particule séparable.", "Der Zug kommt um 9 Uhr an.",
      [["der Bahnsteig","le quai","der"],["das Gepäck","les bagages","das"],["verspätet","en retard","—"],["pünktlich","à l'heure","—"]],
      [["« pünktlich » signifie :",["en retard","à l'heure","annulé","rapide"],1],
       ["« das Gepäck » signifie :",["le billet","les bagages","le quai","le vol"],1],
       ["« verspätet » signifie :",["annulé","à l'heure","en retard","direct"],2]]],
    ["Ferien und Urlaub", "Wortschatz: Urlaub", "« Urlaub » désigne les congés payés, « Ferien » les vacances scolaires.", "Ich mache zwei Wochen Urlaub.",
      [["der Urlaub","les congés","der"],["die Ferien","les vacances (scolaires)","die"],["entspannen","se détendre","—"],["der Strand","la plage","der"]],
      [["« der Strand » signifie :",["la montagne","la plage","la forêt","le lac"],1],
       ["« entspannen » signifie :",["travailler","voyager","se détendre","réserver"],2],
       ["« Urlaub » désigne surtout :",["les vacances scolaires","les congés payés","un jour férié","un week-end"],1]]],
    ["Post und Bank", "Wortschatz: Post und Bank", "Vocabulaire administratif utile pour les démarches courantes.", "Ich möchte ein Konto eröffnen.",
      [["das Konto","le compte","das"],["eröffnen","ouvrir","—"],["das Paket","le colis","das"],["die Briefmarke","le timbre","die"]],
      [["« das Konto » signifie :",["le colis","le compte","le timbre","le guichet"],1],
       ["« eröffnen » signifie :",["fermer","ouvrir","envoyer","payer"],1],
       ["« die Briefmarke » signifie :",["l'enveloppe","le timbre","le colis","la lettre"],1]]],
    ["Telefonieren", "Am Telefon", "Formules typiques : « Hier spricht... », « Kann ich bitte mit... sprechen? »", "Hier spricht Paul. Kann ich bitte mit Anna sprechen?",
      [["anrufen","appeler","—"],["zurückrufen","rappeler","—"],["die Nummer","le numéro","die"],["auflegen","raccrocher","—"]],
      [["« anrufen » signifie :",["décrocher","appeler","raccrocher","répondre"],1],
       ["« auflegen » signifie :",["appeler","attendre","raccrocher","composer"],2],
       ["« Hier spricht Paul » signifie :",["Paul écoute","Ici Paul","Paul répond","Paul demande"],1]]],
    ["Einladung und Verabredung", "Einladen und Vorschlagen", "« Möchtest du...? » et « Hast du Lust...? » servent à inviter/proposer.", "Hast du Lust, ins Kino zu gehen?",
      [["einladen","inviter","—"],["die Verabredung","le rendez-vous","die"],["vorschlagen","proposer","—"],["absagen","annuler","—"]],
      [["« absagen » signifie :",["confirmer","annuler","proposer","inviter"],1],
       ["« Hast du Lust...? » signifie :",["As-tu le temps ?","As-tu envie ?","As-tu peur ?","As-tu fini ?"],1],
       ["« die Verabredung » signifie :",["l'invitation","le rendez-vous","la fête","la sortie"],1]]],
    ["Nebensätze mit weil", "Kausalsätze mit weil", "« weil » (parce que) envoie le verbe conjugué en fin de subordonnée.", "Ich lerne Deutsch, weil ich studieren will.",
      [["weil","parce que","—"],["der Grund","la raison","der"],["deshalb","c'est pourquoi","—"],["denn","car","—"]],
      [["Où va le verbe après « weil » ?",["en 2e position","en fin de phrase","au début","il ne change pas"],1],
       ["« denn » se comporte comme :",["une subordonnée","une phrase indépendante","un adverbe","un article"],1],
       ["« deshalb » signifie :",["parce que","c'est pourquoi","cependant","bien que"],1]]],
    ["Nebensätze mit dass", "Objektsätze mit dass", "« dass » (que) introduit une complétive ; verbe en fin de proposition.", "Ich weiß, dass er Deutsch spricht.",
      [["dass","que","—"],["wissen","savoir","—"],["hoffen","espérer","—"],["glauben","croire","—"]],
      [["« Ich hoffe, dass... » signifie :",["je sais que","j'espère que","je crois que","je doute que"],1],
       ["Où va le verbe après « dass » ?",["en 2e position","en fin de phrase","au début","il ne change pas"],1],
       ["« glauben » signifie :",["savoir","espérer","croire","vouloir"],2]]],
    ["Nebensätze mit wenn", "Konditionalsätze mit wenn", "« wenn » introduit une condition ou une répétition temporelle.", "Wenn ich Zeit habe, lerne ich Deutsch.",
      [["wenn","si / quand (répétition)","—"],["falls","au cas où","—"],["immer wenn","chaque fois que","—"],["die Bedingung","la condition","die"]],
      [["« wenn » exprime :",["une cause","une condition","une conséquence","une opposition"],1],
       ["« falls » signifie :",["parce que","au cas où","bien que","pendant que"],1],
       ["« die Bedingung » signifie :",["la raison","la condition","la conséquence","l'habitude"],1]]],
    ["Indirekte Fragen", "Indirekte Fragen mit ob", "Pour une question fermée indirecte, on utilise « ob » (si) ; verbe en fin de proposition.", "Ich weiß nicht, ob er kommt.",
      [["ob","si (question indirecte)","—"],["fragen","demander","—"],["die Frage","la question","die"],["sich fragen","se demander","—"]],
      [["« ob » s'utilise pour :",["une question ouverte","une question fermée indirecte","une affirmation","une négation"],1],
       ["« sich fragen » signifie :",["répondre","se demander","demander","questionner"],1],
       ["« Ich weiß nicht, ob er kommt » : où va « kommt » ?",["en 2e position","en fin de phrase","au début","il ne change pas"],1]]],
    ["Das Studium und die Schule", "Wortschatz: Studium", "Vocabulaire académique pour parler de son parcours et ses projets d'études.", "Ich möchte Informatik studieren.",
      [["das Abitur","le bac","das"],["sich einschreiben","s'inscrire","—"],["das Stipendium","la bourse","das"],["die Fakultät","la faculté","die"]],
      [["« das Abitur » signifie :",["l'université","le bac","la bourse","l'inscription"],1],
       ["« das Stipendium » signifie :",["la faculté","la bourse","le diplôme","l'examen"],1],
       ["« sich einschreiben » signifie :",["étudier","s'inscrire","enseigner","réviser"],1]]],
    ["Zukunft mit werden", "Futur I mit werden", "werden (conjugué) + infinitif en fin de phrase exprime le futur.", "Ich werde in Deutschland studieren.",
      [["werden","aller (futur)","—"],["die Zukunft","l'avenir","die"],["planen","planifier","—"],["vorhaben","avoir l'intention de","—"]],
      [["Le futur se forme avec :",["haben + participe","sein + participe","werden + infinitif","würde + infinitif"],2],
       ["« die Zukunft » signifie :",["le passé","le présent","l'avenir","le projet"],2],
       ["« vorhaben » signifie :",["avoir peur","avoir l'intention de","avoir besoin de","avoir raison"],1]]],
  ],
  B1: [
    ["Präteritum: regelmäßige Verben", "Präteritum regelmäßiger Verben", "On ajoute -te aux terminaisons du radical.", "Ich lernte gestern Deutsch.",
      [["lernte","apprenait","—"],["spielte","jouait","—"],["machte","faisait","—"],["wohnte","habitait","—"]],
      [["Prétérit de « lernen » (ich) ?",["lernte","gelernt","lerne","lernst"],0],
       ["Le prétérit s'utilise surtout :",["à l'oral","à l'écrit/récit","au futur","à l'impératif"],1],
       ["« machte » vient de :",["machen","mögen","müssen","malen"],0]]],
    ["Präteritum: unregelmäßige Verben", "Präteritum unregelmäßiger Verben", "Ces verbes changent de radical et se mémorisent par cœur.", "gehen → ging / kommen → kam",
      [["ging","allait","—"],["sah","voyait","—"],["kam","venait","—"],["hatte","avait","—"]],
      [["Prétérit de « gehen » ?",["gehte","ging","gegangen","geht"],1],
       ["Prétérit de « haben » ?",["habte","hatte","hate","gehabt"],1],
       ["« kam » vient de :",["kommen","können","kennen","kaufen"],0]]],
    ["Plusquamperfekt", "Plusquamperfekt", "hatte/war (prétérit) + participe passé exprime une action antérieure à une autre action passée.", "Ich hatte schon gegessen, als er ankam.",
      [["hatte gegessen","avait mangé","—"],["war gegangen","était allé","—"],["bevor","avant que","—"],["nachdem","après que","—"]],
      [["Le plus-que-parfait exprime :",["le futur","une action antérieure au passé","le présent","une hypothèse"],1],
       ["« nachdem » signifie :",["avant que","pendant que","après que","parce que"],2],
       ["Formation : haben/sein au... + participe ?",["présent","prétérit","futur","impératif"],1]]],
    ["Relativsätze im Nominativ/Akkusativ", "Relativpronomen im Nominativ/Akkusativ", "Le pronom relatif s'accorde en genre/nombre avec l'antécédent et en cas avec sa fonction.", "Der Mann, der dort steht, ist mein Lehrer.",
      [["der (relatif masc.)","qui / que","—"],["die (relatif fém.)","qui / que","—"],["das (relatif neutre)","qui / que","—"],["den (relatif masc. Akk.)","que","—"]],
      [["« Der Mann, der dort steht » : « der » est au :",["nominatif","accusatif","datif","génitif"],0],
       ["« Das Buch, das ich lese » : quel genre pour « Buch » ?",["masculin","féminin","neutre","pluriel"],2],
       ["Le pronom relatif s'accorde en genre avec :",["le verbe","l'antécédent","le sujet","le cas"],1]]],
    ["Relativsätze im Dativ/Genitiv", "Relativpronomen im Dativ/Genitiv", "Au datif : dem/der/dem/denen. Au génitif : dessen/deren.", "Die Frau, der ich geholfen habe... / Der Mann, dessen Auto...",
      [["dem (relatif datif)","à qui","—"],["dessen","dont (masc./neutre)","—"],["deren","dont (fém./pl.)","—"],["denen","à qui (pluriel)","—"]],
      [["« dessen » s'utilise pour :",["le sujet","la possession (masc./neutre)","l'objet direct","le lieu"],1],
       ["Relatif datif pluriel :",["dem","der","denen","dessen"],2],
       ["« deren » s'utilise pour :",["masc. singulier","fém./pluriel possession","neutre singulier","datif"],1]]],
    ["Genitiv — Einführung", "Der Genitiv", "Le génitif marque la possession : des/eines pour masc/neutre (+s au nom), der/einer pour féminin.", "das Auto des Lehrers / die Farbe der Wand",
      [["des","du (masc./neutre génitif)","—"],["der (fém. génitif)","de la","—"],["wegen","à cause de","—"],["statt","au lieu de","—"]],
      [["Génitif masculin singulier de l'article :",["der","des","dem","den"],1],
       ["« wegen » est suivi de :",["nominatif","accusatif","datif","génitif"],3],
       ["Génitif féminin de l'article :",["die","der","das","den"],1]]],
    ["Adjektivdeklination nach bestimmtem Artikel", "Adjektivdeklination (bestimmt)", "Après der/die/das, l'adjectif prend -e ou -en selon le cas (déclinaison faible).", "der große Mann, die große Frau, das große Kind",
      [["groß","grand","—"],["klein","petit","—"],["schön","beau","—"],["neu","nouveau","—"]],
      [["« der ___ Mann » (groß) au nominatif :",["große","großer","großen","groß"],0],
       ["Après l'article défini, l'adjectif suit la déclinaison :",["forte","faible","mixte","aucune"],1],
       ["« das kleine Kind » : quelle terminaison ?",["-e","-er","-en","-es"],0]]],
    ["Adjektivdeklination nach unbestimmtem Artikel", "Adjektivdeklination (unbestimmt)", "Après ein/eine, l'adjectif suit la déclinaison mixte.", "ein großer Mann, eine große Frau, ein großes Kind",
      [["ein großer","un grand (masc. nom.)","—"],["eine große","une grande (fém.)","—"],["ein großes","un grand (neutre)","—"],["jung","jeune","—"]],
      [["« ein ___ Mann » (groß) au nominatif :",["große","großer","großen","groß"],1],
       ["« eine ___ Frau » (jung) au nominatif :",["junger","junge","jungen","jung"],1],
       ["La déclinaison après « ein » est dite :",["forte","faible","mixte","neutre"],2]]],
    ["Adjektivdeklination ohne Artikel", "Adjektivdeklination (ohne Artikel)", "Sans article, l'adjectif porte lui-même les marques du cas (déclinaison forte).", "guter Wein, frische Milch, kaltes Wasser",
      [["guter Wein","du bon vin","—"],["frische Milch","du lait frais","—"],["kaltes Wasser","de l'eau froide","—"],["warmes Brot","du pain chaud","—"]],
      [["Sans article, l'adjectif suit la déclinaison :",["faible","forte","mixte","aucune"],1],
       ["« ___ Wein » (gut) sans article, nominatif masc. :",["gute","guter","guten","gutes"],1],
       ["« ___ Wasser » (kalt) sans article, neutre :",["kalte","kalter","kalten","kaltes"],3]]],
    ["Konjunktiv II — Höflichkeit und Wünsche", "Konjunktiv II für Höflichkeit und Wünsche", "würde + infinitif (ou hätte/wäre/könnte) adoucit une demande ou exprime un souhait.", "Ich hätte gern einen Kaffee. Könntest du mir helfen?",
      [["würde","-rais (conditionnel)","—"],["hätte gern","voudrais bien","—"],["könnte","pourrait","—"],["wäre","serait","—"]],
      [["« Ich hätte gern... » signifie :",["j'ai","je voudrais","j'avais","j'aurai"],1],
       ["« Könntest du mir helfen? » signifie :",["Tu m'aides","Pourrais-tu m'aider ?","Tu dois m'aider","Tu veux m'aider"],1],
       ["Le Konjunktiv II sert notamment à :",["raconter le passé","exprimer un ordre","adoucir une demande","décrire un lieu"],2]]],
    ["Passiv — Präsens", "Passiv im Präsens", "werden (présent) + participe passé met l'accent sur l'action plutôt que sur l'agent.", "Das Buch wird gelesen.",
      [["wird gelesen","est lu","—"],["wird gebaut","est construit","—"],["wird gemacht","est fait","—"],["von","par (agent du passif)","—"]],
      [["Le passif présent se forme avec :",["haben+participe","sein+participe","werden(présent)+participe","würde+infinitif"],2],
       ["« von » introduit :",["le lieu","l'agent (qui fait l'action)","le temps","le but"],1],
       ["« Das Haus wird gebaut » signifie :",["la maison construit","la maison est construite","la maison a construit","la maison construira"],1]]],
    ["Passiv — Präteritum", "Passiv im Präteritum", "wurde (prétérit de werden) + participe passé exprime le passif au passé.", "Das Haus wurde 1990 gebaut.",
      [["wurde gebaut","a été construit","—"],["wurde gegründet","a été fondé","—"],["wurde entdeckt","a été découvert","—"],["damals","à l'époque","—"]],
      [["Passif prétérit = wurde + :",["infinitif","participe passé","présent","Konjunktiv"],1],
       ["« wurde entdeckt » signifie :",["découvrira","est découvert","a été découvert","découvrait"],2],
       ["« damals » signifie :",["aujourd'hui","demain","à l'époque","bientôt"],2]]],
    ["Meinung äußern", "Meinung äußern", "« Meiner Meinung nach », « Ich finde, dass » introduisent une opinion.", "Meiner Meinung nach ist Deutsch nicht so schwer.",
      [["meiner Meinung nach","à mon avis","—"],["finden","trouver (avoir une opinion)","—"],["die Ansicht","le point de vue","die"],["zustimmen","être d'accord","—"]],
      [["« zustimmen » signifie :",["contredire","être d'accord","douter","ignorer"],1],
       ["« die Ansicht » signifie :",["le point de vue","le fait","la question","la réponse"],0],
       ["« Ich finde, dass... » introduit :",["un fait","une opinion","une question","un ordre"],1]]],
    ["Vor- und Nachteile darstellen", "Vor- und Nachteile darstellen", "« Ein Vorteil ist... », « Einerseits... andererseits... » structurent une argumentation équilibrée.", "Einerseits ist es teuer, andererseits spart man Zeit.",
      [["der Vorteil","l'avantage","der"],["der Nachteil","l'inconvénient","der"],["einerseits","d'un côté","—"],["andererseits","d'un autre côté","—"]],
      [["« der Nachteil » signifie :",["l'avantage","l'inconvénient","la solution","le problème"],1],
       ["« einerseits...andererseits » signifie :",["premièrement...deuxièmement","d'un côté...de l'autre","parce que...donc","bien que...cependant"],1],
       ["« der Vorteil » signifie :",["l'inconvénient","l'avantage","le résultat","le choix"],1]]],
    ["Berufsleben und Bewerbung", "Wortschatz: Bewerbung", "Vocabulaire pour parler de sa recherche d'emploi ou de stage.", "Ich bewerbe mich um ein Praktikum.",
      [["sich bewerben","postuler","—"],["das Praktikum","le stage","das"],["die Erfahrung","l'expérience","die"],["die Stelle","le poste","die"]],
      [["« sich bewerben » signifie :",["embaucher","postuler","démissionner","travailler"],1],
       ["« das Praktikum » signifie :",["le CDI","le stage","le salaire","l'entretien"],1],
       ["« die Stelle » signifie :",["le poste","l'entreprise","le salaire","le contrat"],0]]],
    ["Der Lebenslauf", "Wortschatz: Lebenslauf", "Vocabulaire pour rédiger et présenter son CV.", "Mein Lebenslauf zeigt meine Ausbildung und Erfahrung.",
      [["der Lebenslauf","le CV","der"],["die Ausbildung","la formation","die"],["die Fähigkeit","la compétence","die"],["das Zeugnis","le diplôme / relevé","das"]],
      [["« die Ausbildung » signifie :",["le CV","la formation","le poste","l'entretien"],1],
       ["« die Fähigkeit » signifie :",["la faiblesse","la compétence","l'expérience","la formation"],1],
       ["« das Zeugnis » signifie :",["le CV","le diplôme/relevé","l'entretien","le poste"],1]]],
    ["Umwelt und Nachhaltigkeit", "Wortschatz: Umwelt", "Vocabulaire lié à l'environnement, sujet fréquent en production écrite B1.", "Wir müssen die Umwelt schützen.",
      [["die Umwelt","l'environnement","die"],["schützen","protéger","—"],["der Müll","les déchets","der"],["nachhaltig","durable","—"]],
      [["« schützen » signifie :",["polluer","protéger","jeter","recycler"],1],
       ["« nachhaltig » signifie :",["dangereux","polluant","durable","rapide"],2],
       ["« der Müll » signifie :",["l'air","l'eau","les déchets","la nature"],2]]],
    ["Medien und Nachrichten", "Wortschatz: Medien", "Vocabulaire pour parler des médias et de l'actualité.", "Ich informiere mich über die Nachrichten im Internet.",
      [["die Nachricht","la nouvelle","die"],["die Zeitung","le journal","die"],["das Internet","l'internet","das"],["sich informieren","s'informer","—"]],
      [["« sich informieren » signifie :",["informer quelqu'un","s'informer","désinformer","ignorer"],1],
       ["« die Zeitung » signifie :",["la télévision","le journal","la radio","l'actualité"],1],
       ["« die Nachricht » signifie :",["le journal","la nouvelle","le média","l'article"],1]]],
    ["Kultur und Traditionen", "Wortschatz: Kultur", "Vocabulaire pour comparer coutumes et traditions entre pays.", "In Deutschland gibt es viele Traditionen.",
      [["die Tradition","la tradition","die"],["das Fest","la fête","das"],["feiern","fêter","—"],["der Brauch","la coutume","der"]],
      [["« feiern » signifie :",["organiser","fêter","inviter","annuler"],1],
       ["« der Brauch » signifie :",["la fête","la coutume","la religion","la culture"],1],
       ["« das Fest » signifie :",["la coutume","la tradition","la fête","le festival de musique"],2]]],
    ["Doppelkonjunktionen", "Doppelkonjunktionen", "sowohl...als auch, entweder...oder, weder...noch relient deux éléments.", "Ich spreche sowohl Deutsch als auch Englisch.",
      [["sowohl...als auch","à la fois...et","—"],["entweder...oder","soit...soit","—"],["weder...noch","ni...ni","—"],["nicht nur...sondern auch","pas seulement...mais aussi","—"]],
      [["« weder...noch » signifie :",["soit...soit","ni...ni","à la fois...et","pas seulement...mais aussi"],1],
       ["« entweder...oder » signifie :",["ni...ni","soit...soit","à la fois...et","bien que"],1],
       ["« sowohl...als auch » signifie :",["ni...ni","soit...soit","à la fois...et","mais"],2]]],
    ["Indirekte Rede — Einführung", "Indirekte Rede — Einführung", "Le discours indirect rapporte les paroles de quelqu'un, souvent avec « dass » ou au Konjunktiv I à l'écrit.", "Er sagt, dass er müde ist. / Er sagt, er sei müde.",
      [["sagen","dire","—"],["berichten","rapporter","—"],["behaupten","affirmer","—"],["erwähnen","mentionner","—"]],
      [["« behaupten » signifie :",["demander","affirmer","douter","nier"],1],
       ["« erwähnen » signifie :",["mentionner","cacher","répéter","traduire"],0],
       ["Le discours indirect rapporte :",["une question directe","les paroles de quelqu'un","une description","un ordre direct"],1]]],
    ["Textzusammenfassung schreiben", "Textzusammenfassung schreiben", "Un résumé reprend l'idée principale avec ses propres mots, souvent au présent.", "Der Text handelt von... Der Autor erklärt, dass...",
      [["zusammenfassen","résumer","—"],["handeln von","traiter de","—"],["der Autor","l'auteur","der"],["die Hauptidee","l'idée principale","die"]],
      [["« handeln von » signifie :",["conclure sur","traiter de","commencer par","critiquer"],1],
       ["« die Hauptidee » signifie :",["le titre","l'idée principale","la conclusion","l'auteur"],1],
       ["Un résumé s'écrit généralement :",["avec les mots exacts du texte","avec ses propres mots","plus long que l'original","au futur"],1]]],
    ["Vor- und Nachteile des Studiums im Ausland", "Wortschatz: Studium im Ausland", "Vocabulaire pour discuter des avantages/inconvénients d'étudier à l'étranger.", "Ein Vorteil, im Ausland zu studieren, ist die neue Kultur.",
      [["im Ausland","à l'étranger","—"],["Erfahrung sammeln","acquérir de l'expérience","—"],["das Heimweh","le mal du pays","das"],["sich anpassen","s'adapter","—"]],
      [["« das Heimweh » signifie :",["le voyage","le mal du pays","la nostalgie (générale)","l'expérience"],1],
       ["« sich anpassen » signifie :",["refuser","s'adapter","voyager","étudier"],1],
       ["« im Ausland » signifie :",["à l'étranger","chez soi","à l'université","en vacances"],0]]],
    ["Interkulturelle Kommunikation", "Wortschatz: interkulturelle Kommunikation", "Vocabulaire pour discuter des différences culturelles.", "Man muss tolerant und offen sein.",
      [["tolerant","tolérant","—"],["das Vorurteil","le préjugé","das"],["das Missverständnis","le malentendu","das"],["respektieren","respecter","—"]],
      [["« das Vorurteil » signifie :",["le respect","le préjugé","la tolérance","la différence"],1],
       ["« das Missverständnis » signifie :",["le malentendu","l'accord","la culture","la communication"],0],
       ["« respektieren » signifie :",["ignorer","respecter","juger","critiquer"],1]]],
  ],
  B2: [
    ["Passiv mit Modalverben", "Passiv mit Modalverben", "Modalverbe conjugué + participe passé + werden (infinitif) en fin de phrase.", "Das Problem muss gelöst werden.",
      [["muss gelöst werden","doit être résolu","—"],["kann verbessert werden","peut être amélioré","—"],["soll gemacht werden","doit être fait","—"],["das Problem","le problème","das"]],
      [["« Das muss gemacht werden » signifie :",["ça doit être fait","ça a été fait","ça peut être fait","ça sera fait"],0],
       ["Structure : modal + participe + ?",["haben","sein","werden","würde"],2],
       ["« gelöst » vient de :",["lösen","legen","liegen","loben"],0]]],
    ["Konjunktiv II — Hypothesen (Irrealis)", "Konjunktiv II — Irrealis", "Exprime une hypothèse contraire à la réalité : wäre/hätte + participe pour le passé irréel.", "Wenn ich mehr Zeit gehabt hätte, wäre ich gekommen.",
      [["hätte...gehabt","aurait eu","—"],["wäre...gekommen","serait venu","—"],["falls","au cas où","—"],["sonst","sinon","—"]],
      [["L'irréel du passé se forme avec :",["würde+infinitif","hätte/wäre+participe","werden+participe","haben+infinitif"],1],
       ["« sonst » signifie :",["donc","sinon","parce que","pourtant"],1],
       ["« Wenn ich Zeit gehabt hätte » signifie :",["si j'ai le temps","si j'avais eu le temps","si j'ai eu le temps","si j'aurai le temps"],1]]],
    ["Konjunktiv I — Indirekte Rede", "Konjunktiv I für die indirekte Rede", "Utilisé surtout à l'écrit journalistique pour marquer la distance avec les propos rapportés.", "Er sagte, er sei krank und habe keine Zeit.",
      [["sei","soit (Konj. I de sein)","—"],["habe","ait (Konj. I de haben)","—"],["werde","(Konj. I de werden)","—"],["angeblich","soi-disant","—"]],
      [["Le Konjunktiv I s'utilise surtout :",["à l'oral familier","à l'écrit journalistique","à l'impératif","au futur"],1],
       ["« angeblich » signifie :",["certainement","soi-disant","jamais","toujours"],1],
       ["« er sei krank » = discours indirect de :",["er ist krank","er war krank","er wird krank","er ist krank gewesen"],0]]],
    ["Nominalisierung von Verben", "Nominalisierung von Verben", "Transformer un verbe en nom (souvent avec -ung) rend le style plus formel/académique.", "entwickeln → die Entwicklung",
      [["die Entwicklung","le développement","die"],["die Untersuchung","l'examen / l'étude","die"],["die Anwendung","l'application","die"],["die Verbesserung","l'amélioration","die"]],
      [["Nominalisation de « entwickeln » ?",["die Entwicklung","der Entwickler","das Entwickeln","die Entwickelung"],0],
       ["« die Untersuchung » vient de :",["untersuchen","unterschreiben","unterrichten","unterstützen"],0],
       ["Le style nominal est plus :",["oral","formel","simple","court"],1]]],
    ["Funktionsverbgefüge", "Funktionsverbgefüge", "Combinaisons figées verbe+nom (au lieu d'un verbe simple), typiques du style formel.", "eine Entscheidung treffen (= entscheiden)",
      [["eine Entscheidung treffen","prendre une décision","—"],["in Frage stellen","remettre en question","—"],["zur Verfügung stehen","être disponible","—"],["Rücksicht nehmen auf","tenir compte de","—"]],
      [["« eine Entscheidung treffen » = quel verbe simple ?",["entscheiden","denken","machen","wählen"],0],
       ["« in Frage stellen » signifie :",["confirmer","remettre en question","répondre","ignorer"],1],
       ["« zur Verfügung stehen » signifie :",["être occupé","être disponible","être fermé","être utile"],1]]],
    ["Erweiterte Partizipialattribute", "Erweiterte Partizipialattribute", "Un participe avec ses compléments placé avant le nom, fréquent en style académique.", "der von der Regierung geplante Vertrag",
      [["geplant","planifié","—"],["der Vertrag","le contrat","der"],["die Regierung","le gouvernement","die"],["betreffend","concernant","—"]],
      [["« der geplante Vertrag » signifie :",["le contrat qui planifie","le contrat planifié","le contrat en planification","le contrat à planifier"],1],
       ["« die Regierung » signifie :",["le contrat","le gouvernement","la loi","l'administration"],1],
       ["Les Partizipialattribute sont typiques :",["de l'oral familier","des textes académiques","des SMS","de la poésie"],1]]],
    ["Obwohl, trotzdem, dennoch", "Konzessive Konnektoren", "« obwohl » (subordonnée, verbe en fin), « trotzdem »/« dennoch » (adverbes, en 2e position).", "Obwohl es regnet, gehe ich raus.",
      [["obwohl","bien que","—"],["trotzdem","quand même","—"],["dennoch","néanmoins","—"],["allerdings","cependant","—"]],
      [["« obwohl » introduit :",["une cause","une subordonnée d'opposition","une conséquence","une condition"],1],
       ["« trotzdem » est :",["une subordonnée","un adverbe en 2e position","une préposition","un article"],1],
       ["« allerdings » signifie :",["donc","cependant","parce que","ensuite"],1]]],
    ["Kausale, konzessive, konditionale Sätze", "Satzverbindungen im Überblick", "da/weil (cause), obwohl (opposition), wenn/falls (condition) structurent l'argumentation complexe.", "Da die Zeit fehlt, verschieben wir das Treffen.",
      [["da","étant donné que","—"],["angesichts","vu / étant donné","—"],["vorausgesetzt, dass","à condition que","—"],["es sei denn","à moins que","—"]],
      [["« da » en début de phrase signifie :",["alors","étant donné que","là","ici"],1],
       ["« es sei denn » signifie :",["à condition que","à moins que","bien que","parce que"],1],
       ["« angesichts » signifie :",["malgré","vu / étant donné","après","avant"],1]]],
    ["Wissenschaftliches Schreiben — Einführung", "Wissenschaftliches Schreiben — Einführung", "Le style académique évite le « ich », préfère la voix passive et les formulations nominales.", "Es wird gezeigt, dass...",
      [["das Ergebnis","le résultat","das"],["die Methode","la méthode","die"],["untersuchen","examiner","—"],["feststellen","constater","—"]],
      [["Le style académique préfère :",["le « ich »","la voix passive","l'impératif","le style oral"],1],
       ["« feststellen » signifie :",["supposer","constater","douter","ignorer"],1],
       ["« die Methode » signifie :",["le résultat","la méthode","l'hypothèse","la conclusion"],1]]],
    ["Grafiken und Statistiken beschreiben", "Grafiken beschreiben", "Vocabulaire pour décrire une tendance : steigen, sinken, sich stabilisieren.", "Die Zahlen sind stark gestiegen.",
      [["steigen","augmenter","—"],["sinken","diminuer","—"],["sich stabilisieren","se stabiliser","—"],["der Anstieg","la hausse","der"]],
      [["« sinken » signifie :",["augmenter","diminuer","se stabiliser","fluctuer"],1],
       ["« der Anstieg » signifie :",["la baisse","la hausse","la stabilité","la moyenne"],1],
       ["« sich stabilisieren » signifie :",["augmenter fortement","diminuer fortement","se stabiliser","disparaître"],2]]],
    ["Informatik-Fachwortschatz: Programmierung", "Fachwortschatz: Programmierung", "Vocabulaire technique utile pour des études d'informatique en allemand.", "Ich schreibe ein Programm in Python.",
      [["der Quellcode","le code source","der"],["die Schleife","la boucle","die"],["die Variable","la variable","die"],["debuggen","déboguer","—"]],
      [["« die Schleife » signifie :",["la fonction","la boucle","la variable","l'erreur"],1],
       ["« der Quellcode » signifie :",["le programme final","le code source","le compilateur","le langage"],1],
       ["« debuggen » signifie :",["compiler","exécuter","déboguer","installer"],2]]],
    ["Informatik-Fachwortschatz: Netzwerke und Sicherheit", "Fachwortschatz: Netzwerke und Sicherheit", "Vocabulaire technique lié aux réseaux et à la cybersécurité.", "Das Netzwerk wurde gehackt.",
      [["der Server","le serveur","der"],["verschlüsseln","chiffrer","—"],["das Passwort","le mot de passe","das"],["der Angriff","l'attaque","der"]],
      [["« verschlüsseln » signifie :",["déchiffrer","chiffrer","pirater","partager"],1],
       ["« der Angriff » signifie :",["la défense","l'attaque","le réseau","le serveur"],1],
       ["« das Passwort » signifie :",["le nom d'utilisateur","le mot de passe","le compte","le fichier"],1]]],
    ["E-Mails formell schreiben", "Formelle E-Mails", "Formules d'ouverture (Sehr geehrte...) et de clôture (Mit freundlichen Grüßen).", "Sehr geehrte Damen und Herren, ... Mit freundlichen Grüßen",
      [["sehr geehrte/r","cher/chère (formel)","—"],["mit freundlichen Grüßen","cordialement","—"],["anbei","ci-joint","—"],["bezüglich","concernant","—"]],
      [["« mit freundlichen Grüßen » = ?",["salut","cordialement","à bientôt","merci"],1],
       ["« anbei » signifie :",["ci-joint","ci-dessus","ci-dessous","en pièce séparée"],0],
       ["« bezüglich » signifie :",["malgré","concernant","sauf","depuis"],1]]],
    ["Ein Essay strukturieren", "Einen Essay strukturieren", "Introduction (thèse), développement (arguments+exemples), conclusion (synthèse).", "Zunächst..., Außerdem..., Zusammenfassend lässt sich sagen...",
      [["zunächst","d'abord","—"],["außerdem","de plus","—"],["zusammenfassend","pour résumer","—"],["die These","la thèse","die"]],
      [["« zusammenfassend » introduit :",["l'introduction","un exemple","la conclusion","une opposition"],2],
       ["« die These » signifie :",["l'exemple","la thèse","la conclusion","l'introduction"],1],
       ["« außerdem » signifie :",["cependant","de plus","donc","enfin"],1]]],
    ["Pro- und Contra-Argumentation", "Pro- und Contra-Argumentation", "Structurer un texte argumentatif équilibré avec des connecteurs d'opposition/addition.", "Für diese These spricht... Dagegen spricht...",
      [["dafür sprechen","plaider en faveur de","—"],["dagegen sprechen","plaider contre","—"],["das Argument","l'argument","das"],["überzeugen","convaincre","—"]],
      [["« überzeugen » signifie :",["douter","convaincre","refuser","ignorer"],1],
       ["« dagegen sprechen » signifie :",["être pour","être contre","être neutre","être d'accord"],1],
       ["« das Argument » signifie :",["la thèse","l'argument","la conclusion","l'exemple"],1]]],
    ["Debattieren und Widersprechen", "Widersprechen und debattieren", "« Ich bin anderer Meinung » ou « Das stimmt nicht ganz » permettent de contredire poliment.", "Ich bin da anderer Meinung.",
      [["widersprechen","contredire","—"],["anderer Meinung sein","être d'un autre avis","—"],["zugeben","admettre","—"],["das Gegenargument","le contre-argument","das"]],
      [["« widersprechen » signifie :",["confirmer","contredire","expliquer","résumer"],1],
       ["« zugeben » signifie :",["nier","admettre","ignorer","douter"],1],
       ["« das Gegenargument » signifie :",["l'exemple","le contre-argument","la thèse principale","la conclusion"],1]]],
    ["Bewerbungsgespräch führen", "Wortschatz: Vorstellungsgespräch", "Vocabulaire pour se préparer à un entretien d'embauche.", "Warum möchten Sie bei uns arbeiten?",
      [["das Vorstellungsgespräch","l'entretien d'embauche","das"],["die Stärke","le point fort","die"],["die Schwäche","le point faible","die"],["überzeugend","convaincant","—"]],
      [["« die Stärke » signifie :",["le point faible","le point fort","le salaire","le poste"],1],
       ["« überzeugend » signifie :",["ennuyeux","convaincant","faible","inutile"],1],
       ["« das Vorstellungsgespräch » signifie :",["le CV","l'entretien d'embauche","le contrat","le stage"],1]]],
    ["Wirtschaft und Arbeitsmarkt", "Wortschatz: Wirtschaft", "Vocabulaire économique, utile pour comprendre articles de presse et débats.", "Die Arbeitslosigkeit ist gesunken.",
      [["die Arbeitslosigkeit","le chômage","die"],["das Wachstum","la croissance","das"],["die Firma","l'entreprise","die"],["der Markt","le marché","der"]],
      [["« die Arbeitslosigkeit » signifie :",["l'emploi","le chômage","le salaire","le marché"],1],
       ["« das Wachstum » signifie :",["la baisse","la croissance","la crise","la stabilité"],1],
       ["« der Markt » signifie :",["l'entreprise","le marché","le salaire","le produit"],1]]],
    ["Politik und Gesellschaft", "Wortschatz: Politik und Gesellschaft", "Vocabulaire pour suivre l'actualité politique et sociale.", "Die Regierung hat ein neues Gesetz beschlossen.",
      [["das Gesetz","la loi","das"],["die Wahl","l'élection","die"],["die Gesellschaft","la société","die"],["beschließen","décider","—"]],
      [["« die Wahl » signifie :",["la loi","l'élection","le gouvernement","la société"],1],
       ["« beschließen » signifie :",["proposer","décider","refuser","voter"],1],
       ["« das Gesetz » signifie :",["la loi","la règle","le droit","le tribunal"],0]]],
    ["Wissenschaft und Forschung", "Wortschatz: Wissenschaft und Forschung", "Vocabulaire académique pour parler de recherche scientifique.", "Die Forscher haben eine neue Studie veröffentlicht.",
      [["die Forschung","la recherche","die"],["der Forscher","le chercheur","der"],["die Studie","l'étude","die"],["veröffentlichen","publier","—"]],
      [["« veröffentlichen » signifie :",["rechercher","publier","étudier","découvrir"],1],
       ["« die Studie » signifie :",["le chercheur","l'étude","la recherche (activité)","la découverte"],1],
       ["« der Forscher » signifie :",["l'étudiant","le chercheur","le professeur","l'auteur"],1]]],
    ["Redewendungen und Idiome", "Redewendungen", "Les expressions idiomatiques ne se traduisent pas mot à mot.", "Das ist mir Wurst. (= Ça m'est égal.)",
      [["das ist mir Wurst","ça m'est égal","—"],["die Daumen drücken","croiser les doigts","—"],["ins Wasser fallen","tomber à l'eau (échouer)","—"],["den Nagel auf den Kopf treffen","mettre le doigt dessus","—"]],
      [["« das ist mir Wurst » signifie :",["j'ai faim","ça m'est égal","je suis fâché","c'est délicieux"],1],
       ["« die Daumen drücken » signifie :",["applaudir","croiser les doigts","pointer du doigt","compter"],1],
       ["« ins Wasser fallen » (au figuré) signifie :",["réussir","tomber malade","échouer / être annulé","nager"],2]]],
    ["Textanalyse: Zeitungsartikel", "Textanalyse: Zeitungsartikel", "Identifier la thèse de l'auteur, les arguments, et le ton (neutre, critique, ironique).", "Der Journalist kritisiert in seinem Artikel...",
      [["der Journalist","le journaliste","der"],["kritisieren","critiquer","—"],["der Standpunkt","le point de vue","der"],["sachlich","objectif","—"]],
      [["« sachlich » signifie :",["subjectif","objectif","ironique","émotionnel"],1],
       ["« der Standpunkt » signifie :",["le titre","le point de vue","l'article","le journaliste"],1],
       ["« kritisieren » signifie :",["féliciter","critiquer","ignorer","résumer"],1]]],
    ["Komplexe Texte zusammenfassen", "Komplexe Texte zusammenfassen", "Distinguer idée principale et détails secondaires ; reformuler sans copier les phrases.", "Der Text lässt sich wie folgt zusammenfassen...",
      [["die Kernaussage","le message principal","die"],["der Nebenaspekt","l'aspect secondaire","der"],["wiedergeben","restituer","—"],["kürzen","raccourcir","—"]],
      [["« die Kernaussage » signifie :",["un détail","le message principal","la conclusion","l'auteur"],1],
       ["« kürzen » signifie :",["allonger","raccourcir","traduire","copier"],1],
       ["« wiedergeben » signifie :",["inventer","restituer","cacher","ignorer"],1]]],
    ["Vortrag halten", "Einen Vortrag halten", "Structurer une présentation orale : introduction, plan annoncé, transitions, conclusion.", "Zunächst werde ich..., dann..., abschließend...",
      [["der Vortrag","l'exposé","der"],["die Gliederung","le plan","die"],["abschließend","pour conclure","—"],["das Publikum","le public","das"]],
      [["« die Gliederung » signifie :",["la conclusion","le plan","l'introduction","le public"],1],
       ["« abschließend » signifie :",["d'abord","ensuite","pour conclure","par exemple"],2],
       ["« das Publikum » signifie :",["l'orateur","le public","le sujet","le titre"],1]]],
  ],
  C1: [
    ["Konjunktiv II als Stilmittel der Distanzierung", "Konjunktiv II als Distanzierungsmittel", "Utilisé pour rapporter une affirmation sans la valider soi-même, surtout à l'écrit journalistique/académique.", "Der Politiker sagte, die Lage würde sich verbessern.",
      [["würde sich verbessern","s'améliorerait","—"],["angeblich","soi-disant","—"],["vermeintlich","prétendu","—"],["distanzieren","prendre ses distances","—"]],
      [["Le Konjunktiv II de distanciation sert à :",["affirmer","rapporter sans valider","ordonner","décrire"],1],
       ["« vermeintlich » signifie :",["certain","prétendu","vrai","confirmé"],1],
       ["« distanzieren » signifie :",["se rapprocher","prendre ses distances","confirmer","approuver"],1]]],
    ["Nominalstil vs. Verbalstil", "Nominalstil vs. Verbalstil", "Le style nominal (noms dérivés de verbes) est plus dense et formel, courant en allemand académique.", "nach der Überprüfung der Daten (nominal) vs. nachdem die Daten überprüft wurden (verbal)",
      [["die Überprüfung","la vérification","die"],["die Durchführung","la mise en œuvre","die"],["im Rahmen","dans le cadre de","—"],["mittels","au moyen de","—"]],
      [["Le style nominal est typique :",["des SMS","de l'oral familier","des textes académiques","des dialogues"],2],
       ["« mittels » signifie :",["malgré","au moyen de","à cause de","sans"],1],
       ["« im Rahmen » signifie :",["en dehors de","dans le cadre de","contre","pendant"],1]]],
    ["Komplexe Relativsätze und Attribute", "Komplexe Relativsätze und Attribute", "Relatives enchâssées et attributs étendus condensent l'information, style académique.", "Die Studie, deren Ergebnisse viel diskutiert wurden, zeigt...",
      [["deren","dont (résultats de la relative)","—"],["wodurch","par quoi / ce qui","—"],["woraus","d'où / dont (résulte)","—"],["im Hinblick auf","en ce qui concerne","—"]],
      [["« wodurch » signifie :",["pourquoi","par quoi / ce qui","où","quand"],1],
       ["« im Hinblick auf » signifie :",["malgré","en ce qui concerne","à cause de","sans tenir compte de"],1],
       ["« woraus » signifie :",["d'où / dont","vers où","depuis quand","pour qui"],0]]],
    ["Textkohäsion durch Konnektoren", "Textkohäsion durch Konnektoren", "Les connecteurs (ferner, ebenso, demgegenüber, mithin) assurent la cohésion d'un texte long.", "Ferner ist zu erwähnen, dass...",
      [["ferner","en outre","—"],["ebenso","de même","—"],["demgegenüber","à l'inverse","—"],["mithin","par conséquent","—"]],
      [["« demgegenüber » signifie :",["de même","à l'inverse","en outre","par conséquent"],1],
       ["« mithin » signifie :",["cependant","par conséquent","malgré","avant"],1],
       ["« ferner » signifie :",["enfin","en outre","rarement","jamais"],1]]],
    ["Akademisches Schreiben: Einleitung und These", "Einleitung und These formulieren", "L'introduction académique présente le sujet, sa pertinence, et annonce la thèse/le plan.", "Im Folgenden wird untersucht, inwiefern...",
      [["im Folgenden","dans ce qui suit","—"],["inwiefern","dans quelle mesure","—"],["die Relevanz","la pertinence","die"],["die Fragestellung","la problématique","die"]],
      [["« inwiefern » signifie :",["pourquoi","dans quelle mesure","quand","par qui"],1],
       ["« die Fragestellung » signifie :",["la conclusion","la problématique","la méthode","la source"],1],
       ["« die Relevanz » signifie :",["la source","la pertinence","la structure","l'auteur"],1]]],
    ["Akademisches Schreiben: Argumentation", "Argumentation im akademischen Schreiben", "Enchaîner arguments et contre-arguments avec des connecteurs précis renforce la rigueur.", "Zwar ist X richtig, jedoch muss Y berücksichtigt werden.",
      [["zwar...jedoch","certes...cependant","—"],["dies lässt sich dadurch erklären, dass","cela s'explique par le fait que","—"],["es ist davon auszugehen, dass","on peut supposer que","—"],["folglich","par conséquent","—"]],
      [["« zwar...jedoch » exprime :",["une addition","une concession","une cause","un but"],1],
       ["« es ist davon auszugehen, dass » signifie :",["il est certain que","on peut supposer que","il est faux que","il est interdit de"],1],
       ["« folglich » signifie :",["cependant","par conséquent","rarement","avant"],1]]],
    ["Akademisches Schreiben: Schluss und Fazit", "Schluss und Fazit formulieren", "La conclusion académique résume la démonstration et peut ouvrir sur une perspective.", "Zusammenfassend lässt sich festhalten, dass...",
      [["festhalten","retenir / constater","—"],["die Perspektive","la perspective","die"],["resümieren","résumer","—"],["abschließend","pour conclure","—"]],
      [["« festhalten » (dans ce contexte) signifie :",["oublier","retenir/constater","contredire","ignorer"],1],
       ["« resümieren » signifie :",["développer","résumer","critiquer","citer"],1],
       ["« die Perspektive » signifie :",["le résumé","la perspective","l'introduction","l'argument"],1]]],
    ["Wissenschaftliche Texte zusammenfassen", "Wissenschaftliche Texte zusammenfassen", "Un résumé scientifique restitue objectif, méthode et résultats, sans jugement personnel.", "Die Studie untersucht... Die Ergebnisse zeigen, dass...",
      [["die Zielsetzung","l'objectif","die"],["die Vorgehensweise","la démarche","die"],["die Erkenntnis","la découverte / le constat","die"],["objektiv","objectif","—"]],
      [["« die Zielsetzung » signifie :",["le résultat","l'objectif","la méthode","l'auteur"],1],
       ["« die Vorgehensweise » signifie :",["la démarche","le résultat","l'objectif","la conclusion"],0],
       ["Un résumé scientifique doit être :",["subjectif","objectif","exagéré","vague"],1]]],
    ["Zitieren und Paraphrasieren", "Zitieren und Paraphrasieren", "Citer exactement (avec source) ou paraphraser (reformuler en gardant le sens) sont deux techniques distinctes.", "Wie X (2020) feststellt, ... / Laut X (2020) ...",
      [["laut","selon","—"],["wie...feststellt","comme...le constate","—"],["die Quelle","la source","die"],["paraphrasieren","paraphraser","—"]],
      [["« laut » signifie :",["malgré","selon","sans","contre"],1],
       ["« die Quelle » signifie :",["la citation","la source","l'auteur","le résumé"],1],
       ["« paraphrasieren » signifie :",["citer mot à mot","reformuler en gardant le sens","traduire","résumer très brièvement"],1]]],
    ["Fachterminologie Informatik: Algorithmen", "Fachterminologie: Algorithmen", "Vocabulaire technique avancé pour discuter d'algorithmes en contexte académique.", "Der Algorithmus hat eine Komplexität von O(n log n).",
      [["die Komplexität","la complexité","die"],["effizient","efficace","—"],["die Rekursion","la récursion","die"],["optimieren","optimiser","—"]],
      [["« die Komplexität » signifie :",["la vitesse","la complexité","la mémoire","la taille"],1],
       ["« optimieren » signifie :",["simplifier","optimiser","copier","tester"],1],
       ["« die Rekursion » signifie :",["la boucle","la récursion","la variable","la fonction"],1]]],
    ["Fachterminologie Informatik: Künstliche Intelligenz", "Fachterminologie: Künstliche Intelligenz", "Vocabulaire technique sur l'intelligence artificielle et l'apprentissage automatique.", "Das Modell wurde mit großen Datenmengen trainiert.",
      [["das Modell","le modèle","das"],["trainieren","entraîner","—"],["die Datenmenge","le volume de données","die"],["das neuronale Netz","le réseau de neurones","das"]],
      [["« trainieren » (en IA) signifie :",["tester","entraîner","coder","publier"],1],
       ["« das neuronale Netz » signifie :",["le réseau internet","le réseau de neurones","la base de données","l'algorithme"],1],
       ["« die Datenmenge » signifie :",["le modèle","le volume de données","le résultat","l'entraînement"],1]]],
    ["Fachterminologie Informatik: Datenbanken und Cloud", "Fachterminologie: Datenbanken und Cloud", "Vocabulaire technique sur les bases de données et l'informatique en nuage.", "Die Daten werden in der Cloud gespeichert.",
      [["speichern","stocker","—"],["die Abfrage","la requête","die"],["skalierbar","évolutif (scalable)","—"],["die Sicherung","la sauvegarde","die"]],
      [["« die Abfrage » signifie :",["la sauvegarde","la requête","le stockage","la base"],1],
       ["« skalierbar » signifie :",["rapide","évolutif / scalable","sécurisé","gratuit"],1],
       ["« die Sicherung » signifie :",["la requête","la sauvegarde","la suppression","la mise à jour"],1]]],
    ["Modalpartikeln (doch, ja, eben, halt)", "Modalpartikeln", "Ces particules nuancent le ton d'une phrase sans en changer le sens littéral ; typiques de l'oral naturel.", "Das ist doch klar! / Das ist eben so.",
      [["doch (particule)","quand même / voyons","—"],["ja (particule)","(insistance, évidence)","—"],["eben (particule)","justement / voilà","—"],["halt (particule)","(résignation, familier)","—"]],
      [["Les particules modales servent à :",["changer le sens","nuancer le ton","conjuguer un verbe","former le pluriel"],1],
       ["« Das ist eben so » signifie environ :",["c'est faux","c'est comme ça (résignation)","c'est génial","ce n'est pas vrai"],1],
       ["Les particules modales sont surtout utilisées :",["à l'écrit académique","à l'oral naturel","dans les contrats","en poésie uniquement"],1]]],
    ["Ironie und Andeutung verstehen", "Ironie und Andeutung verstehen", "L'intonation et le contexte, plus que les mots, signalent souvent l'ironie en allemand.", "Na, das ist ja super gelaufen! (ironique, en cas d'échec)",
      [["die Ironie","l'ironie","die"],["andeuten","sous-entendre","—"],["wörtlich","littéralement","—"],["gemeint sein","être voulu dire","—"]],
      [["« andeuten » signifie :",["affirmer clairement","sous-entendre","nier","expliquer en détail"],1],
       ["« wörtlich » signifie :",["au sens figuré","littéralement","rarement","ironiquement"],1],
       ["L'ironie se reconnaît surtout par :",["la grammaire","le contexte et le ton","le vocabulaire technique","la ponctuation seule"],1]]],
    ["Stilebenen: formell vs. informell", "Stilebenen", "Le choix du registre (Sie/du, vocabulaire, syntaxe) doit s'adapter à la situation de communication.", "Könnten Sie mir bitte helfen? (formel) vs. Kannst du mir helfen? (informell)",
      [["das Register","le registre","das"],["gehoben","soutenu","—"],["umgangssprachlich","familier (langue courante)","—"],["die Anrede","la formule d'adresse","die"]],
      [["« gehoben » signifie :",["familier","soutenu","neutre","vulgaire"],1],
       ["« umgangssprachlich » signifie :",["soutenu","familier","académique","poétique"],1],
       ["« die Anrede » signifie :",["la conclusion","la formule d'adresse","la signature","l'objet"],1]]],
    ["Sprachliche Nuancen und Konnotationen", "Sprachliche Nuancen und Konnotationen", "Des synonymes proches peuvent avoir une connotation différente (neutre, positive, négative).", "schlank (positif) vs. dünn (neutre) vs. mager (négatif)",
      [["die Konnotation","la connotation","die"],["abwertend","péjoratif","—"],["wertneutral","neutre (sans jugement)","—"],["positiv besetzt","à connotation positive","—"]],
      [["« abwertend » signifie :",["élogieux","péjoratif","neutre","rare"],1],
       ["« wertneutral » signifie :",["connoté positivement","connoté négativement","sans jugement","ironique"],2],
       ["« die Konnotation » signifie :",["la définition","la connotation","la traduction","l'orthographe"],1]]],
    ["Diskursanalyse: Zeitungskommentare", "Diskursanalyse: Zeitungskommentare", "Un commentaire de presse mêle faits et opinion ; il faut distinguer les deux et repérer la position de l'auteur.", "Der Kommentator vertritt die Position, dass...",
      [["der Kommentar","le commentaire","der"],["die Position vertreten","défendre une position","—"],["wertend","qui porte un jugement","—"],["die Tendenz","la tendance / l'orientation","die"]],
      [["« wertend » signifie :",["neutre","qui porte un jugement","factuel","objectif"],1],
       ["« die Position vertreten » signifie :",["ignorer une position","défendre une position","contredire une position","résumer une position"],1],
       ["« die Tendenz » signifie :",["le fait","la tendance/l'orientation","la citation","la source"],1]]],
    ["Diskursanalyse: wissenschaftliche Artikel", "Diskursanalyse: wissenschaftliche Artikel", "Un article scientifique suit une structure typée (résumé, méthode, résultats, discussion) qu'il faut savoir repérer.", "Im Diskussionsteil werden die Ergebnisse interpretiert.",
      [["der Diskussionsteil","la partie discussion","der"],["die Fragestellung","la problématique","die"],["die Limitation","la limite (d'une étude)","die"],["interpretieren","interpréter","—"]],
      [["« die Limitation » signifie :",["le résultat","la limite (d'une étude)","la méthode","la conclusion"],1],
       ["« interpretieren » signifie :",["collecter","interpréter","mesurer","publier"],1],
       ["« der Diskussionsteil » signifie :",["le résumé","la partie discussion","la bibliographie","l'introduction"],1]]],
    ["Verhandlungssprache", "Verhandlungssprache", "Vocabulaire et formules pour négocier poliment mais fermement.", "Wir könnten uns auf einen Kompromiss einigen.",
      [["der Kompromiss","le compromis","der"],["sich einigen","se mettre d'accord","—"],["das Zugeständnis","la concession","das"],["verhandeln","négocier","—"]],
      [["« sich einigen » signifie :",["se disputer","se mettre d'accord","refuser","proposer"],1],
       ["« das Zugeständnis » signifie :",["le refus","la concession","l'accord final","la demande"],1],
       ["« verhandeln » signifie :",["décider seul","négocier","imposer","accepter"],1]]],
    ["Präsentationen auf universitärem Niveau", "Universitäre Präsentationen", "Un exposé universitaire soigne les transitions, anticipe les questions, et cite ses sources à l'oral.", "Ich komme nun zu meinem zweiten Punkt...",
      [["der Gliederungspunkt","le point du plan","der"],["die Rückfrage","la question de clarification","die"],["belegen","étayer / prouver","—"],["das Fazit","la conclusion","das"]],
      [["« belegen » signifie :",["ignorer","étayer/prouver","contredire","résumer"],1],
       ["« die Rückfrage » signifie :",["la réponse","la question de clarification","l'introduction","le résumé"],1],
       ["« das Fazit » signifie :",["l'introduction","la conclusion","la question","le titre"],1]]],
    ["Interview führen und auswerten", "Ein Interview führen und auswerten", "Préparer des questions ouvertes, relancer, puis synthétiser les réponses obtenues.", "Könnten Sie das genauer erläutern?",
      [["erläutern","expliquer en détail","—"],["nachfragen","relancer (une question)","—"],["auswerten","analyser (des résultats)","—"],["die Aussage","la déclaration","die"]],
      [["« nachfragen » signifie :",["répondre","relancer une question","ignorer","conclure"],1],
       ["« auswerten » signifie :",["poser une question","analyser des résultats","enregistrer","transcrire"],1],
       ["« die Aussage » signifie :",["la question","la déclaration","l'interview","le résumé"],1]]],
    ["Studienarbeit: Aufbau einer Hausarbeit", "Aufbau einer wissenschaftlichen Hausarbeit", "Structure typique : page de titre, sommaire, introduction, corps, conclusion, bibliographie.", "Das Literaturverzeichnis steht am Ende der Arbeit.",
      [["das Inhaltsverzeichnis","la table des matières","das"],["das Literaturverzeichnis","la bibliographie","das"],["die Gliederung","le plan","die"],["der Anhang","l'annexe","der"]],
      [["« das Literaturverzeichnis » signifie :",["le sommaire","la bibliographie","l'introduction","l'annexe"],1],
       ["« der Anhang » signifie :",["l'annexe","l'introduction","le résumé","le titre"],0],
       ["« das Inhaltsverzeichnis » signifie :",["la bibliographie","la table des matières","la conclusion","l'annexe"],1]]],
    ["Prüfungsvorbereitung: TestDaF / DSH", "Prüfungsvorbereitung: TestDaF / DSH", "Ces examens testent lecture, écoute, écriture et expression orale au niveau académique.", "Der TestDaF hat vier Teile: Lesen, Hören, Schreiben, Sprechen.",
      [["die Prüfung","l'examen","die"],["die Zeitvorgabe","la contrainte de temps","die"],["die Bewertung","l'évaluation / la notation","die"],["bestehen","réussir (un examen)","—"]],
      [["« bestehen » (un examen) signifie :",["échouer","réussir","reporter","annuler"],1],
       ["« die Bewertung » signifie :",["la question","l'évaluation/la notation","la durée","l'inscription"],1],
       ["Le TestDaF évalue :",["seulement la grammaire","lecture/écoute/écriture/oral","seulement le vocabulaire","seulement l'oral"],1]]],
    ["Prüfungsvorbereitung: mündliche Prüfung C1", "Mündliche Prüfung C1", "À l'oral C1, on attend fluidité, arguments structurés, et capacité à réagir à la contradiction.", "Ich verstehe Ihren Punkt, möchte aber hinzufügen, dass...",
      [["flüssig sprechen","parler couramment","—"],["hinzufügen","ajouter","—"],["auf einen Einwand reagieren","réagir à une objection","—"],["der Einwand","l'objection","der"]],
      [["« der Einwand » signifie :",["l'argument principal","l'objection","la conclusion","l'exemple"],1],
       ["« hinzufügen » signifie :",["retirer","ajouter","résumer","contredire"],1],
       ["« flüssig sprechen » signifie :",["parler lentement","parler couramment","parler fort","parler doucement"],1]]],
  ],
};


// ---------------------------------------------------------------------------
// Design tokens — couleurs du drapeau allemand (repris du cahier des charges)
// ---------------------------------------------------------------------------
const FONT_IMPORT = `
@import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap');
`;
const COLORS = { black: "#000000", red: "#DD0000", gold: "#FFCC00", light: "#F8F9FA", dark: "#141414" };
const WHATSAPP_NUMBER = "690612022";
const WHATSAPP_LINK = `https://wa.me/237${WHATSAPP_NUMBER}`;
const PASS_THRESHOLD = 80; // score minimal requis, comme demandé

// ---------------------------------------------------------------------------
// Métadonnées des niveaux + transformation des données compactes (RAW) en
// leçons complètes.
// ---------------------------------------------------------------------------
const LEVEL_META = {
  A1: { title: "A1 — Débutant", desc: "Bases, alphabet, présent, articles, accusatif, modaux." },
  A2: { title: "A2 — Élémentaire", desc: "Perfekt, datif, verbes séparables, prétérit des auxiliaires." },
  B1: { title: "B1 — Intermédiaire", desc: "Konjunktiv II, passif, relatives, génitif, connecteurs." },
  C1B2: null, // placeholder unused
};
LEVEL_META.B2 = { title: "B2 — Avancé", desc: "Structures avancées, allemand académique, nominalisation." };
LEVEL_META.C1 = { title: "C1 — Autonome", desc: "Registre académique, nuances stylistiques, préparation aux examens." };
delete LEVEL_META.C1B2;

function classify(gender, de) {
  if (gender === "der" || gender === "die" || gender === "das") return "Nom";
  if (/^[a-zäöüß]+en$/.test(de) || /^(sich )?[a-zäöüß]+(en|n)$/.test(de)) return "Verbe";
  return "Autre";
}

const LEVELS = Object.keys(LEVEL_META).map((id) => ({
  id,
  title: LEVEL_META[id].title,
  desc: LEVEL_META[id].desc,
  lessons: RAW[id].map((l, i) => ({
    id: `${id.toLowerCase()}-${i + 1}`,
    title: l[0],
    grammar: { point: l[1], explanation: l[2], example: l[3] },
    vocab: l[4].map((v) => ({ de: v[0], fr: v[1], gender: v[2], category: classify(v[2], v[0]) })),
    quiz: l[5].map((q) => ({ q: q[0], options: q[1], answer: q[1][q[2]] })),
  })),
}));

const GENDER_COLOR = { der: COLORS.black, die: COLORS.red, das: COLORS.gold };

// ---------------------------------------------------------------------------
// Dictionnaire — fusion du vocabulaire des 120 leçons (dédupliqué)
// ---------------------------------------------------------------------------
const DICTIONARY = (() => {
  const map = new Map();
  LEVELS.forEach((lvl) => lvl.lessons.forEach((les) => les.vocab.forEach((w) => map.set(w.de, w))));
  return [...map.values()].sort((a, b) => a.de.localeCompare(b.de, "de"));
})();

// ---------------------------------------------------------------------------
// Conjugueur — verbes réguliers (règle générale) + table de verbes
// irréguliers courants. Pas exhaustif (impossible à couvrir intégralement
// ici) mais fonctionnel et correct pour les verbes couverts.
// ---------------------------------------------------------------------------
const IRREGULAR_VERBS = {
  sein: { praesens: ["bin", "bist", "ist", "sind", "seid", "sind"], praeteritum: ["war", "warst", "war", "waren", "wart", "waren"], partizip: "gewesen", aux: "sein", fr: "être" },
  haben: { praesens: ["habe", "hast", "hat", "haben", "habt", "haben"], praeteritum: ["hatte", "hattest", "hatte", "hatten", "hattet", "hatten"], partizip: "gehabt", aux: "haben", fr: "avoir" },
  werden: { praesens: ["werde", "wirst", "wird", "werden", "werdet", "werden"], praeteritum: ["wurde", "wurdest", "wurde", "wurden", "wurdet", "wurden"], partizip: "geworden", aux: "sein", fr: "devenir" },
  gehen: { praesens: ["gehe", "gehst", "geht", "gehen", "geht", "gehen"], praeteritum: ["ging", "gingst", "ging", "gingen", "gingt", "gingen"], partizip: "gegangen", aux: "sein", fr: "aller" },
  kommen: { praesens: ["komme", "kommst", "kommt", "kommen", "kommt", "kommen"], praeteritum: ["kam", "kamst", "kam", "kamen", "kamt", "kamen"], partizip: "gekommen", aux: "sein", fr: "venir" },
  sehen: { praesens: ["sehe", "siehst", "sieht", "sehen", "seht", "sehen"], praeteritum: ["sah", "sahst", "sah", "sahen", "saht", "sahen"], partizip: "gesehen", aux: "haben", fr: "voir" },
  essen: { praesens: ["esse", "isst", "isst", "essen", "esst", "essen"], praeteritum: ["aß", "aßest", "aß", "aßen", "aßt", "aßen"], partizip: "gegessen", aux: "haben", fr: "manger" },
  sprechen: { praesens: ["spreche", "sprichst", "spricht", "sprechen", "sprecht", "sprechen"], praeteritum: ["sprach", "sprachst", "sprach", "sprachen", "spracht", "sprachen"], partizip: "gesprochen", aux: "haben", fr: "parler" },
  fahren: { praesens: ["fahre", "fährst", "fährt", "fahren", "fahrt", "fahren"], praeteritum: ["fuhr", "fuhrst", "fuhr", "fuhren", "fuhrt", "fuhren"], partizip: "gefahren", aux: "sein", fr: "conduire / aller (véhicule)" },
  wissen: { praesens: ["weiß", "weißt", "weiß", "wissen", "wisst", "wissen"], praeteritum: ["wusste", "wusstest", "wusste", "wussten", "wusstet", "wussten"], partizip: "gewusst", aux: "haben", fr: "savoir" },
  können: { praesens: ["kann", "kannst", "kann", "können", "könnt", "können"], praeteritum: ["konnte", "konntest", "konnte", "konnten", "konntet", "konnten"], partizip: "gekonnt", aux: "haben", fr: "pouvoir" },
  müssen: { praesens: ["muss", "musst", "muss", "müssen", "müsst", "müssen"], praeteritum: ["musste", "musstest", "musste", "mussten", "musstet", "mussten"], partizip: "gemusst", aux: "haben", fr: "devoir" },
  wollen: { praesens: ["will", "willst", "will", "wollen", "wollt", "wollen"], praeteritum: ["wollte", "wolltest", "wollte", "wollten", "wolltet", "wollten"], partizip: "gewollt", aux: "haben", fr: "vouloir" },
  geben: { praesens: ["gebe", "gibst", "gibt", "geben", "gebt", "geben"], praeteritum: ["gab", "gabst", "gab", "gaben", "gabt", "gaben"], partizip: "gegeben", aux: "haben", fr: "donner" },
  nehmen: { praesens: ["nehme", "nimmst", "nimmt", "nehmen", "nehmt", "nehmen"], praeteritum: ["nahm", "nahmst", "nahm", "nahmen", "nahmt", "nahmen"], partizip: "genommen", aux: "haben", fr: "prendre" },
  finden: { praesens: ["finde", "findest", "findet", "finden", "findet", "finden"], praeteritum: ["fand", "fandest", "fand", "fanden", "fandet", "fanden"], partizip: "gefunden", aux: "haben", fr: "trouver" },
};

const PRONOUNS = ["ich", "du", "er/sie/es", "wir", "ihr", "sie/Sie"];
const REGULAR_ENDINGS_PRAESENS = ["e", "st", "t", "en", "t", "en"];
const REGULAR_ENDINGS_PRAETERITUM = ["te", "test", "te", "ten", "tet", "ten"];

function conjugateRegular(infinitive) {
  const stem = infinitive.replace(/en$/, "");
  return {
    praesens: REGULAR_ENDINGS_PRAESENS.map((e) => stem + e),
    praeteritum: REGULAR_ENDINGS_PRAETERITUM.map((e) => stem + e),
    partizip: "ge" + stem + "t",
    aux: "haben",
  };
}

function getConjugation(rawVerb) {
  const verb = rawVerb.trim().toLowerCase();
  if (IRREGULAR_VERBS[verb]) return { ...IRREGULAR_VERBS[verb], infinitive: verb, irregular: true };
  if (verb.endsWith("en") || verb.endsWith("n")) {
    const base = verb.endsWith("en") ? verb : verb + "en";
    return { ...conjugateRegular(base), infinitive: verb, irregular: false, fr: null };
  }
  return null;
}

function buildFutureI(conj) {
  return PRONOUNS.map((_, i) => {
    const werdenForms = IRREGULAR_VERBS.werden.praesens;
    return `${werdenForms[i]} ... ${conj.infinitive}`;
  });
}

function buildPerfekt(conj) {
  const auxForms = conj.aux === "sein" ? IRREGULAR_VERBS.sein.praesens : IRREGULAR_VERBS.haben.praesens;
  return PRONOUNS.map((_, i) => `${auxForms[i]} ... ${conj.partizip}`);
}

function buildKonjunktivII(conj) {
  // Approximation didactique : würde + infinitif pour les verbes réguliers ;
  // formes propres pour sein/haben/les modaux les plus courants.
  const specialForms = {
    sein: ["wäre", "wärst", "wäre", "wären", "wärt", "wären"],
    haben: ["hätte", "hättest", "hätte", "hätten", "hättet", "hätten"],
    können: ["könnte", "könntest", "könnte", "könnten", "könntet", "könnten"],
    müssen: ["müsste", "müsstest", "müsste", "müssten", "müsstet", "müssten"],
    wollen: ["wollte", "wolltest", "wollte", "wollten", "wolltet", "wollten"],
    werden: ["würde", "würdest", "würde", "würden", "würdet", "würden"],
  };
  if (specialForms[conj.infinitive]) return specialForms[conj.infinitive];
  const werdeForms = ["würde", "würdest", "würde", "würden", "würdet", "würden"];
  return werdeForms.map((w) => `${w} ... ${conj.infinitive}`);
}

// ---------------------------------------------------------------------------
// Synthèse vocale (TTS) — API native du navigateur, aucune donnée envoyée
// ---------------------------------------------------------------------------
function speakGerman(text) {
  if (!window.speechSynthesis) return;
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = "de-DE";
  utter.rate = 0.9;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utter);
}

// ---------------------------------------------------------------------------
// Persistance de la progression
// ---------------------------------------------------------------------------
function useProgress() {
  const [state, setState] = useState({ completedLessons: {}, scores: {}, badges: [] });
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("de_progress_v2");
      if (raw) setState(JSON.parse(raw));
    } catch (e) {
      /* première visite */
    } finally {
      setLoaded(true);
    }
  }, []);

  const persist = useCallback((next) => {
    setState(next);
    try {
      localStorage.setItem("de_progress_v2", JSON.stringify(next));
    } catch (e) {
      /* stockage plein ou indisponible */
    }
  }, []);

  const completeLesson = useCallback(
    (lessonId, scorePct, levelId) => {
      setState((prev) => {
        const passed = scorePct >= PASS_THRESHOLD;
        const newBadges = [...prev.badges];
        const level = LEVELS.find((l) => l.id === levelId);
        const willAllComplete =
          passed && level.lessons.every((l) => (l.id === lessonId ? true : prev.completedLessons[l.id]));
        if (willAllComplete && !newBadges.includes(levelId)) newBadges.push(levelId);
        const next = {
          completedLessons: { ...prev.completedLessons, [lessonId]: passed },
          scores: { ...prev.scores, [lessonId]: scorePct },
          badges: newBadges,
        };
        persist(next);
        return next;
      });
    },
    [persist]
  );

  return { state, loaded, completeLesson };
}

function levelUnlocked(levelIndex, completedLessons) {
  if (levelIndex === 0) return true;
  return LEVELS[levelIndex - 1].lessons.every((l) => completedLessons[l.id]);
}
function lessonUnlocked(level, lessonIndex, completedLessons) {
  if (lessonIndex === 0) return true;
  return completedLessons[level.lessons[lessonIndex - 1].id];
}

// ---------------------------------------------------------------------------
// Certificat — génération d'une image PNG téléchargeable via canvas
// ---------------------------------------------------------------------------
function downloadCertificate() {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 850;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#F8F9FA";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = COLORS.black;
  ctx.fillRect(0, 0, canvas.width, 20);
  ctx.fillStyle = COLORS.red;
  ctx.fillRect(0, 20, canvas.width, 20);
  ctx.fillStyle = COLORS.gold;
  ctx.fillRect(0, 40, canvas.width, 20);
  ctx.fillStyle = "#141414";
  ctx.textAlign = "center";
  ctx.font = "bold 44px Georgia";
  ctx.fillText("Certificat d'achèvement — Niveau C1", canvas.width / 2, 220);
  ctx.font = "24px Georgia";
  ctx.fillText("Apprendre l'allemand avec leader blaoga", canvas.width / 2, 280);
  ctx.font = "20px Georgia";
  ctx.fillText("décerné pour avoir complété les 120 leçons du programme A1 → C1", canvas.width / 2, 420);
  ctx.font = "16px Georgia";
  ctx.fillText(new Date().toLocaleDateString("fr-FR"), canvas.width / 2, 480);
  ctx.fillStyle = COLORS.red;
  ctx.fillRect(0, canvas.height - 60, canvas.width, 20);
  ctx.fillStyle = COLORS.gold;
  ctx.fillRect(0, canvas.height - 40, canvas.width, 20);
  ctx.fillStyle = COLORS.black;
  ctx.fillRect(0, canvas.height - 20, canvas.width, 20);

  const link = document.createElement("a");
  link.download = "certificat-allemand-C1.png";
  link.href = canvas.toDataURL("image/png");
  link.click();
}

// ---------------------------------------------------------------------------
// UI pieces
// ---------------------------------------------------------------------------

function GenderTag({ gender }) {
  if (gender === "—") return <span style={styles.genderNeutral}>—</span>;
  return <span style={{ ...styles.genderTag, background: GENDER_COLOR[gender] }}>{gender}</span>;
}

function BottomNav({ view, setView }) {
  const tabs = [
    ["home", "🏠", "Accueil"],
    ["levels", "📚", "Niveaux"],
    ["dictionary", "📖", "Dico"],
    ["conjugator", "🔄", "Verbes"],
    ["audio", "🎤", "Audio"],
  ];
  return (
    <nav style={styles.bottomNav}>
      {tabs.map(([key, icon, label]) => (
        <button
          key={key}
          onClick={() => setView({ name: key })}
          style={{ ...styles.bottomNavItem, ...(view.name === key ? styles.bottomNavItemActive : {}) }}
        >
          <span style={{ fontSize: "18px" }}>{icon}</span>
          <span style={{ fontSize: "10px" }}>{label}</span>
        </button>
      ))}
    </nav>
  );
}

function TopBar({ setView }) {
  return (
    <header style={styles.topBar}>
      <div style={styles.brand}>
        <span style={styles.flagBar} />
        <span style={styles.brandText}>Apprendre l'allemand avec leader blaoga</span>
      </div>
      <a href={WHATSAPP_LINK} target="_blank" rel="noreferrer" style={styles.waFab} title="Contacter le coach sur WhatsApp">
        💬
      </a>
    </header>
  );
}

function Dashboard({ progress }) {
  const totalLessons = LEVELS.reduce((s, l) => s + l.lessons.length, 0);
  const doneLessons = Object.values(progress.completedLessons).filter(Boolean).length;
  const pct = Math.round((doneLessons / totalLessons) * 100) || 0;
  return (
    <div style={styles.dashboard}>
      <div style={styles.dashStat}>
        <p style={styles.dashNumber}>{doneLessons}/{totalLessons}</p>
        <p style={styles.dashLabel}>leçons validées</p>
      </div>
      <div style={styles.dashStat}>
        <p style={styles.dashNumber}>{pct}%</p>
        <p style={styles.dashLabel}>progression totale</p>
      </div>
      <div style={styles.dashStat}>
        <p style={styles.dashNumber}>{progress.badges.length}</p>
        <p style={styles.dashLabel}>badges de niveau</p>
      </div>
    </div>
  );
}

function Home({ setView, progress }) {
  return (
    <section style={styles.hero}>
      <p style={styles.eyebrow}>Français → Deutsch · A1 → C1 · 120 leçons</p>
      <h1 style={styles.h1}>Un niveau à la fois. Aucun raccourci.</h1>
      <p style={styles.heroSub}>
        24 leçons détaillées par niveau. Chaque leçon se débloque après un test réussi à {PASS_THRESHOLD}%
        minimum, chaque niveau après avoir terminé le précédent.
      </p>
      <Dashboard progress={progress} />
      <div style={styles.heroActions}>
        <button style={styles.ctaButton} onClick={() => setView({ name: "levels" })}>
          Voir les niveaux
        </button>
        <button style={styles.ctaGhost} onClick={() => setView({ name: "dictionary" })}>
          Ouvrir le dictionnaire
        </button>
      </div>
      {progress.badges.includes("C1") && (
        <button style={styles.certButton} onClick={downloadCertificate}>
          🎓 Télécharger mon certificat C1
        </button>
      )}
      <div style={styles.flagStripe} aria-hidden="true">
        <span style={{ background: COLORS.black }} />
        <span style={{ background: COLORS.red }} />
        <span style={{ background: COLORS.gold }} />
      </div>
    </section>
  );
}

function LevelsList({ progress, setView }) {
  return (
    <section style={styles.section}>
      <h2 style={styles.h2}>Les niveaux</h2>
      {LEVELS.map((lvl, i) => {
        const unlocked = levelUnlocked(i, progress.completedLessons);
        const doneCount = lvl.lessons.filter((l) => progress.completedLessons[l.id]).length;
        const earnedBadge = progress.badges.includes(lvl.id);
        return (
          <div
            key={lvl.id}
            style={{ ...styles.levelCard, opacity: unlocked ? 1 : 0.5 }}
            onClick={() => unlocked && setView({ name: "level", levelId: lvl.id })}
          >
            <div>
              <p style={styles.levelTitle}>
                {lvl.title} {!unlocked && "🔒"} {earnedBadge && "🏅"}
              </p>
              <p style={styles.levelDesc}>{lvl.desc}</p>
            </div>
            <span style={styles.levelCount}>{doneCount}/{lvl.lessons.length}</span>
          </div>
        );
      })}
    </section>
  );
}

function LevelView({ levelId, progress, setView }) {
  const levelIndex = LEVELS.findIndex((l) => l.id === levelId);
  const level = LEVELS[levelIndex];
  return (
    <section style={styles.section}>
      <button style={styles.backLink} onClick={() => setView({ name: "levels" })}>← Niveaux</button>
      <h2 style={styles.h2}>{level.title}</h2>
      <p style={styles.levelDesc}>{level.desc}</p>
      {level.lessons.map((lesson, i) => {
        const unlocked = lessonUnlocked(level, i, progress.completedLessons);
        const done = progress.completedLessons[lesson.id];
        const score = progress.scores[lesson.id];
        return (
          <div
            key={lesson.id}
            style={{ ...styles.lessonRow, opacity: unlocked ? 1 : 0.5 }}
            onClick={() => unlocked && setView({ name: "lesson", levelId, lessonId: lesson.id })}
          >
            <span style={styles.lessonNum}>{i + 1}</span>
            <span style={styles.lessonTitle}>{lesson.title}</span>
            <span style={styles.lessonStatus}>
              {done ? `✓ ${score}%` : unlocked ? "→" : "🔒"}
            </span>
          </div>
        );
      })}
    </section>
  );
}

function LessonView({ levelId, lessonId, setView, completeLesson }) {
  const level = LEVELS.find((l) => l.id === levelId);
  const lesson = level.lessons.find((l) => l.id === lessonId);
  const [tab, setTab] = useState("cours"); // cours | vocab | exercices | test
  const [qIndex, setQIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState(null);
  const [testDone, setTestDone] = useState(false);

  // Petit exercice "texte à trous" généré à partir du vocabulaire de la leçon
  const [blankAnswers, setBlankAnswers] = useState({});
  const [blankChecked, setBlankChecked] = useState(false);

  const choose = (opt) => {
    if (selected) return;
    setSelected(opt);
    const correct = opt === lesson.quiz[qIndex].answer;
    if (correct) setScore((s) => s + 1);
    setTimeout(() => {
      if (qIndex + 1 >= lesson.quiz.length) {
        const finalScore = correct ? score + 1 : score;
        const pct = Math.round((finalScore / lesson.quiz.length) * 100);
        completeLesson(lesson.id, pct, levelId);
        setTestDone(true);
      } else {
        setQIndex((q) => q + 1);
        setSelected(null);
      }
    }, 600);
  };

  const finalPct = Math.round((score / lesson.quiz.length) * 100);

  const tabs = [
    ["cours", "📚 Cours"],
    ["vocab", "🗣️ Vocabulaire"],
    ["exercices", "📝 Exercices"],
    ["test", "🎯 Test"],
  ];

  return (
    <section style={styles.section}>
      <button style={styles.backLink} onClick={() => setView({ name: "level", levelId })}>
        ← {level.title}
      </button>
      <h2 style={styles.h2}>{lesson.title}</h2>

      <div style={styles.lessonTabs}>
        {tabs.map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            style={{ ...styles.lessonTabBtn, ...(tab === key ? styles.lessonTabBtnActive : {}) }}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "cours" && (
        <div style={styles.grammarCard}>
          <p style={styles.grammarPoint}>{lesson.grammar.point}</p>
          <p style={styles.grammarExplanation}>{lesson.grammar.explanation}</p>
          <p style={styles.grammarExample}>« {lesson.grammar.example} »</p>
          <button style={styles.buttonGhostLight} onClick={() => speakGerman(lesson.grammar.example)}>
            🔊 Écouter l'exemple
          </button>
        </div>
      )}

      {tab === "vocab" && (
        <div>
          {lesson.vocab.map((w) => (
            <div key={w.de} style={styles.vocabRow}>
              <GenderTag gender={w.gender} />
              <span style={styles.vocabDe}>{w.de}</span>
              <span style={styles.vocabFr}>{w.fr}</span>
              <button style={styles.speakBtn} onClick={() => speakGerman(w.de)} title="Écouter">🔊</button>
            </div>
          ))}
        </div>
      )}

      {tab === "exercices" && (
        <div>
          <p style={styles.progressLabel}>Complète avec le mot allemand correct :</p>
          {lesson.vocab.map((w, idx) => (
            <div key={w.de} style={styles.blankRow}>
              <span style={styles.blankFr}>{w.fr} →</span>
              <input
                style={{
                  ...styles.blankInput,
                  ...(blankChecked
                    ? blankAnswers[idx]?.trim().toLowerCase() === w.de.toLowerCase()
                      ? styles.blankCorrect
                      : styles.blankWrong
                    : {}),
                }}
                placeholder="..."
                value={blankAnswers[idx] || ""}
                onChange={(e) => setBlankAnswers((prev) => ({ ...prev, [idx]: e.target.value }))}
              />
            </div>
          ))}
          <button style={styles.buttonPrimary} onClick={() => setBlankChecked(true)}>
            Vérifier
          </button>
        </div>
      )}

      {tab === "test" && !testDone && (
        <div>
          <p style={styles.progressLabel}>
            Question {qIndex + 1} / {lesson.quiz.length} — {PASS_THRESHOLD}% requis pour valider
          </p>
          <p style={styles.quizQuestion}>{lesson.quiz[qIndex].q}</p>
          <div style={styles.optionsGrid}>
            {lesson.quiz[qIndex].options.map((opt) => {
              const isCorrect = opt === lesson.quiz[qIndex].answer;
              const show = selected !== null;
              return (
                <button
                  key={opt}
                  onClick={() => choose(opt)}
                  disabled={selected !== null}
                  style={{
                    ...styles.optionButton,
                    ...(show && isCorrect ? styles.optionCorrect : {}),
                    ...(show && selected === opt && !isCorrect ? styles.optionWrong : {}),
                  }}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {tab === "test" && testDone && (
        <div style={styles.resultCard}>
          <p style={styles.resultScore}>{finalPct}%</p>
          <p style={styles.resultLabel}>
            {finalPct >= PASS_THRESHOLD
              ? "Leçon validée — la suite est débloquée."
              : `En dessous de ${PASS_THRESHOLD}%, retente pour débloquer la suite.`}
          </p>
          <div style={styles.actionRow}>
            <button
              style={styles.buttonGhost}
              onClick={() => {
                setTestDone(false);
                setQIndex(0);
                setScore(0);
                setSelected(null);
              }}
            >
              Recommencer le test
            </button>
            <button style={styles.buttonPrimary} onClick={() => setView({ name: "level", levelId })}>
              Retour au niveau
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

function Dictionary() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Tous");
  const categories = ["Tous", "Nom", "Verbe", "Autre"];

  const results = useMemo(() => {
    let list = DICTIONARY;
    if (category !== "Tous") list = list.filter((w) => w.category === category);
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      list = list.filter((w) => w.de.toLowerCase().includes(q) || w.fr.toLowerCase().includes(q));
    }
    return list;
  }, [query, category]);

  return (
    <section style={styles.section}>
      <h2 style={styles.h2}>Dictionnaire allemand ↔ français</h2>
      <input
        style={styles.searchInput}
        placeholder="Cherche un mot en allemand ou en français…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <div style={styles.themeRow}>
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            style={{ ...styles.themeChip, ...(category === c ? styles.themeChipActive : {}) }}
          >
            {c}
          </button>
        ))}
      </div>
      <p style={styles.progressLabel}>{results.length} mot(s) sur {DICTIONARY.length} au total</p>
      <div style={styles.dictList}>
        {results.map((w) => (
          <div key={w.de} style={styles.dictRow}>
            <GenderTag gender={w.gender} />
            <span style={styles.vocabDe}>{w.de}</span>
            <span style={styles.vocabFr}>{w.fr}</span>
            <button style={styles.speakBtn} onClick={() => speakGerman(w.de)} title="Écouter">🔊</button>
          </div>
        ))}
        {results.length === 0 && <p style={styles.emptyState}>Aucun mot trouvé pour « {query} ».</p>}
      </div>
    </section>
  );
}

function Conjugator() {
  const [input, setInput] = useState("sein");
  const conj = useMemo(() => getConjugation(input), [input]);
  const commonList = Object.keys(IRREGULAR_VERBS);

  return (
    <section style={styles.section}>
      <h2 style={styles.h2}>Conjugueur de verbes</h2>
      <p style={styles.grammarExplanation}>
        Tape un verbe à l'infinitif. Les verbes irréguliers courants sont reconnus précisément ;
        les autres suivent la règle régulière (base fiable, mais non exhaustive — l'allemand compte
        plusieurs centaines de verbes irréguliers).
      </p>
      <input
        style={styles.searchInput}
        placeholder="ex : lernen, sein, gehen…"
        value={input}
        onChange={(e) => setInput(e.target.value)}
      />
      <div style={styles.themeRow}>
        {commonList.map((v) => (
          <button key={v} style={styles.themeChip} onClick={() => setInput(v)}>
            {v}
          </button>
        ))}
      </div>

      {!conj && <p style={styles.emptyState}>Tape un infinitif allemand (terminant par -en ou -n).</p>}

      {conj && (
        <div>
          <div style={styles.audioCard}>
            <p style={styles.grammarPoint}>
              {conj.infinitive} {conj.fr && `— ${conj.fr}`} {conj.irregular ? "(irrégulier)" : "(régulier)"}
              <button style={styles.speakBtn} onClick={() => speakGerman(conj.infinitive)}>🔊</button>
            </p>
          </div>

          <ConjTable title="Präsens (présent)" forms={conj.praesens} />
          <ConjTable title="Präteritum (passé simple / récit)" forms={conj.praeteritum} />
          <ConjTable title="Perfekt (passé composé)" forms={buildPerfekt(conj)} />
          <ConjTable title="Futur I" forms={buildFutureI(conj)} />
          <ConjTable title="Konjunktiv II" forms={buildKonjunktivII(conj)} />
          <p style={styles.progressLabel}>Participe passé : {conj.partizip} · Auxiliaire : {conj.aux}</p>
        </div>
      )}
    </section>
  );
}

function ConjTable({ title, forms }) {
  return (
    <div style={styles.audioCard}>
      <p style={styles.grammarPoint}>{title}</p>
      {PRONOUNS.map((p, i) => (
        <div key={p} style={styles.conjRow}>
          <span style={styles.conjPronoun}>{p}</span>
          <span style={styles.conjForm}>{forms[i]}</span>
        </div>
      ))}
    </div>
  );
}

function AudioTranslate() {
  const [recording, setRecording] = useState(false);
  const [audioURL, setAudioURL] = useState(null);
  const [error, setError] = useState(null);
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);

  const [frenchText, setFrenchText] = useState("");
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef(null);
  const [speechSupported, setSpeechSupported] = useState(true);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSpeechSupported(false);
      return;
    }
    const rec = new SpeechRecognition();
    rec.lang = "fr-FR";
    rec.continuous = false;
    rec.interimResults = false;
    rec.onresult = (e) => setFrenchText((prev) => (prev ? prev + " " + e.results[0][0].transcript : e.results[0][0].transcript));
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    recognitionRef.current = rec;
  }, []);

  const startListening = () => {
    if (!recognitionRef.current) return;
    setListening(true);
    recognitionRef.current.start();
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      chunksRef.current = [];
      mr.ondataavailable = (e) => chunksRef.current.push(e.data);
      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        setAudioURL(URL.createObjectURL(blob));
        stream.getTracks().forEach((t) => t.stop());
      };
      mr.start();
      mediaRecorderRef.current = mr;
      setRecording(true);
      setError(null);
    } catch (e) {
      setError("Micro non accessible. Vérifie les autorisations de ton navigateur.");
    }
  };
  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    setRecording(false);
  };

  const translation = useMemo(() => {
    if (!frenchText.trim()) return [];
    const words = frenchText.toLowerCase().replace(/[.,!?]/g, "").split(/\s+/);
    return words.map((w) => {
      const match = DICTIONARY.find((d) => d.fr.toLowerCase().includes(w));
      return { fr: w, de: match ? match.de : null };
    });
  }, [frenchText]);

  return (
    <section style={styles.section}>
      <h2 style={styles.h2}>Enregistrement, traduction & prononciation</h2>

      <div style={styles.audioCard}>
        <p style={styles.grammarPoint}>Enregistrer ta prononciation</p>
        <p style={styles.grammarExplanation}>Enregistre-toi, réécoute-toi et compare avec la prononciation native ci-dessous.</p>
        <div style={styles.actionRow}>
          {!recording ? (
            <button style={styles.buttonPrimary} onClick={startRecording}>● Enregistrer</button>
          ) : (
            <button style={styles.buttonWrong} onClick={stopRecording}>■ Arrêter</button>
          )}
        </div>
        {error && <p style={styles.errorText}>{error}</p>}
        {audioURL && <audio style={{ width: "100%", marginTop: "12px" }} controls src={audioURL} />}
      </div>

      <div style={styles.audioCard}>
        <p style={styles.grammarPoint}>Traduire vers l'allemand</p>
        <p style={styles.grammarExplanation}>
          Dicte ou tape une phrase en français : traduction mot-à-mot via le dictionnaire du site
          (hors-ligne). Chaque mot allemand trouvé peut être écouté.
        </p>
        <textarea
          style={styles.textArea}
          placeholder="Tape ta phrase en français ici…"
          value={frenchText}
          onChange={(e) => setFrenchText(e.target.value)}
        />
        <div style={styles.actionRow}>
          {speechSupported ? (
            <button style={styles.buttonGhost} onClick={startListening} disabled={listening}>
              {listening ? "🎙️ Écoute…" : "🎙️ Dicter en français"}
            </button>
          ) : (
            <p style={styles.errorText}>Dictée vocale non supportée par ce navigateur — tape ton texte.</p>
          )}
          <button style={styles.buttonGhost} onClick={() => setFrenchText("")}>Effacer</button>
        </div>
        {translation.length > 0 && (
          <div style={styles.translationBox}>
            {translation.map((t, i) => (
              <span key={i} style={styles.translationChip}>
                {t.fr} → <strong>{t.de || "?"}</strong>
                {t.de && (
                  <button style={styles.speakBtnSmall} onClick={() => speakGerman(t.de)}>🔊</button>
                )}
              </span>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------

function App() {
  const [view, setView] = useState({ name: "home" });
  const { state: progress, loaded, completeLesson } = useProgress();

  return (
    <div style={styles.app}>
      <style>{FONT_IMPORT}</style>
      <TopBar setView={setView} />

      <main style={styles.main}>
        {view.name === "home" && loaded && <Home setView={setView} progress={progress} />}
        {view.name === "levels" && loaded && <LevelsList progress={progress} setView={setView} />}
        {view.name === "level" && loaded && <LevelView levelId={view.levelId} progress={progress} setView={setView} />}
        {view.name === "lesson" && loaded && (
          <LessonView levelId={view.levelId} lessonId={view.lessonId} setView={setView} completeLesson={completeLesson} />
        )}
        {view.name === "dictionary" && <Dictionary />}
        {view.name === "conjugator" && <Conjugator />}
        {view.name === "audio" && <AudioTranslate />}
      </main>

      <BottomNav view={view} setView={setView} />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Styles
// ---------------------------------------------------------------------------
const styles = {
  app: { minHeight: "100vh", background: COLORS.dark, color: "#F4F1E9", fontFamily: "'IBM Plex Sans', sans-serif", display: "flex", flexDirection: "column" },
  topBar: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 16px", borderBottom: `3px solid ${COLORS.gold}`, position: "sticky", top: 0, background: "#0A0A0A", zIndex: 10 },
  brand: { display: "flex", alignItems: "center", gap: "10px" },
  flagBar: { display: "inline-block", width: "6px", height: "26px", borderRadius: "2px", background: `linear-gradient(${COLORS.black} 33%, ${COLORS.red} 33% 66%, ${COLORS.gold} 66%)`, border: "1px solid #38363D" },
  brandText: { fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: "14px", lineHeight: 1.2, maxWidth: "220px" },
  waFab: { width: "38px", height: "38px", borderRadius: "50%", background: "#1E7A34", display: "flex", alignItems: "center", justifyContent: "center", textDecoration: "none", fontSize: "18px", flexShrink: 0 },
  main: { flex: 1, paddingBottom: "70px" },
  bottomNav: { position: "fixed", bottom: 0, left: 0, right: 0, display: "flex", justifyContent: "space-around", background: "#0A0A0A", borderTop: `2px solid ${COLORS.gold}`, padding: "8px 4px", zIndex: 10 },
  bottomNavItem: { background: "transparent", border: "none", color: "#9C9990", display: "flex", flexDirection: "column", alignItems: "center", gap: "2px", padding: "4px 8px", cursor: "pointer", borderRadius: "8px" },
  bottomNavItemActive: { color: COLORS.gold },
  hero: { padding: "24px 20px 20px", maxWidth: "560px", margin: "0 auto" },
  eyebrow: { fontFamily: "'IBM Plex Mono', monospace", fontSize: "11px", letterSpacing: "0.08em", textTransform: "uppercase", color: COLORS.red, marginBottom: "10px" },
  h1: { fontFamily: "'Space Grotesk', sans-serif", fontSize: "clamp(24px, 6vw, 32px)", lineHeight: 1.15, margin: "0 0 12px" },
  heroSub: { fontSize: "14px", lineHeight: 1.6, color: "#B8B5AC", marginBottom: "18px", maxWidth: "46ch" },
  dashboard: { display: "flex", gap: "18px", marginBottom: "20px", background: "#1E1D22", border: "1px solid #2E2D33", borderRadius: "10px", padding: "16px" },
  dashStat: { flex: 1, textAlign: "center" },
  dashNumber: { fontFamily: "'Space Grotesk', sans-serif", fontSize: "22px", fontWeight: 700, margin: 0, color: COLORS.gold },
  dashLabel: { fontSize: "10px", color: "#9C9990", margin: 0 },
  heroActions: { display: "flex", gap: "10px", flexWrap: "wrap", marginBottom: "14px" },
  ctaButton: { background: COLORS.gold, color: "#0A0A0A", border: "none", borderRadius: "8px", padding: "13px 20px", fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: "14px", cursor: "pointer" },
  ctaGhost: { background: "transparent", border: "1px solid #38363D", color: "#F4F1E9", borderRadius: "8px", padding: "13px 20px", fontFamily: "'Space Grotesk', sans-serif", fontWeight: 600, fontSize: "14px", cursor: "pointer" },
  certButton: { display: "block", width: "100%", background: COLORS.red, color: "#fff", border: "none", borderRadius: "8px", padding: "13px 20px", fontWeight: 700, fontSize: "14px", cursor: "pointer", marginBottom: "16px" },
  flagStripe: { display: "flex", height: "8px", borderRadius: "4px", overflow: "hidden" },
  section: { padding: "18px 20px 20px", maxWidth: "560px", margin: "0 auto", width: "100%", boxSizing: "border-box" },
  h2: { fontFamily: "'Space Grotesk', sans-serif", fontSize: "19px", fontWeight: 700, margin: "0 0 14px" },
  backLink: { background: "transparent", border: "none", color: COLORS.gold, fontSize: "13px", fontWeight: 600, cursor: "pointer", padding: 0, marginBottom: "14px" },
  levelCard: { background: "#1E1D22", border: "1px solid #2E2D33", borderRadius: "10px", padding: "16px", marginBottom: "10px", display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer" },
  levelTitle: { fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: "15px", margin: "0 0 4px" },
  levelDesc: { fontSize: "12px", color: "#9C9990", margin: 0 },
  levelCount: { fontFamily: "'IBM Plex Mono', monospace", fontSize: "12px", color: COLORS.gold },
  lessonRow: { display: "flex", alignItems: "center", gap: "10px", background: "#1E1D22", border: "1px solid #2E2D33", borderRadius: "8px", padding: "12px", marginBottom: "7px", cursor: "pointer" },
  lessonNum: { fontFamily: "'IBM Plex Mono', monospace", fontSize: "11px", color: "#0A0A0A", background: COLORS.gold, width: "20px", height: "20px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 },
  lessonTitle: { flex: 1, fontSize: "13px", fontWeight: 500 },
  lessonStatus: { fontSize: "11px", color: "#9C9990" },
  lessonTabs: { display: "flex", gap: "4px", marginBottom: "14px", overflowX: "auto" },
  lessonTabBtn: { background: "#1E1D22", border: "1px solid #2E2D33", color: "#B8B5AC", borderRadius: "8px", padding: "8px 10px", fontSize: "11px", cursor: "pointer", whiteSpace: "nowrap" },
  lessonTabBtnActive: { background: COLORS.gold, color: "#0A0A0A", fontWeight: 700, borderColor: COLORS.gold },
  grammarCard: { background: COLORS.light, color: "#0A0A0A", borderRadius: "10px", padding: "18px" },
  grammarPoint: { fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: "15px", margin: "0 0 8px", display: "flex", alignItems: "center", gap: "8px" },
  grammarExplanation: { fontSize: "13px", lineHeight: 1.6, color: "#3A3833", margin: "0 0 10px" },
  grammarExample: { fontSize: "13px", fontStyle: "italic", color: COLORS.red, margin: "0 0 14px" },
  vocabRow: { display: "flex", alignItems: "center", gap: "8px", background: "#1E1D22", borderRadius: "8px", padding: "11px 12px", marginBottom: "7px" },
  vocabDe: { fontFamily: "'Space Grotesk', sans-serif", fontWeight: 600, fontSize: "13px", flex: 1 },
  vocabFr: { fontSize: "12px", color: "#9C9990" },
  genderTag: { fontFamily: "'IBM Plex Mono', monospace", fontSize: "10px", fontWeight: 600, color: "#fff", padding: "2px 7px", borderRadius: "999px", flexShrink: 0 },
  genderNeutral: { fontFamily: "'IBM Plex Mono', monospace", fontSize: "10px", color: "#6B6960", flexShrink: 0, width: "18px" },
  progressLabel: { fontFamily: "'IBM Plex Mono', monospace", fontSize: "11px", color: "#9C9990", margin: "0 0 12px" },
  quizQuestion: { fontSize: "15px", fontWeight: 600, margin: "0 0 14px" },
  optionsGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "9px" },
  optionButton: { background: "#1E1D22", border: "1px solid #2E2D33", color: "#F4F1E9", borderRadius: "8px", padding: "13px 9px", fontSize: "12px", cursor: "pointer" },
  optionCorrect: { background: "#1E4A28", borderColor: "#2E7A44" },
  optionWrong: { background: "#4A1E1E", borderColor: COLORS.red },
  resultCard: { background: COLORS.light, color: "#0A0A0A", borderRadius: "10px", padding: "22px", textAlign: "center" },
  resultScore: { fontFamily: "'Space Grotesk', sans-serif", fontSize: "36px", fontWeight: 700, margin: "0 0 8px" },
  resultLabel: { fontSize: "13px", marginBottom: "16px" },
  actionRow: { display: "flex", gap: "9px", flexWrap: "wrap" },
  buttonPrimary: { background: COLORS.gold, color: "#0A0A0A", border: "none", borderRadius: "8px", padding: "11px 16px", fontWeight: 700, fontSize: "13px", cursor: "pointer" },
  buttonGhost: { background: "transparent", border: "1px solid #38363D", color: "#F4F1E9", borderRadius: "8px", padding: "11px 16px", fontWeight: 600, fontSize: "13px", cursor: "pointer" },
  buttonGhostLight: { background: "transparent", border: "1px solid #C9C6BC", color: "#0A0A0A", borderRadius: "8px", padding: "9px 14px", fontWeight: 600, fontSize: "12px", cursor: "pointer" },
  buttonWrong: { background: COLORS.red, color: "#fff", border: "none", borderRadius: "8px", padding: "11px 16px", fontWeight: 700, fontSize: "13px", cursor: "pointer" },
  searchInput: { width: "100%", boxSizing: "border-box", background: "#1E1D22", border: "1px solid #2E2D33", color: "#F4F1E9", borderRadius: "8px", padding: "11px 13px", fontSize: "13px", marginBottom: "10px" },
  themeRow: { display: "flex", gap: "7px", flexWrap: "wrap", marginBottom: "14px" },
  themeChip: { background: "transparent", border: "1px solid #38363D", color: "#B8B5AC", borderRadius: "999px", padding: "6px 12px", fontSize: "12px", cursor: "pointer" },
  themeChipActive: { background: COLORS.gold, color: "#0A0A0A", borderColor: COLORS.gold, fontWeight: 700 },
  dictList: { display: "flex", flexDirection: "column", gap: "6px", maxHeight: "55vh", overflowY: "auto" },
  dictRow: { display: "flex", alignItems: "center", gap: "8px", padding: "9px 10px", borderBottom: "1px solid #2E2D33" },
  emptyState: { fontSize: "12px", color: "#9C9990" },
  audioCard: { background: "#1E1D22", border: "1px solid #2E2D33", borderRadius: "10px", padding: "16px", marginBottom: "14px" },
  errorText: { color: "#FF8A8A", fontSize: "12px" },
  textArea: { width: "100%", boxSizing: "border-box", minHeight: "65px", background: "#141414", border: "1px solid #2E2D33", color: "#F4F1E9", borderRadius: "8px", padding: "11px", fontSize: "13px", fontFamily: "'IBM Plex Sans', sans-serif", marginBottom: "10px", resize: "vertical" },
  translationBox: { display: "flex", flexWrap: "wrap", gap: "7px", marginTop: "12px" },
  translationChip: { background: "#141414", border: "1px solid #2E2D33", borderRadius: "999px", padding: "6px 10px", fontSize: "11px", display: "flex", alignItems: "center", gap: "4px" },
  speakBtn: { background: "transparent", border: "none", cursor: "pointer", fontSize: "14px", flexShrink: 0 },
  speakBtnSmall: { background: "transparent", border: "none", cursor: "pointer", fontSize: "11px", padding: 0, marginLeft: "2px" },
  blankRow: { display: "flex", alignItems: "center", gap: "10px", marginBottom: "9px" },
  blankFr: { fontSize: "13px", color: "#B8B5AC", width: "150px", flexShrink: 0 },
  blankInput: { flex: 1, background: "#1E1D22", border: "1px solid #2E2D33", color: "#F4F1E9", borderRadius: "6px", padding: "8px 10px", fontSize: "13px" },
  blankCorrect: { borderColor: "#2E7A44", background: "#1E4A28" },
  blankWrong: { borderColor: COLORS.red, background: "#4A1E1E" },
  conjRow: { display: "flex", justifyContent: "space-between", padding: "5px 0", borderBottom: "1px solid #2E2D33", fontSize: "12px" },
  conjPronoun: { color: "#9C9990" },
  conjForm: { fontFamily: "'Space Grotesk', sans-serif", fontWeight: 600 },
};

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App />);
