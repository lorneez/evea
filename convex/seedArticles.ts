/**
 * The three starter stories. General education, written for Evelina to review:
 * no claim is made about any product. Sources are listed in each body.
 * Translations have not been reviewed by native speakers.
 */
type Text = { title: string; excerpt: string; body: string };

const barrierSource = "[Yosipovitch et al., 1998, Journal of Investigative Dermatology](https://pubmed.ncbi.nlm.nih.gov/9424081/)";
const lipSource = "[American Academy of Dermatology](https://www.aad.org/public/everyday-care/skin-care-basics/dry/heal-dry-chapped-lips)";
const maskSource = "[Greco et al., 2023, Sleep](https://pubmed.ncbi.nlm.nih.gov/36521010/)";
const sleepSource = "[U.S. National Heart, Lung, and Blood Institute](https://www.nhlbi.nih.gov/health/sleep-deprivation/healthy-sleep-habits)";

const barrier: Record<string, Text> = {
  en: {
    title: "what your skin barrier does overnight",
    excerpt: "the biology behind the evening routine: what the barrier is, how it changes through the day, and what a gentle night can look like.",
    body: `## a wall of cells and lipids

The outermost layer of your skin is called the stratum corneum. It is often described as brick and mortar: flattened cells are the bricks, and lipids such as ceramides, cholesterol and fatty acids are the mortar. Together they slow water leaving the skin and keep many irritants out.

## the barrier keeps time

Skin does not behave the same way all day. A small study of healthy volunteers measured it every two hours and found that water loss through the skin followed a daily rhythm, with the skin more permeable in the evening and at night than in the morning. That is one reason many people notice dryness or tightness at bedtime.

## what a gentle evening looks like

- cleanse without stripping: lukewarm water and a mild [cleanser](/shop/cleanser)
- apply hydration to slightly damp skin, for example a [serum](/shop/serum)
- follow with a [moisturizer](/shop/moisturizer) to slow water loss
- add new products one at a time, so you can tell what suits you

More steps are not automatically better. If your skin stings, flakes or stays red, simplify, and speak with a dermatologist if it continues.

## sources

- ${barrierSource}`,
  },
  es: {
    title: "lo que hace la barrera de tu piel durante la noche",
    excerpt: "la biología detrás de la rutina nocturna: qué es la barrera, cómo cambia a lo largo del día y cómo puede ser una noche suave.",
    body: `## un muro de células y lípidos

La capa más externa de la piel se llama estrato córneo. Suele describirse como ladrillo y mortero: las células aplanadas son los ladrillos, y lípidos como las ceramidas, el colesterol y los ácidos grasos son el mortero. Juntos frenan la salida de agua y mantienen fuera muchos irritantes.

## la barrera tiene horario

La piel no se comporta igual todo el día. Un pequeño estudio con voluntarios sanos la midió cada dos horas y observó que la pérdida de agua seguía un ritmo diario, con la piel más permeable por la tarde y la noche que por la mañana. Es una de las razones por las que muchas personas notan sequedad o tirantez al acostarse.

## cómo es una noche suave

- limpia sin resecar: agua templada y un [limpiador](/shop/cleanser) suave
- aplica hidratación sobre la piel ligeramente húmeda, por ejemplo un [sérum](/shop/serum)
- sigue con una [crema hidratante](/shop/moisturizer) para frenar la pérdida de agua
- incorpora productos nuevos de uno en uno, para saber qué te sienta bien

Más pasos no siempre es mejor. Si la piel escuece, se descama o sigue roja, simplifica, y consulta a un dermatólogo si continúa.

## fuentes

- ${barrierSource}`,
  },
  ko: {
    title: "밤사이 피부 장벽이 하는 일",
    excerpt: "저녁 루틴 뒤의 생물학: 장벽이 무엇인지, 하루 동안 어떻게 달라지는지, 순한 밤은 어떤 모습인지.",
    body: `## 세포와 지질로 쌓은 벽

피부의 가장 바깥층은 각질층이라고 합니다. 흔히 벽돌과 모르타르에 비유합니다. 납작한 세포가 벽돌이고, 세라마이드·콜레스테롤·지방산 같은 지질이 모르타르입니다. 이 둘이 함께 수분이 빠져나가는 속도를 늦추고 많은 자극 물질을 막아 줍니다.

## 장벽에도 시간표가 있어요

피부는 하루 종일 똑같이 움직이지 않습니다. 건강한 자원자를 대상으로 두 시간마다 측정한 소규모 연구에서는 피부를 통한 수분 손실이 하루 주기를 따랐고, 아침보다 저녁과 밤에 투과성이 더 높았습니다. 잠자리에 들 때 건조함이나 당김을 느끼는 이유 중 하나입니다.

## 순한 저녁 루틴

- 당기지 않게 세안하기: 미지근한 물과 순한 [클렌저](/shop/cleanser)
- 약간 촉촉한 피부에 수분 더하기, 예를 들면 [세럼](/shop/serum)
- [보습제](/shop/moisturizer)로 마무리해 수분 손실 늦추기
- 새 제품은 하나씩 더해서 나에게 맞는지 확인하기

단계가 많다고 더 좋은 것은 아닙니다. 따갑거나 각질이 일거나 붉은기가 계속되면 루틴을 줄이고, 지속되면 피부과 전문의와 상담하세요.

## 출처

- ${barrierSource}`,
  },
  zh: {
    title: "夜里，皮肤屏障在做什么",
    excerpt: "晚间护理背后的生物学：屏障是什么、一天中如何变化，以及温和的夜晚可以是什么样子。",
    body: `## 由细胞和脂质砌成的墙

皮肤最外层叫作角质层。人们常把它比作砖和灰浆：扁平的细胞是砖，神经酰胺、胆固醇和脂肪酸等脂质是灰浆。两者一起减缓水分流失，并挡住许多刺激物。

## 屏障也有作息

皮肤并非全天表现一致。一项针对健康志愿者的小型研究每两小时测量一次，发现经皮水分流失呈现昼夜节律，傍晚和夜间皮肤的通透性高于早晨。这是许多人睡前感到干燥或紧绷的原因之一。

## 温和的晚间步骤

- 清洁但不过度：温水加温和的[洁面](/shop/cleanser)
- 趁皮肤微湿时补水，例如[精华](/shop/serum)
- 再用[保湿霜](/shop/moisturizer)减缓水分流失
- 新产品一次只加一样，才能分辨什么适合你

步骤多不一定更好。如果出现刺痛、脱皮或持续发红，请简化护理；若仍未好转，请咨询皮肤科医生。

## 参考来源

- ${barrierSource}`,
  },
  ja: {
    title: "夜のあいだ、肌のバリアがしていること",
    excerpt: "夜のお手入れを支える生物学。バリアとは何か、一日の中でどう変わるのか、やさしい夜とはどんなものか。",
    body: `## 細胞と脂質でできた壁

肌のいちばん外側は角層と呼ばれます。よくレンガとモルタルにたとえられます。平たい細胞がレンガ、セラミド・コレステロール・脂肪酸などの脂質がモルタルです。合わせて水分が逃げるのをゆるやかにし、多くの刺激物を防ぎます。

## バリアにもリズムがある

肌は一日中同じではありません。健康な参加者を2時間ごとに測定した小規模な研究では、肌からの水分蒸散に日内リズムがあり、朝より夕方から夜のほうが透過性が高いことが示されました。寝る前に乾燥やつっぱりを感じやすい理由のひとつです。

## やさしい夜のお手入れ

- 落としすぎない洗顔：ぬるま湯とマイルドな[クレンザー](/shop/cleanser)
- 少し湿った肌にうるおいを。たとえば[セラム](/shop/serum)
- [モイスチャライザー](/shop/moisturizer)で水分の蒸散をゆるやかに
- 新しいアイテムはひとつずつ。合うかどうかがわかります

ステップが多いほど良いわけではありません。しみる、皮むけ、赤みが続くときはシンプルにし、改善しなければ皮膚科に相談してください。

## 出典

- ${barrierSource}`,
  },
  fr: {
    title: "ce que fait la barrière cutanée pendant la nuit",
    excerpt: "la biologie derrière la routine du soir : ce qu’est la barrière, comment elle change au fil du jour et à quoi ressemble une soirée douce.",
    body: `## un mur de cellules et de lipides

La couche la plus externe de la peau s’appelle la couche cornée. On la compare souvent à des briques et du mortier : les cellules aplaties sont les briques, et des lipides comme les céramides, le cholestérol et les acides gras forment le mortier. Ensemble, ils ralentissent la fuite de l’eau et bloquent de nombreux irritants.

## la barrière suit un horaire

La peau ne se comporte pas de la même façon toute la journée. Une petite étude menée sur des volontaires en bonne santé l’a mesurée toutes les deux heures : la perte en eau suivait un rythme quotidien, la peau étant plus perméable le soir et la nuit que le matin. C’est l’une des raisons pour lesquelles on ressent souvent des tiraillements au coucher.

## une soirée douce

- nettoyer sans décaper : eau tiède et un [nettoyant](/shop/cleanser) doux
- hydrater sur peau légèrement humide, par exemple avec un [sérum](/shop/serum)
- poursuivre avec une [crème hydratante](/shop/moisturizer) pour limiter la perte en eau
- introduire les nouveautés une à une, pour savoir ce qui vous convient

Plus d’étapes ne veut pas dire mieux. Si la peau picote, pèle ou reste rouge, simplifiez, et consultez un dermatologue si cela persiste.

## sources

- ${barrierSource}`,
  },
  de: {
    title: "was deine hautbarriere über nacht tut",
    excerpt: "die biologie hinter der abendroutine: was die barriere ist, wie sie sich im tagesverlauf verändert und wie ein sanfter abend aussehen kann.",
    body: `## eine mauer aus zellen und lipiden

Die äußerste Schicht der Haut heißt Hornschicht. Oft wird sie mit Ziegeln und Mörtel verglichen: Flache Zellen sind die Ziegel, Lipide wie Ceramide, Cholesterin und Fettsäuren der Mörtel. Zusammen bremsen sie den Wasserverlust und halten viele Reizstoffe fern.

## die barriere hat ihren rhythmus

Die Haut verhält sich nicht den ganzen Tag gleich. Eine kleine Studie mit gesunden Freiwilligen maß alle zwei Stunden und fand: Der Wasserverlust über die Haut folgt einem Tagesrhythmus, abends und nachts ist sie durchlässiger als morgens. Auch deshalb spüren viele vor dem Schlafen Trockenheit oder Spannen.

## ein sanfter abend

- reinigen, ohne auszutrocknen: lauwarmes Wasser und ein milder [Reiniger](/shop/cleanser)
- Feuchtigkeit auf die leicht feuchte Haut geben, zum Beispiel ein [Serum](/shop/serum)
- mit einer [Feuchtigkeitscreme](/shop/moisturizer) den Wasserverlust bremsen
- Neues einzeln einführen, damit du weißt, was dir guttut

Mehr Schritte sind nicht automatisch besser. Brennt die Haut, schuppt sie oder bleibt gerötet, vereinfache und sprich mit einer Hautärztin oder einem Hautarzt, wenn es anhält.

## quellen

- ${barrierSource}`,
  },
  pt: {
    title: "o que a barreira da sua pele faz durante a noite",
    excerpt: "a biologia por trás da rotina noturna: o que é a barreira, como ela muda ao longo do dia e como pode ser uma noite gentil.",
    body: `## um muro de células e lipídios

A camada mais externa da pele se chama estrato córneo. Costuma ser comparada a tijolo e argamassa: as células achatadas são os tijolos, e lipídios como ceramidas, colesterol e ácidos graxos são a argamassa. Juntos, reduzem a saída de água e barram muitos irritantes.

## a barreira tem horário

A pele não se comporta igual o dia todo. Um pequeno estudo com voluntários saudáveis fez medições a cada duas horas e viu que a perda de água seguia um ritmo diário, com a pele mais permeável no fim do dia e à noite do que de manhã. É um dos motivos pelos quais muita gente sente a pele repuxar na hora de dormir.

## como é uma noite gentil

- limpe sem ressecar: água morna e um [sabonete facial](/shop/cleanser) suave
- aplique hidratação na pele levemente úmida, por exemplo um [sérum](/shop/serum)
- finalize com um [hidratante](/shop/moisturizer) para reduzir a perda de água
- acrescente um produto novo de cada vez, para saber o que funciona

Mais passos não são automaticamente melhores. Se a pele arder, descamar ou continuar vermelha, simplifique, e procure um dermatologista se persistir.

## fontes

- ${barrierSource}`,
  },
  vi: {
    title: "hàng rào da làm gì trong đêm",
    excerpt: "sinh học đằng sau chu trình buổi tối: hàng rào da là gì, thay đổi ra sao trong ngày và một đêm dịu nhẹ trông thế nào.",
    body: `## bức tường của tế bào và lipid

Lớp ngoài cùng của da gọi là lớp sừng. Người ta thường ví nó như gạch và vữa: các tế bào dẹt là gạch, còn lipid như ceramide, cholesterol và axit béo là vữa. Chúng cùng làm chậm việc mất nước và ngăn nhiều chất gây kích ứng.

## hàng rào da có giờ giấc

Da không hoạt động giống nhau suốt cả ngày. Một nghiên cứu nhỏ trên người khỏe mạnh, đo hai giờ một lần, cho thấy sự mất nước qua da theo nhịp ngày đêm, da dễ thấm hơn vào buổi tối và ban đêm so với buổi sáng. Đó là một lý do nhiều người thấy khô hoặc căng da trước khi ngủ.

## một buổi tối dịu nhẹ

- làm sạch mà không làm khô: nước ấm và [sữa rửa mặt](/shop/cleanser) dịu nhẹ
- cấp ẩm khi da còn hơi ẩm, ví dụ với [serum](/shop/serum)
- tiếp theo là [kem dưỡng ẩm](/shop/moisturizer) để giảm mất nước
- thêm từng sản phẩm mới một, để biết cái nào hợp với bạn

Nhiều bước hơn không hẳn là tốt hơn. Nếu da châm chích, bong tróc hoặc đỏ kéo dài, hãy đơn giản hóa và gặp bác sĩ da liễu nếu tình trạng tiếp diễn.

## nguồn

- ${barrierSource}`,
  },
};

