// The long text under the animated name on each typeface page (2026-12-08, at the
// user's request — "本文だけで、かなり長めに作って"). Sam's draft: the user has the
// last word on it.
//
// What it says of a drawing was checked against the shipped fonts (PARADISE Display
// VF13, PARADISE Sans VF48, Maxica VF46, Ango VF59) and against the descriptions in
// typefaces.ts, which hold the checked history. Glyph and language counts are left
// to the Information section, so that a new build does not make this wrong.
//
// Cut from nine paragraphs to five on 2026-12-09, at the user's request —
// "コンセプト本文が少し長すぎる": origin, idea, drawing and use stay; the
// OpenType features and the weights have sections of their own lower down.
//
// A blank line starts a new paragraph (the specimen sets it pre-wrap).

export interface DesignNotes {
	en: string;
	fr: string;
	/** Japanese, for the PARADISE families (2026-12-11). */
	ja?: string;
}

const paragraphs = (...p: string[]) => p.join('\n\n');

export const DESIGN_NOTES: Record<string, DesignNotes> = {
	'paradise-display': {
		en: paragraphs(
			'A line cut into stone has to stop somewhere. The carver can leave it blunt, or open it a little as it ends, so that the edge holds the light. Much of the character of an inscription is decided there, in the last few millimetres of each stroke.',
			'PARADISE Display is drawn from that moment. It is the display companion to PARADISE Sans, and it keeps the sans’s skeleton and proportions: the wide, full rounds, the narrow E, F and L, the open lowercase. What changes is what happens at the end of a stroke. A stem that stops square in the sans spreads here as it reaches the baseline or the head, in one curve that leaves the stem late and turns out only at the last moment.',
			'Contrast does the rest. Bars, arms and the tops and bottoms of the round letters are lighter than the stems, and the thin diagonals follow them. The terminals of C, G and S swell towards their ends; the lower strokes of c, e and t go the other way and thin to a point. A line of text gains a pulse that the sans, built to be even, does without.',
			'One axis runs from Hair to Black through seven named weights. The two ends are not the same drawing made lighter or heavier. In the Hair the flares are fine and sharp, barely more than a change of direction at the end of a thread. In the Black they grow into broad, curved feet that carry the weight of the stem down into the baseline. Between them, Regular holds the flare where it can still be seen in a headline without insisting on itself.',
			'Use it large. It is made for the names on a label, the head of a poster, the opening of a chapter, the one line on a package that has to be remembered. Where the text turns to paragraphs, hand over to PARADISE Sans: the two share their proportions, so a heading and the page under it read as one voice at two distances.'
		),
		fr: paragraphs(
			'Un trait taillé dans la pierre doit bien s’arrêter quelque part. Le graveur peut le laisser net, ou l’ouvrir un peu en le terminant, pour que l’arête accroche la lumière. Une grande part du caractère d’une inscription se joue là, dans les derniers millimètres de chaque trait.',
			'PARADISE Display naît de cet instant. Compagnon de titrage de PARADISE Sans, il en garde le squelette et les proportions : des rondes larges et pleines, un E, un F et un L étroits, des bas-de-casse ouverts. Ce qui change, c’est la fin du trait. Là où le fût du sans-serif s’arrête net, il s’évase ici en atteignant la ligne de base ou la tête, d’une courbe qui quitte le fût tard et ne se déploie qu’au dernier instant.',
			'Le contraste fait le reste. Les barres, les bras, le haut et le bas des rondes sont plus légers que les fûts, et les diagonales fines les suivent. Les terminaisons du C, du G et du S s’épaississent vers leur extrémité ; les traits inférieurs du c, du e et du t font l’inverse et s’affinent jusqu’à la pointe. La ligne y gagne une pulsation dont le sans-serif, fait pour être égal, se passe.',
			'Un seul axe va du Hair au Black en sept graisses nommées. Les deux extrémités ne sont pas un même dessin allégé ou alourdi. Dans le Hair, les évasements sont fins et aigus, à peine un changement de direction au bout d’un fil. Dans le Black, ils deviennent de larges pieds courbes qui font descendre le poids du fût jusqu’à la ligne de base. Entre les deux, le Regular les garde visibles dans un titre sans qu’ils insistent.',
			'Employez-le en grand. Il est fait pour les noms d’une étiquette, la tête d’une affiche, l’ouverture d’un chapitre, la ligne d’un emballage dont on doit se souvenir. Quand vient le paragraphe, passez la main à PARADISE Sans : les deux partagent leurs proportions, et le titre comme la page qu’il surmonte parlent d’une même voix à deux distances.'
		),
		ja: paragraphs(
			'石に刻む線は、どこかで終わらせなければなりません。そのまま断ち切ることもできれば、終わり際をわずかに広げて、エッジに光が当たるようにすることもできます。碑文の印象の多くは、この各ストロークの最後の数ミリで決まります。',
			'PARADISE Displayは、この終わり方に着目してデザインした書体です。PARADISE Sansと対になる見出し用の書体で、Sansの骨格とプロポーション（幅が広くふくよかな丸い文字、細身のE・F・L、開いた小文字）を受け継いでいます。違いはストロークの終わり方です。Sansでは角で止まるステムが、ここではベースラインや上端に近づくところで広がります。カーブはステムの終わり近くで始まり、最後の最後で外へ開きます。',
			'残りはコントラストが担います。横画、アーム、丸い文字の上下はステムより細く、細い斜線もそれにならいます。C、G、Sのターミナルは先端に向かって太くなり、c、e、tの下側のストロークは逆に細くなって尖ります。均一さを目指したSansにはない抑揚が、文字の並びに生まれます。',
			'ウェイト軸はHairからBlackまでで、名前のついたウェイトが7つあります。両端は、同じデザインを細くしたり太くしたりしただけのものではありません。Hairのフレアは細く鋭く、糸のような線の先でわずかに向きが変わる程度です。Blackでは幅の広いカーブした足になり、ステムの重さをベースラインまで受け止めます。その間のRegularでは、見出しに使ったときにフレアが見え、かつ主張しすぎない程度に抑えています。',
			'大きなサイズで使うための書体です。ラベルの名前、ポスターの見出し、章の冒頭、パッケージで覚えてもらいたい一行などに向いています。本文にはPARADISE Sansを使ってください。2書体はプロポーションが共通しているので、見出しと本文を組み合わせても、ひとつの声として自然に読めます。'
		)
	},

	// PARADISE Flare (2026-12-10): Sam's draft, checked against flare.py and
	// ParadiseFlare-VF06 (what is flared, what is pointed, what is shortened);
	// the two sentences on the flare's size brought to VF10 the same day; on 2026-12-11 to VF14
	// (the Hair's flare 0.75 x, the Black's stem ends 0.69 x; A V W blunting from 650 to 900).
	'paradise-flare': {
		en: paragraphs(
			'Some letters are drawn and some are cut, and the difference shows at the ends. A drawn stroke stops where the pen lifts. A cut one is finished with the chisel, and the carver lets the line open a little as it ends, so that the edge has something to hold. The flared capital is made of that gesture: no serifs, and yet not without feet.',
			'PARADISE Flare gives that ending to PARADISE Sans. Nothing else is asked to change. It keeps the skeleton, the proportions and the set of characters; everything happens at the stroke ends. A stem opens out over its last stretch in one long, slow bracket that meets the end at a point, a little less on the lowercase. The arm of an E, F, L, T or Z widens along its whole length, a long shallow wedge. A foot that leans out on the baseline, as in A, K and X, keeps its outer side straight and turns its inner side upright.',
			'The rounds change less. The inside of an O, C or e thins a little at the top and the bottom, as it does in stressed letters, and the joins of n, m and h leave the stem more thinly; the contrast stays low. A, V and W come to points, which blunt by degrees from the Bold to the Black, and the middle arm of E and F is shorter than the others.',
			'One axis runs from Hair to Black through seven named weights. The flare keeps near one size through them, a little finer in the Hair and gentler in the Black, so it shows in the Hair and stays a flare, not a slab, in the Black.',
			'Use it where the letters should look cut: the names on stone and metal, a label, the title of a book, a poster, a sign. It sets text too. It shares PARADISE Sans’s proportions, so the two can be exchanged line by line, the flare for the headline and the sans for the paragraph.'
		),
		fr: paragraphs(
			'Certaines lettres sont dessinées, d’autres taillées, et la différence se voit au bout du trait. Un trait dessiné s’arrête là où la plume se lève. Un trait taillé s’achève au ciseau, et le graveur le laisse s’ouvrir un peu en finissant, pour que l’arête ait de quoi tenir. La capitale évasée est faite de ce geste : pas d’empattements, et pourtant pas sans pieds.',
			'PARADISE Flare donne cette terminaison à PARADISE Sans. Rien d’autre n’est censé changer. Il garde le squelette, les proportions et le jeu de caractères ; tout se passe à l’extrémité des traits. Un fût s’ouvre sur sa dernière longueur en un long congé lent qui rejoint l’extrémité en pointe, un peu moins dans les bas-de-casse. Le bras d’un E, F, L, T ou Z s’élargit sur toute sa longueur, en un long biseau peu profond. Un pied qui s’écarte sur la ligne de base, comme dans A, K et X, garde son côté extérieur droit et redresse son côté intérieur.',
			'Les rondes changent moins. L’intérieur d’un O, d’un C ou d’un e s’amincit un peu en haut et en bas, comme dans les lettres à contraste, et les jonctions du n, du m et du h quittent le fût plus finement ; le contraste reste faible. A, V et W se terminent en pointe, une pointe qui s’émousse peu à peu du Bold au Black, et le bras du milieu du E et du F est plus court que les autres.',
			'Un seul axe va du Hair au Black en sept graisses nommées. L’évasement garde à peu près la même taille de l’une à l’autre, un peu plus fin dans le Hair et plus doux dans le Black : il se voit dans le Hair et reste, dans le Black, un évasement et non une égyptienne.',
			'Employez-le là où les lettres doivent paraître taillées : les noms sur pierre et sur métal, une étiquette, le titre d’un livre, une affiche, une enseigne. Il compose aussi du texte. Il partage les proportions de PARADISE Sans, et l’on peut donc passer de l’un à l’autre ligne à ligne, l’évasé pour le titre et le sans pour le paragraphe.'
		),
		ja: paragraphs(
			'文字には描かれたものと刻まれたものがあり、その違いはストロークの端に表れます。描いた線は、ペンを離したところで終わります。刻んだ線はノミで仕上げられ、職人は終わり際で線をわずかに広げて、エッジにしっかりとした形を持たせます。フレア・キャピタルはこの手の動きから生まれた文字で、セリフはないものの、足がないわけではありません。',
			'PARADISE Flareは、PARADISE Sansにこの終わり方を与えた書体です。それ以外は変えていません。骨格、プロポーション、収録文字はSansと同じで、変化はすべてストロークの端に集まっています。ステムは最後の区間で長くゆるやかなブラケットを描いて広がり、端と鋭い角で交わります。小文字ではその広がりがやや控えめです。E、F、L、T、Zのアームは全長にわたって少しずつ広がり、細長いくさび形になります。A、K、Xのようにベースライン上で外に傾く足は、外側を直線のまま保ち、内側を垂直に起こしています。',
			'丸い文字の変化はそれより小さめです。O、C、eの内側は、ストレスのある文字のように上下がわずかに細くなり、n、m、hの接合部もステムから細く分かれますが、コントラストは低いままです。A、V、Wの頂点は尖っていて、BoldからBlackにかけて少しずつ鈍くなります。また、EとFの中央のアームはほかより短くしています。',
			'ウェイト軸はHairからBlackまでで、名前のついたウェイトが7つあります。フレアの大きさはどのウェイトでもほぼ同じで、Hairではやや細く、Blackではややなだらかにしています。そのため、Hairでもフレアがきちんと見え、Blackでもスラブセリフのようにならず、フレアのまま保たれます。',
			'石や金属に入れる名前、ラベル、本のタイトル、ポスター、サインなど、文字を刻まれたように見せたい場面に向いています。本文にも使えます。PARADISE Sansとプロポーションが共通しているので、見出しはFlare、本文はSansのように、行単位で入れ替えて使えます。'
		)
	},

	'paradise-sans': {
		en: paragraphs(
			'Before a letter was ever cast, it was cut. A carver set out a line on stone or metal, took up a tool, and made each stroke once. What the tool could do easily stayed in the letter, and so did what the material would not allow. PARADISE Sans begins with letters of that kind, in inscriptions that survive to this day.',
			'Above all it looks to a moment when the Middle Ages were ending and interest in the classical world was reviving. Carvers who had old churches and ruins close at hand moved away from Gothic letters in search of “ancient” ones. What they cut was no copy of the Roman capital. Coloured by the memory of the Romanesque inscriptions around them, it was a new capital, part ancient and part medieval.',
			'It did not last. In time the classical serifs returned to inscriptional capitals, and this spare letter became a brief chapter in the history of lettering. That is part of its interest. A style that was never worked through to the end leaves room to ask where else it might have gone.',
			'PARADISE Sans takes up the restraint of that chapter and carries it further. The forms are pared back and rebuilt, not as a revival but as a sans serif for the present. There are no serifs to lean on, so the character has to come from proportion and from the stroke itself. The rounds are wide and full; E, F and L stand narrow beside them; the heavy diagonals taper as they go, as a cut stroke does.',
			'It suits work where a thing should look made to last without looking old: the identity of a museum or a press, wayfinding on stone and metal, the jacket and the text of a book, a coin, a label, a screen. For titles that need a more open voice, PARADISE Display flares the same skeleton, and the two can share a page.'
		),
		fr: paragraphs(
			'Avant d’être fondue, la lettre fut taillée. Le graveur traçait sa ligne sur la pierre ou le métal, prenait l’outil et faisait chaque trait une fois. Ce que l’outil faisait sans peine restait dans la lettre, et de même ce que la matière refusait. PARADISE Sans part de lettres de cette sorte, dans des inscriptions parvenues jusqu’à nous.',
			'Il se tourne avant tout vers une époque où le Moyen Âge s’achevait et où renaissait l’intérêt pour l’Antiquité. Des graveurs qui avaient vieilles églises et ruines sous les yeux s’éloignèrent des lettres gothiques, en quête de lettres « antiques ». Ce qu’ils gravèrent n’était pas une copie de la capitale romaine. Imprégnée du souvenir des inscriptions romanes alentour, c’était une capitale nouvelle, mi-antique, mi-médiévale.',
			'Elle ne dura pas. Avec le temps, les empattements classiques revinrent sur les capitales des inscriptions, et cette lettre dépouillée devint un bref chapitre de l’histoire de la lettre. C’est en partie ce qui la rend précieuse : un style qui n’a pas été mené à son terme laisse la place de se demander où il aurait pu aller encore.',
			'PARADISE Sans reprend la retenue de ce chapitre et la pousse plus loin. Les formes sont épurées puis reconstruites, non comme une restitution mais comme un sans-serif pour aujourd’hui. Sans empattements sur quoi s’appuyer, le caractère doit venir des proportions et du trait lui-même. Les rondes sont larges et pleines ; le E, le F et le L se tiennent étroits auprès d’elles ; les diagonales fortes s’amincissent en chemin, comme un trait entaillé.',
			'Il convient aux travaux où une chose doit paraître faite pour durer sans paraître ancienne : l’identité d’un musée ou d’une maison d’édition, la signalétique sur pierre et métal, la jaquette et le texte d’un livre, une monnaie, une étiquette, un écran. Pour les titres qui veulent une voix plus ouverte, PARADISE Display évase le même squelette, et les deux partagent volontiers une page.'
		),
		ja: paragraphs(
			'文字は、活字として鋳造されるより前に、刻まれるものでした。職人は石や金属に線を割り付け、道具を手に取り、一画ずつ一度で刻みました。道具が得意とした動きも、素材が許さなかったことも、そのまま文字の形に残っています。PARADISE Sansは、いまも残る碑文の、そうした文字から出発しています。',
			'とくに参照したのは、中世が終わりに近づき、古典古代への関心が高まっていた時期です。古い教会や遺跡を身近に見ていた職人たちは、ゴシック体から離れ、「古代」の文字を求めました。ただし、彼らが刻んだのは古代ローマのキャピタルの写しではありません。周囲に残るロマネスク期の碑文の影響を受けた、古代と中世が混ざり合った新しいキャピタルでした。',
			'この様式は長くは続きませんでした。やがて碑文のキャピタルには古典的なセリフが戻り、この簡素な文字はレタリングの歴史の短い一章となりました。そこにこの文字のおもしろさがあります。最後まで発展しきらなかった様式には、ほかにどんな方向へ進めたのかを考える余地が残されています。',
			'PARADISE Sansは、その一章が持つ抑制を受け継ぎ、さらに推し進めています。形を削ぎ落として組み立て直し、復刻ではなく現代のサンセリフとして仕上げました。頼れるセリフがないため、個性はプロポーションとストロークそのものから生み出す必要があります。丸い文字は幅が広くふくよかで、E、F、Lはその横で細身に立ちます。太い斜線は、刻んだ線のように先へ行くほど細くなります。',
			'古びて見せずに、長く残るものとして見せたい仕事に向いています。美術館や出版社のアイデンティティ、石や金属のサイン、本のカバーと本文、コイン、ラベル、画面などです。もう少し表情のある見出しが必要な場合は、同じ骨格にフレアを加えたPARADISE Displayがあり、2書体を同じページで組み合わせられます。'
		)
	},

	'tf-maxa': {
		en: paragraphs(
			'In the middle of the twentieth century, designers on both sides of Europe asked what a sans serif for modern life should be. TF Maxa is drawn from two of their answers.',
			'In Switzerland, Helvetica made the grotesque firm, dense and even. Its strength is that nothing in it calls out: terminals are level, curves are held tight, letters sit close, and a page of it has one tone from edge to edge. In the 1960s, in Dresden, the book designer Gert Wunderlich drew Maxima for Typoart as East Germany’s own answer. His sans keeps the proportions of the classical roman in its capitals, and cuts a narrow lowercase for reading.',
			'Maxa takes its build from the first and its measure from the second. The terminals are level, the curves firm and the spacing close. The capitals, though, are not all pressed to a common width. O, C, D and G are broad; E, F and L are narrow; M stands on splayed legs. Each takes the room its roman ancestor took.',
			'The ascenders rise above the capitals. It is a matter of a few units, and it changes how a sentence looks. A capital no longer stands as the tallest thing in the line, so names and nouns sit quietly among the words around them. German, which capitalises every noun, is the plainest case; a list of people, places or titles is another.',
			'Maxa is for the long middle of design work: the manual, the sign, the annual report, the screen that is read every day. It asks for no attention and repays a second look.'
		),
		fr: paragraphs(
			'Au milieu du vingtième siècle, des deux côtés de l’Europe, des dessinateurs se demandèrent ce que devait être un sans-serif pour la vie moderne. TF Maxa naît de deux de leurs réponses.',
			'En Suisse, l’Helvetica rendit la grotesque ferme, dense et régulière. Sa force est que rien n’y appelle l’œil : les terminaisons sont horizontales, les courbes tendues, les lettres serrées, et la page garde un même ton d’un bord à l’autre. Dans les années 1960, à Dresde, le graphiste du livre Gert Wunderlich dessina la Maxima pour Typoart, réponse propre de l’Allemagne de l’Est. Sa linéale garde dans les capitales les proportions de la romaine classique et taille des bas-de-casse étroits pour la lecture.',
			'Maxa prend à la première sa construction et à la seconde sa mesure. Les terminaisons sont horizontales, les courbes fermes, l’approche serrée. Les capitales, elles, ne sont pas toutes ramenées à une même largeur. Le O, le C, le D et le G sont amples ; le E, le F et le L étroits ; le M se tient jambes écartées. Chacune prend la place que prenait son ancêtre romaine.',
			'Les ascendantes dépassent les capitales. Il s’agit de quelques unités, et la phrase en est changée. La capitale n’est plus ce qu’il y a de plus haut dans la ligne : noms propres et substantifs restent discrets parmi les mots qui les entourent. L’allemand, qui met la majuscule à chaque nom, en est le cas le plus clair ; une liste de personnes, de lieux ou de titres en est un autre.',
			'Maxa est fait pour le long cours du travail graphique : le manuel, le panneau, le rapport annuel, l’écran qu’on lit chaque jour. Il ne réclame pas l’attention et récompense un second regard.'
		)
	},

	'tf-humorist': {
		en: paragraphs(
			'In 1916, Edward Johnston drew an alphabet for the London Underground. Its capitals took their proportions from Roman inscriptions, and its lowercase kept the memory of the broad pen. Eric Gill, who had been his pupil, drew his own sans serif on that ground in the late 1920s. It went on to speak for railways and paperbacks alike, and to become one of the voices by which a century knows itself.',
			'TF Humorist carries that humanist line forward. Every letter is redrawn from scratch. What stays are the small gestures: the way a capital takes its width, the point where two strokes meet, the cut at the head of a t. They are what make the original feel written as much as built.',
			'The name is a small joke on the family it belongs to. A humanist sans is one that remembers the hand. Humorist remembers it too, and does not mind being seen to enjoy itself.',
			'The capitals keep the old proportions. O and C are close to the circle, and E, F and L are narrow beside them. M opens its legs and drops its middle to a point; A, V and W come to sharp tips. Set a word in capitals and it has the measured step of an inscription, wide, narrow, wide, instead of a row of letters trimmed to one size.',
			'The heritage is British and the work is for the present. Nothing here asks to be taken for an old typeface. The aim is the quality that kept the old one in use: letters plain enough to be read without thought, and particular enough to be recognised.'
		),
		fr: paragraphs(
			'En 1916, Edward Johnston dessine un alphabet pour le métro de Londres. Ses capitales tiennent leurs proportions des inscriptions romaines, et ses bas-de-casse gardent le souvenir de la plume large. Eric Gill, qui fut son élève, dessine sur ce terrain son propre sans-serif à la fin des années 1920. Il deviendra la voix des chemins de fer comme des livres de poche, et l’une de celles auxquelles un siècle se reconnaît.',
			'TF Humorist prolonge cette lignée humaniste. Chaque lettre est redessinée de zéro. Restent les petits gestes : la largeur que prend une capitale, la pointe où deux traits se rencontrent, la coupe à la tête du t. Ce sont eux qui font que l’original semble écrit autant que construit.',
			'Son nom est une petite plaisanterie sur sa famille. Un sans-serif humaniste est celui qui se souvient de la main. Humorist s’en souvient aussi, et ne craint pas qu’on le voie s’amuser.',
			'Les capitales gardent les proportions anciennes. Le O et le C approchent du cercle, et le E, le F et le L restent étroits auprès d’eux. Le M écarte les jambes et fait descendre son milieu en pointe ; le A, le V et le W finissent aigus. Un mot en capitales a le pas mesuré d’une inscription, large, étroit, large, au lieu d’un rang de lettres taillées au même patron.',
			'L’héritage est britannique et le travail est pour aujourd’hui. Rien ici ne demande à passer pour un caractère ancien. Le but est la qualité qui a gardé l’ancien en usage : des lettres assez simples pour se lire sans y penser, et assez particulières pour être reconnues.'
		)
	}
};