const lips: Record<string, Text> = {
  en: {
    title: "why lips feel dry by morning",
    excerpt: "lips are built differently from the rest of your face. a few quiet habits can make nights easier on them.",
    body: `## thinner, and less protected

The skin of the lips has a very thin outer layer and few, if any, oil glands. It holds water less well than the skin around it, so dry air shows up there first.

## what tends to make it worse

- licking your lips: saliva evaporates and leaves them drier
- flavored or fragranced balms, and ingredients such as menthol, camphor or eucalyptus, which dermatologists suggest avoiding while lips are chapped
- breathing through your mouth, and very dry rooms

## a simple night habit

Apply a bland, non-irritating balm or ointment before bed, and drink water through the day. A humidifier can help in dry months. Our [overnight lip treatment](/shop/no-001) is a concept in development, so for now choose a plain product you already tolerate.

By day, lips need sun protection too: look for a lip balm with SPF 30 or higher.

If lips do not improve after two or three weeks of gentle care, see a dermatologist.

## sources

- ${lipSource}`,
  },
  es: {
    title: "por qué los labios amanecen secos",
    excerpt: "los labios están hechos de otra manera que el resto del rostro. unos pocos hábitos tranquilos pueden hacerles la noche más fácil.",
    body: `## más finos y menos protegidos

La piel de los labios tiene una capa externa muy fina y pocas glándulas sebáceas, o ninguna. Retiene peor el agua que la piel que los rodea, así que el aire seco se nota primero ahí.

## lo que suele empeorarlo

- lamerse los labios: la saliva se evapora y los deja más secos
- bálsamos con sabor o perfume, e ingredientes como mentol, alcanfor o eucalipto, que los dermatólogos aconsejan evitar con los labios agrietados
- respirar por la boca y las habitaciones muy secas

## un hábito nocturno sencillo

Aplica antes de dormir un bálsamo o ungüento neutro, que no irrite, y bebe agua durante el día. Un humidificador puede ayudar en los meses secos. Nuestro [tratamiento labial nocturno](/shop/no-001) es un concepto en desarrollo; por ahora elige un producto sencillo que ya toleres.

De día los labios también necesitan protección solar: busca un bálsamo con FPS 30 o más.

Si no mejoran tras dos o tres semanas de cuidado suave, consulta a un dermatólogo.

## fuentes

- ${lipSource}`,
  },
  ko: {
    title: "아침이면 입술이 마르는 이유",
    excerpt: "입술은 얼굴의 다른 부위와 다르게 생겼어요. 작은 습관 몇 가지로 밤이 한결 편해질 수 있어요.",
    body: `## 더 얇고, 덜 보호돼요

입술 피부는 바깥층이 매우 얇고 피지선이 거의 없습니다. 주변 피부보다 수분을 잘 붙잡지 못해서 건조한 공기의 영향이 가장 먼저 나타납니다.

## 더 나빠지게 하는 것들

- 입술 핥기: 침이 마르면서 더 건조해집니다
- 맛이나 향이 있는 립밤, 멘톨·캠퍼·유칼립투스 성분: 입술이 텄을 때는 피하라고 피부과 전문의들이 권합니다
- 입으로 숨쉬기, 매우 건조한 방

## 간단한 밤 습관

자기 전에 자극 없는 순한 밤이나 연고를 바르고, 낮 동안 물을 마셔 주세요. 건조한 계절에는 가습기도 도움이 됩니다. 저희 [오버나이트 립 트리트먼트](/shop/no-001)는 아직 개발 중인 콘셉트이니, 지금은 이미 잘 맞는 단순한 제품을 고르세요.

낮에는 입술도 자외선 차단이 필요합니다. SPF 30 이상의 립밤을 찾아 보세요.

2~3주 동안 순하게 관리해도 나아지지 않으면 피부과에 방문하세요.

## 출처

- ${lipSource}`,
  },
  zh: {
    title: "为什么早上嘴唇总是干的",
    excerpt: "嘴唇的结构和脸上其他部位不同。几个小习惯可以让它们的夜晚轻松一些。",
    body: `## 更薄，也更缺少保护

唇部皮肤的外层很薄，几乎没有皮脂腺。它锁水能力不如周围皮肤，所以空气一干燥，最先反映在这里。

## 常见的加重因素

- 舔嘴唇：唾液蒸发后会更干
- 带香味或口味的润唇膏，以及薄荷醇、樟脑、桉叶等成分——皮肤科医生建议嘴唇干裂时避免
- 用嘴呼吸，以及过于干燥的房间

## 简单的睡前习惯

睡前涂一层温和无刺激的润唇膏或软膏，白天记得喝水。干燥季节可以用加湿器。我们的[夜间唇部护理](/shop/no-001)仍是开发中的概念，现在请选择你已经用得惯的简单产品。

白天嘴唇同样需要防晒：选择 SPF 30 或以上的润唇膏。

温和护理两到三周仍未好转，请就诊皮肤科。

## 参考来源

- ${lipSource}`,
  },
  ja: {
    title: "朝、唇が乾いている理由",
    excerpt: "唇は顔のほかの部分とはつくりが違います。小さな習慣で、夜はぐっとやさしくなります。",
    body: `## 薄くて、守りが少ない

唇の皮膚は外側の層がとても薄く、皮脂腺はほとんどありません。まわりの肌より水分を保ちにくいため、乾いた空気の影響が最初に現れます。

## 悪化しやすいこと

- 唇をなめる：唾液が蒸発して、さらに乾きます
- 香りや味のついたバーム、メントール・カンフル・ユーカリなどの成分。荒れているときは避けるよう皮膚科医がすすめています
- 口呼吸や、とても乾燥した部屋

## かんたんな夜の習慣

寝る前に刺激の少ないシンプルなバームや軟膏を塗り、日中は水分をとりましょう。乾燥する季節は加湿器も役立ちます。私たちの[オーバーナイトリップトリートメント](/shop/no-001)は開発中のコンセプトです。今は使い慣れたシンプルなものを選んでください。

日中は唇にも紫外線対策を。SPF30以上のリップバームがおすすめです。

2〜3週間やさしくケアしても改善しない場合は、皮膚科を受診してください。

## 出典

- ${lipSource}`,
  },
  fr: {
    title: "pourquoi les lèvres sont sèches au réveil",
    excerpt: "les lèvres ne sont pas faites comme le reste du visage. quelques habitudes discrètes leur rendent les nuits plus faciles.",
    body: `## plus fines et moins protégées

La peau des lèvres a une couche externe très mince et peu ou pas de glandes sébacées. Elle retient moins bien l’eau que la peau voisine : l’air sec s’y voit en premier.

## ce qui aggrave souvent les choses

- se lécher les lèvres : la salive s’évapore et les dessèche davantage
- les baumes parfumés ou aromatisés, et des ingrédients comme le menthol, le camphre ou l’eucalyptus, que les dermatologues conseillent d’éviter quand les lèvres sont gercées
- respirer par la bouche, et les pièces très sèches

## une habitude simple le soir

Appliquez avant de dormir un baume ou une pommade neutre, non irritante, et buvez de l’eau dans la journée. Un humidificateur peut aider pendant les mois secs. Notre [soin lèvres de nuit](/shop/no-001) est un concept en développement : pour l’instant, choisissez un produit simple que vous tolérez déjà.

Le jour, les lèvres ont aussi besoin de protection solaire : choisissez un baume SPF 30 ou plus.

Si elles ne s’améliorent pas après deux à trois semaines de soins doux, consultez un dermatologue.

## sources

- ${lipSource}`,
  },
  de: {
    title: "warum die lippen morgens trocken sind",
    excerpt: "lippen sind anders gebaut als der rest des gesichts. ein paar leise gewohnheiten machen ihnen die nacht leichter.",
    body: `## dünner und weniger geschützt

Die Lippenhaut hat eine sehr dünne äußere Schicht und kaum oder gar keine Talgdrüsen. Sie hält Wasser schlechter als die Haut ringsum, deshalb zeigt sich trockene Luft dort zuerst.

## was es oft schlimmer macht

- Lippenlecken: Der Speichel verdunstet und hinterlässt sie trockener
- aromatisierte oder parfümierte Balsame sowie Menthol, Kampfer oder Eukalyptus, die Dermatologen bei rissigen Lippen meiden würden
- Mundatmung und sehr trockene Räume

## eine einfache abendgewohnheit

Trage vor dem Schlafen einen milden, reizfreien Balsam oder eine Salbe auf und trinke tagsüber Wasser. In trockenen Monaten kann ein Luftbefeuchter helfen. Unsere [Lippenpflege für die Nacht](/shop/no-001) ist ein Konzept in Entwicklung; wähle vorerst ein schlichtes Produkt, das du gut verträgst.

Tagsüber brauchen Lippen auch Sonnenschutz: ein Balsam mit LSF 30 oder höher.

Bessert es sich nach zwei bis drei Wochen sanfter Pflege nicht, geh zur Hautärztin oder zum Hautarzt.

## quellen

- ${lipSource}`,
  },
  pt: {
    title: "por que os lábios amanhecem secos",
    excerpt: "os lábios são feitos de um jeito diferente do resto do rosto. alguns hábitos discretos deixam a noite mais fácil para eles.",
    body: `## mais finos e menos protegidos

A pele dos lábios tem uma camada externa muito fina e poucas glândulas sebáceas, ou nenhuma. Ela segura menos água que a pele ao redor, por isso o ar seco aparece ali primeiro.

## o que costuma piorar

- lamber os lábios: a saliva evapora e os deixa mais secos
- balms com sabor ou perfume, e ingredientes como mentol, cânfora ou eucalipto, que dermatologistas sugerem evitar quando os lábios estão rachados
- respirar pela boca e ambientes muito secos

## um hábito noturno simples

Antes de dormir, aplique um balm ou pomada neutra, que não irrite, e beba água durante o dia. Um umidificador pode ajudar nos meses secos. Nosso [tratamento labial noturno](/shop/no-001) é um conceito em desenvolvimento; por enquanto, escolha um produto simples que você já tolera.

De dia os lábios também precisam de proteção solar: procure um balm com FPS 30 ou mais.

Se não melhorarem após duas ou três semanas de cuidado gentil, procure um dermatologista.

## fontes

- ${lipSource}`,
  },
  vi: {
    title: "vì sao sáng dậy môi hay khô",
    excerpt: "môi có cấu tạo khác phần còn lại của gương mặt. vài thói quen nhỏ có thể giúp môi qua đêm dễ chịu hơn.",
    body: `## mỏng hơn và ít được bảo vệ hơn

Da môi có lớp ngoài rất mỏng và hầu như không có tuyến dầu. Môi giữ nước kém hơn vùng da xung quanh, nên không khí khô thể hiện ở đó trước tiên.

## những điều thường làm môi tệ hơn

- liếm môi: nước bọt bay hơi khiến môi khô hơn
- son dưỡng có mùi hoặc vị, và các thành phần như bạc hà (menthol), long não hay khuynh diệp, bác sĩ da liễu khuyên tránh khi môi đang nứt nẻ
- thở bằng miệng và phòng quá khô

## một thói quen đơn giản buổi tối

Thoa son dưỡng hoặc thuốc mỡ lành tính trước khi ngủ, và uống nước trong ngày. Máy tạo ẩm có thể giúp ích vào mùa khô. [Dưỡng môi qua đêm](/shop/no-001) của chúng tôi vẫn là ý tưởng đang phát triển, nên hiện tại hãy chọn sản phẩm đơn giản mà bạn đã dùng hợp.

Ban ngày môi cũng cần chống nắng: chọn son dưỡng SPF 30 trở lên.

Nếu môi không cải thiện sau hai đến ba tuần chăm sóc dịu nhẹ, hãy gặp bác sĩ da liễu.

## nguồn

- ${lipSource}`,
  },
};

const dark: Record<string, Text> = {
  en: {
    title: "darkness, sleep and the case for a mask",
    excerpt: "what a dark room does for sleep, what one study found about eye masks, and what a mask cannot promise.",
    body: `## light is a signal

Your body clock reads light to tell day from night. Bright light in the evening can delay the release of melatonin, the hormone that rises as bedtime approaches. That is why sleep guidance commonly suggests a bedroom that is quiet, cool and dark.

## what one study found

In a study of adults aged 18 to 35, sleeping with an eye mask was linked to better alertness and a better ability to learn new information the next day, compared with sleeping without one. Participants did not report sleeping longer or better. It is one study in young adults, so read it as encouraging, not as a guarantee.

## how to make the room darker

- dim overhead lights in the hour before bed
- put screens away, or turn their brightness down
- use curtains, or a comfortable [sleep mask](/shop/sleep-mask) that does not press on your eyes
- wash the mask regularly, following its care label

A mask is not a treatment for insomnia. If sleep is a lasting struggle, speak with a healthcare professional.

## sources

- ${maskSource}
- ${sleepSource}`,
  },
  es: {
    title: "oscuridad, sueño y el porqué de un antifaz",
    excerpt: "qué aporta una habitación oscura al sueño, qué observó un estudio sobre los antifaces y qué no puede prometer ninguno.",
    body: `## la luz es una señal

Tu reloj interno usa la luz para distinguir el día de la noche. La luz intensa por la noche puede retrasar la liberación de melatonina, la hormona que aumenta cuando se acerca la hora de dormir. Por eso las recomendaciones suelen pedir un dormitorio silencioso, fresco y oscuro.

## lo que encontró un estudio

En un estudio con adultos de 18 a 35 años, dormir con antifaz se asoció con más alerta y mejor capacidad para aprender información nueva al día siguiente, en comparación con dormir sin él. Los participantes no dijeron haber dormido más ni mejor. Es un solo estudio en adultos jóvenes: tómalo como alentador, no como garantía.

## cómo oscurecer la habitación

- atenúa las luces del techo una hora antes de dormir
- guarda las pantallas o baja su brillo
- usa cortinas o un [antifaz](/shop/sleep-mask) cómodo que no presione los ojos
- lava el antifaz con regularidad, según su etiqueta

Un antifaz no trata el insomnio. Si dormir es una dificultad persistente, habla con un profesional sanitario.

## fuentes

- ${maskSource}
- ${sleepSource}`,
  },
  ko: {
    title: "어둠과 잠, 그리고 안대를 쓰는 이유",
    excerpt: "어두운 방이 잠에 주는 것, 안대에 관한 한 연구의 결과, 그리고 안대가 약속할 수 없는 것.",
    body: `## 빛은 신호예요

우리 몸의 생체시계는 빛으로 낮과 밤을 구분합니다. 저녁의 밝은 빛은 잠들 시간이 다가올수록 늘어나는 호르몬인 멜라토닌의 분비를 늦출 수 있습니다. 그래서 수면 권고안은 대개 조용하고 서늘하고 어두운 침실을 권합니다.

## 한 연구의 결과

18~35세 성인을 대상으로 한 연구에서, 안대를 하고 잔 경우 하지 않았을 때보다 다음 날 각성도와 새로운 정보를 익히는 능력이 더 좋았습니다. 참가자들이 더 오래 또는 더 잘 잤다고 느끼지는 않았습니다. 젊은 성인을 대상으로 한 연구 하나이므로, 보장이 아니라 참고할 만한 결과로 보세요.

## 방을 더 어둡게 하는 법

- 잠들기 한 시간 전에는 천장 조명을 낮추기
- 화면은 치워 두거나 밝기 줄이기
- 커튼을 치거나, 눈을 누르지 않는 편안한 [수면 안대](/shop/sleep-mask) 쓰기
- 안대는 세탁 표시에 따라 자주 세탁하기

안대는 불면증 치료법이 아닙니다. 잠의 어려움이 계속되면 의료 전문가와 상담하세요.

## 출처

- ${maskSource}
- ${sleepSource}`,
  },
  zh: {
    title: "黑暗、睡眠，以及为什么戴眼罩",
    excerpt: "黑暗的房间对睡眠的意义、一项关于眼罩的研究发现，以及眼罩无法承诺的事。",
    body: `## 光是一种信号

身体的生物钟靠光线分辨昼夜。晚上的强光会推迟褪黑素的分泌，这种激素本应在临近就寝时升高。因此睡眠建议通常提倡安静、凉爽、黑暗的卧室。

## 一项研究的发现

一项针对 18 至 35 岁成年人的研究发现，与不戴眼罩相比，戴眼罩睡觉与第二天更清醒、学习新信息的能力更好相关。参与者并未表示睡得更久或更好。这只是一项针对年轻人的研究，可以作为鼓励性的参考，而非保证。

## 让房间更暗

- 睡前一小时调暗顶灯
- 收起屏幕，或调低亮度
- 使用窗帘，或一副不压迫眼睛的舒适[睡眠眼罩](/shop/sleep-mask)
- 按洗护标签定期清洗眼罩

眼罩不能治疗失眠。如果长期睡不好，请咨询医疗专业人员。

## 参考来源

- ${maskSource}
- ${sleepSource}`,
  },
  ja: {
    title: "暗さと眠り、アイマスクという選択",
    excerpt: "暗い部屋が眠りにもたらすもの、アイマスクに関するある研究、そしてマスクには約束できないこと。",
    body: `## 光は合図

体内時計は光で昼と夜を区別します。夜の強い光は、就寝時刻が近づくと増えるホルモン、メラトニンの分泌を遅らせることがあります。そのため睡眠の指針では、静かで涼しく暗い寝室がよくすすめられます。

## ある研究の結果

18〜35歳の成人を対象にした研究では、アイマスクをして眠ると、しない場合に比べて翌日の覚醒度と新しい情報を覚える力が高い傾向が見られました。参加者は、より長く、より良く眠れたとは答えていません。若い成人を対象とした一つの研究なので、保証ではなく参考としてご覧ください。

## 部屋を暗くするには

- 寝る1時間前は天井の照明を落とす
- 画面はしまうか、明るさを下げる
- カーテンや、目を圧迫しない心地よい[アイマスク](/shop/sleep-mask)を使う
- 洗濯表示に従って、こまめに洗う

アイマスクは不眠症の治療ではありません。眠りの悩みが続くときは、医療の専門家に相談してください。

## 出典

- ${maskSource}
- ${sleepSource}`,
  },
  fr: {
    title: "l’obscurité, le sommeil et le masque de nuit",
    excerpt: "ce qu’une chambre sombre apporte au sommeil, ce qu’une étude a observé sur les masques, et ce qu’aucun ne peut promettre.",
    body: `## la lumière est un signal

Votre horloge interne lit la lumière pour distinguer le jour de la nuit. Une lumière vive le soir peut retarder la sécrétion de mélatonine, l’hormone qui augmente à l’approche du coucher. C’est pourquoi on conseille généralement une chambre calme, fraîche et sombre.

## ce qu’une étude a observé

Chez des adultes de 18 à 35 ans, dormir avec un masque était associé à une meilleure vigilance et à une meilleure capacité d’apprentissage le lendemain, par rapport à dormir sans. Les participants n’ont pas déclaré avoir dormi plus longtemps ni mieux. Il s’agit d’une seule étude chez de jeunes adultes : un signe encourageant, pas une garantie.

## assombrir la chambre

- baisser les plafonniers une heure avant le coucher
- ranger les écrans ou réduire leur luminosité
- utiliser des rideaux, ou un [masque de nuit](/shop/sleep-mask) confortable qui n’appuie pas sur les yeux
- laver le masque régulièrement, selon son étiquette

Un masque ne traite pas l’insomnie. Si le sommeil reste difficile, parlez-en à un professionnel de santé.

## sources

- ${maskSource}
- ${sleepSource}`,
  },
  de: {
    title: "dunkelheit, schlaf und was für eine maske spricht",
    excerpt: "was ein dunkles zimmer für den schlaf tut, was eine studie zu schlafmasken fand und was keine maske versprechen kann.",
    body: `## licht ist ein signal

Die innere Uhr liest am Licht ab, ob Tag oder Nacht ist. Helles Licht am Abend kann die Ausschüttung von Melatonin verzögern, dem Hormon, das zur Schlafenszeit ansteigt. Deshalb wird meist ein ruhiges, kühles und dunkles Schlafzimmer empfohlen.

## was eine studie fand

In einer Studie mit Erwachsenen zwischen 18 und 35 Jahren hing das Schlafen mit Maske mit größerer Wachheit und besserem Lernen neuer Informationen am Folgetag zusammen, verglichen mit dem Schlafen ohne. Länger oder besser geschlafen zu haben, gaben die Teilnehmenden nicht an. Es ist eine Studie mit jungen Erwachsenen: ermutigend, aber keine Garantie.

## so wird das zimmer dunkler

- eine Stunde vor dem Schlafen Deckenlicht dimmen
- Bildschirme weglegen oder die Helligkeit senken
- Vorhänge nutzen oder eine bequeme [Schlafmaske](/shop/sleep-mask), die nicht auf die Augen drückt
- die Maske regelmäßig nach Pflegeetikett waschen

Eine Maske behandelt keine Schlafstörung. Wenn Schlaf dauerhaft schwerfällt, sprich mit medizinischem Fachpersonal.

## quellen

- ${maskSource}
- ${sleepSource}`,
  },
  pt: {
    title: "escuridão, sono e os motivos para usar máscara",
    excerpt: "o que um quarto escuro faz pelo sono, o que um estudo observou sobre máscaras e o que nenhuma pode prometer.",
    body: `## a luz é um sinal

O relógio biológico usa a luz para separar o dia da noite. Luz forte à noite pode atrasar a liberação de melatonina, o hormônio que sobe quando a hora de dormir se aproxima. Por isso as orientações costumam sugerir um quarto silencioso, fresco e escuro.

## o que um estudo encontrou

Em um estudo com adultos de 18 a 35 anos, dormir com máscara foi associado a mais alerta e melhor capacidade de aprender informações novas no dia seguinte, em comparação com dormir sem ela. Os participantes não relataram dormir mais ou melhor. É um único estudo com adultos jovens: encare como um bom sinal, não como garantia.

## como escurecer o quarto

- diminua as luzes do teto uma hora antes de dormir
- guarde as telas ou reduza o brilho
- use cortinas ou uma [máscara de dormir](/shop/sleep-mask) confortável, que não pressione os olhos
- lave a máscara com frequência, seguindo a etiqueta

Máscara não trata insônia. Se dormir for uma dificuldade persistente, fale com um profissional de saúde.

## fontes

- ${maskSource}
- ${sleepSource}`,
  },
  vi: {
    title: "bóng tối, giấc ngủ và lý do nên dùng bịt mắt",
    excerpt: "phòng tối giúp gì cho giấc ngủ, một nghiên cứu về bịt mắt đã thấy gì, và điều bịt mắt không thể hứa.",
    body: `## ánh sáng là một tín hiệu

Đồng hồ sinh học dựa vào ánh sáng để phân biệt ngày và đêm. Ánh sáng mạnh buổi tối có thể làm chậm việc tiết melatonin, loại hormone tăng lên khi gần đến giờ ngủ. Vì vậy các khuyến nghị về giấc ngủ thường đề xuất phòng ngủ yên tĩnh, mát và tối.

## một nghiên cứu đã thấy gì

Trong một nghiên cứu trên người từ 18 đến 35 tuổi, ngủ có bịt mắt liên quan đến sự tỉnh táo và khả năng học thông tin mới tốt hơn vào hôm sau, so với khi không dùng. Người tham gia không cho biết họ ngủ lâu hơn hay ngon hơn. Đây chỉ là một nghiên cứu ở người trẻ, hãy xem là tín hiệu đáng khích lệ chứ không phải bảo đảm.

## làm phòng tối hơn

- giảm đèn trần một giờ trước khi ngủ
- cất màn hình hoặc giảm độ sáng
- dùng rèm, hoặc một chiếc [bịt mắt ngủ](/shop/sleep-mask) thoải mái, không đè lên mắt
- giặt bịt mắt thường xuyên theo nhãn hướng dẫn

Bịt mắt không phải cách điều trị mất ngủ. Nếu khó ngủ kéo dài, hãy trao đổi với chuyên gia y tế.

## nguồn

- ${maskSource}
- ${sleepSource}`,
  },
};

const at = (day: string) => Date.parse(`${day}T16:00:00Z`);

const story = (
  slug: string,
  day: string,
  cover: string,
  coverAlt: string,
  productIds: string[],
  text: Record<string, Text>,
) => ({ slug, status: "published" as const, publishedAt: at(day), updatedAt: at(day), cover, coverAlt, productIds, text });

export const SEED_ARTICLES = [
  story("skin-barrier-overnight", "2026-12-12", "/products/moisturizer/ivory-scene.jpg", "overnight moisturizer", ["cleanser", "serum", "moisturizer"], barrier),
  story("dry-lips-by-morning", "2026-12-11", "/products/lip-treatment/burgundy-scene.jpg", "overnight lip treatment", ["no-001"], lips),
  story("darkness-and-sleep", "2026-12-10", "/products/sleep-mask/rose-scene.jpg", "signature silk sleep mask", ["sleep-mask", "eye-patches"], dark),
];
