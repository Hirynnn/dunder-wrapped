import type { CharacterName, Evaluation, MusicProfile } from '../types'
import { characterIntros, conclusions } from './phrases'

export type SupportedLanguage = 'pt-BR' | 'en' | 'es' | 'fr' | 'de' | 'ja'

type LocalizedCopy = {
  intros: Record<CharacterName, string[]>
  conclusions: Record<CharacterName, string[]>
  fallbackTopArtist: string
  fallbackTopTrack: string
  justificationHigh: (diversity: number) => string
  justificationLow: (concentration: number) => string
  dataComment: (topArtist: string, topTrack: string) => string
  humorHigh: string
  humorLow: string
}

const evaluationCopy: Record<SupportedLanguage, LocalizedCopy> = {
  'pt-BR': {
    intros: characterIntros,
    conclusions,
    fallbackTopArtist: 'artistas variados',
    fallbackTopTrack: 'uma canção misteriosa',
    justificationHigh: diversity =>
      `Sua diversidade musical chegou a ${diversity}%, um sinal saudável de curiosidade e poucas investigações internas.`,
    justificationLow: concentration =>
      `Sua preferência concentrada chegou a ${concentration}%, sugerindo fidelidade a poucas escolhas e um gosto bem definido.`,
    dataComment: (topArtist, topTrack) =>
      `Seu artista mais ouvido foi ${topArtist} e a música em evidência foi "${topTrack}".`,
    humorHigh: 'A repetição indica comprometimento — ou que o botão de próxima ficou sem manutenção.',
    humorLow: 'A variedade identificada deixou o setor de compras sem explicações para o orçamento musical.',
  },
  en: {
    intros: {
      'Michael Scott': [
        'HR has concluded a dramatic analysis.',
        'Michael personally demanded a review of this report.',
      ],
      'Dwight Schrute': [
        'After a thorough investigation, the outcome was inevitable.',
        'Dwight personally requested that we verify your data.',
      ],
      'Jim Halpert': [
        'Your evaluation went through official channels, almost by accident.',
        'HR compared the entire workday and found this result.',
      ],
      'Pam Beesly': [
        'Your evaluation arrived at reception in good condition.',
        'Pam organized the data calmly with a touch of sensitivity.',
      ],
      'Angela Martin': [
        'The analysis was submitted in triplicate and approved without objection.',
        'HR followed protocol exactly as Angela ordered.',
      ],
      'Stanley Hudson': [
        'This evaluation was prepared so you could finish before lunch.',
        'HR detected a pattern that deserves silence and comfort.',
      ],
      'Kevin Malone': [
        'Kevin prepared this evaluation with a cookie nearby.',
        'The report made it through accounting more or less intact.',
      ],
      'Oscar Martinez': [
        'HR applied a careful and slightly skeptical analysis.',
        'Oscar found patterns where everyone else only expected good taste.',
      ],
      'Ryan Howard': [
        'The evaluation identifies a profile clearly focused on the next big thing.',
        'HR detected ambition and a startup playlist.',
      ],
      'Kelly Kapoor': [
        'Your evaluation arrived with plenty of opinions and zero waiting.',
        'Kelly has already opened a slideshow about your musical journey.',
      ],
      'Andy Bernard': [
        'The analysis closed with an imaginary song.',
        'Andy found harmony among your favorite artists.',
      ],
      'Creed Bratton': [
        'HR received this analysis under mysterious circumstances.',
        'Nobody knows how the data arrived, yet the result seems accurate.',
      ],
    },
    conclusions: {
      'Michael Scott': [
        'Employee approved. Applause and hugs are optionally mandatory.',
        'A 5 PM meeting is recommended to discuss how everyone feels.',
      ],
      'Dwight Schrute': [
        'Promoted to Assistant to the Regional Music Manager.',
        'Employee approved. Do not question their musical choices.',
      ],
      'Jim Halpert': [
        'Approved with permission to test new songs during work hours.',
        'Recommended to keep the variety, but avoid coffee-break pranks.',
      ],
      'Pam Beesly': [
        'Approved with an optional side art exhibition.',
        'HR recommends preserving your sensitive style and first impression.',
      ],
      'Angela Martin': [
        'Musical choices approved within established limits.',
        'No changes permitted without a formal report.',
      ],
      'Stanley Hudson': [
        'Evaluation complete. The rest can wait until after lunch.',
        'Employee shows adequate satisfaction and low tolerance for meetings.',
      ],
      'Kevin Malone': [
        'Approved, as long as the volume stays comfortable.',
        'HR will accept new songs as long as there is a simple explanation.',
      ],
      'Oscar Martinez': [
        'Report approved by majority vote, sparing no detail.',
        'Musical precision is considered a competitive advantage.',
      ],
      'Ryan Howard': [
        'Profile approved for trend evaluation next quarter.',
        'Recommended to reinvent yourself before the next meeting.',
      ],
      'Kelly Kapoor': [
        'Approved with comments, emojis, and an urgent follow-up.',
        'HR suggests keeping the volume of your opinions turned up.',
      ],
      'Andy Bernard': [
        'Approved with an encore of the closing song.',
        'Recommended to use a less competitive harmony.',
      ],
      'Creed Bratton': [
        'Evaluation accepted. HR prefers not to ask any further questions.',
        'Result filed in an unlabeled folder.',
      ],
    },
    fallbackTopArtist: 'various artists',
    fallbackTopTrack: 'a mysterious track',
    justificationHigh: diversity =>
      `Your musical diversity reached ${diversity}%, a healthy sign of curiosity and very few internal investigations.`,
    justificationLow: concentration =>
      `Your concentrated preference reached ${concentration}%, suggesting loyalty to a select few choices and well-defined taste.`,
    dataComment: (topArtist, topTrack) =>
      `Your top artist was ${topArtist} and your standout track was "${topTrack}".`,
    humorHigh: 'The repetition shows commitment — or that the skip button is out of order.',
    humorLow: 'The detected variety left the purchasing department unable to explain the music budget.',
  },
  es: {
    intros: {
      'Michael Scott': [
        'RR. HH. concluyó un análisis dramático.',
        'Michael exigió personalmente revisar este informe.',
      ],
      'Dwight Schrute': [
        'Tras una investigación minuciosa, el resultado fue inevitable.',
        'Dwight pidió personalmente que verificáramos tus datos.',
      ],
      'Jim Halpert': [
        'Tu evaluación pasó por los canales oficiales, casi sin querer.',
        'RR. HH. comparó toda la jornada laboral y encontró el resultado.',
      ],
      'Pam Beesly': [
        'Tu evaluación llegó a recepción en buen estado.',
        'Pam organizó los datos con calma y un toque de sensibilidad.',
      ],
      'Angela Martin': [
        'El análisis fue presentado por triplicado y aprobado sin reservas.',
        'RR. HH. siguió el protocolo exactamente como Angela ordenó.',
      ],
      'Stanley Hudson': [
        'Esta evaluación se preparó para que termines antes del almuerzo.',
        'RR. HH. detectó un patrón que merece silencio y comodidad.',
      ],
      'Kevin Malone': [
        'Kevin preparó esta evaluación con una galleta cerca.',
        'El informe pasó por contabilidad más o menos bien.',
      ],
      'Oscar Martinez': [
        'RR. HH. aplicó un análisis cuidadoso y ligeramente desconfiado.',
        'Oscar encontró patrones donde todos esperaban solo buen gusto.',
      ],
      'Ryan Howard': [
        'La evaluación identifica un perfil claramente enfocado en la próxima tendencia.',
        'RR. HH. detectó ambición y una playlist de startups.',
      ],
      'Kelly Kapoor': [
        'Tu evaluación llegó con mucha opinión y cero espera.',
        'Kelly ya abrió una presentación sobre tu trayectoria musical.',
      ],
      'Andy Bernard': [
        'El análisis cerró con una canción imaginaria.',
        'Andy encontró armonía entre tus artistas favoritos.',
      ],
      'Creed Bratton': [
        'RR. HH. recibió este análisis de forma misteriosa.',
        'Nadie sabe cómo llegaron los datos, pero el resultado parece correcto.',
      ],
    },
    conclusions: {
      'Michael Scott': [
        'Empleado aprobado. Aplausos y abrazos opcionalmente obligatorios.',
        'Se recomienda una reunión a las 17:00 sobre cómo se sienten todos.',
      ],
      'Dwight Schrute': [
        'Ascendido a Assistant to the Regional Music Manager.',
        'Empleado aprobado. No cuestionar sus elecciones musicales.',
      ],
      'Jim Halpert': [
        'Aprobado con permiso para probar canciones nuevas durante la jornada.',
        'Se recomienda mantener la variedad, pero evitar bromas en la pausa del café.',
      ],
      'Pam Beesly': [
        'Aprobada con una exposición lateral opcional.',
        'RR. HH. recomienda conservar el estilo sensible y la primera impresión.',
      ],
      'Angela Martin': [
        'Elecciones musicales aprobadas dentro de los límites establecidos.',
        'No se permiten cambios sin un informe formal.',
      ],
      'Stanley Hudson': [
        'Evaluación concluida. El resto puede esperar hasta después del almuerzo.',
        'El empleado muestra satisfacción adecuada y poca tolerancia a las reuniones.',
      ],
      'Kevin Malone': [
        'Aprobado, siempre que el volumen esté cómodo.',
        'RR. HH. aceptará canciones nuevas mientras haya una explicación sencilla.',
      ],
      'Oscar Martinez': [
        'Informe aprobado por mayoría, sin ahorrar detalles.',
        'La precisión musical se considera una ventaja competitiva.',
      ],
      'Ryan Howard': [
        'Perfil aprobado para evaluación de tendencias la próxima temporada.',
        'Se recomienda reinventarse antes de la próxima reunión.',
      ],
      'Kelly Kapoor': [
        'Aprobado con comentarios, emojis y un seguimiento urgente.',
        'RR. HH. sugiere mantener alto el volumen de tu opinión.',
      ],
      'Andy Bernard': [
        'Aprobado con un bis de la canción de cierre.',
        'Se recomienda usar una armonía menos competitiva.',
      ],
      'Creed Bratton': [
        'Evaluación aceptada. RR. HH. prefiere no hacer más preguntas.',
        'Resultado archivado en una carpeta sin identificación.',
      ],
    },
    fallbackTopArtist: 'artistas variados',
    fallbackTopTrack: 'una canción misteriosa',
    justificationHigh: diversity =>
      `Tu diversidad musical alcanzó el ${diversity}%, una señal saludable de curiosidad y pocas investigaciones internas.`,
    justificationLow: concentration =>
      `Tu preferencia concentrada alcanzó el ${concentration}%, lo que sugiere fidelidad a pocas elecciones y un gusto bien definido.`,
    dataComment: (topArtist, topTrack) =>
      `Tu artista más escuchado fue ${topArtist} y la canción destacada fue "${topTrack}".`,
    humorHigh: 'La repetición indica compromiso — o que el botón de siguiente necesita mantenimiento.',
    humorLow: 'La variedad detectada dejó al departamento de compras sin explicaciones para el presupuesto musical.',
  },
  fr: {
    intros: {
      'Michael Scott': [
        'Les RH ont conclu une analyse dramatique.',
        'Michael a personnellement exigé une révision de ce rapport.',
      ],
      'Dwight Schrute': [
        'Après une enquête minutieuse, le résultat était inévitable.',
        'Dwight a personnellement demandé que nous vérifiions vos données.',
      ],
      'Jim Halpert': [
        'Votre évaluation est passée par les voies officielles, presque par hasard.',
        'Les RH ont comparé toute la journée de travail et trouvé le résultat.',
      ],
      'Pam Beesly': [
        'Votre évaluation est arrivée à la réception en bon état.',
        'Pam a organisé les données avec calme et une touche de sensibilité.',
      ],
      'Angela Martin': [
        'L’analyse a été soumise en trois exemplaires et approuvée sans réserve.',
        'Les RH ont suivi le protocole exactement comme Angela l’a ordonné.',
      ],
      'Stanley Hudson': [
        'Cette évaluation a été préparée pour que vous finissiez avant le déjeuner.',
        'Les RH ont détecté un schéma qui mérite silence et confort.',
      ],
      'Kevin Malone': [
        'Kevin a préparé cette évaluation avec un biscuit à portée de main.',
        'Le rapport a traversé la comptabilité à peu près intact.',
      ],
      'Oscar Martinez': [
        'Les RH ont mené une analyse minutieuse et légèrement méfiante.',
        'Oscar a trouvé des schémas là où tout le monde n’attendait que du bon goût.',
      ],
      'Ryan Howard': [
        'L’évaluation identifie un profil clairement tourné vers la prochaine tendance.',
        'Les RH ont détecté de l’ambition et une playlist de startup.',
      ],
      'Kelly Kapoor': [
        'Votre évaluation est arrivée avec beaucoup d’avis et zéro attente.',
        'Kelly a déjà ouvert une présentation sur votre parcours musical.',
      ],
      'Andy Bernard': [
        'L’analyse s’est terminée par une chanson imaginaire.',
        'Andy a trouvé une harmonie entre vos artistes préférés.',
      ],
      'Creed Bratton': [
        'Les RH ont reçu cette analyse dans des circonstances mystérieuses.',
        'Personne ne sait comment les données sont arrivées, mais le résultat semble juste.',
      ],
    },
    conclusions: {
      'Michael Scott': [
        'Employé approuvé. Applaudissements et câlins facultativement obligatoires.',
        'Une réunion à 17 h est recommandée pour parler de ce que chacun ressent.',
      ],
      'Dwight Schrute': [
        'Promu Assistant to the Regional Music Manager.',
        'Employé approuvé. Ne remettez pas en question ses choix musicaux.',
      ],
      'Jim Halpert': [
        'Approuvé avec l’autorisation de tester de nouveaux morceaux pendant les heures de bureau.',
        'Il est recommandé de garder cette variété, mais d’éviter les farces à la pause café.',
      ],
      'Pam Beesly': [
        'Approuvée avec une exposition artistique secondaire facultative.',
        'Les RH recommandent de préserver votre style sensible et la première impression.',
      ],
      'Angela Martin': [
        'Choix musicaux approuvés dans les limites établies.',
        'Aucun changement autorisé sans rapport officiel.',
      ],
      'Stanley Hudson': [
        'Évaluation terminée. Le reste peut attendre après le déjeuner.',
        'L’employé montre une satisfaction adéquate et une faible tolérance aux réunions.',
      ],
      'Kevin Malone': [
        'Approuvé, tant que le volume reste confortable.',
        'Les RH accepteront de nouveaux morceaux tant qu’il y aura une explication simple.',
      ],
      'Oscar Martinez': [
        'Rapport approuvé à la majorité, sans économiser les détails.',
        'La précision musicale est considérée comme un avantage concurrentiel.',
      ],
      'Ryan Howard': [
        'Profil approuvé pour l’évaluation des tendances au prochain trimestre.',
        'Il est recommandé de vous réinventer avant la prochaine réunion.',
      ],
      'Kelly Kapoor': [
        'Approuvé avec des commentaires, des émojis et un suivi urgent.',
        'Les RH suggèrent de garder le volume de vos opinions bien élevé.',
      ],
      'Andy Bernard': [
        'Approuvé avec un rappel de la chanson de clôture.',
        'Il est recommandé d’utiliser une harmonie moins compétitive.',
      ],
      'Creed Bratton': [
        'Évaluation acceptée. Les RH préfèrent ne poser aucune autre question.',
        'Résultat classé dans un dossier sans étiquette.',
      ],
    },
    fallbackTopArtist: 'divers artistes',
    fallbackTopTrack: 'un morceau mystérieux',
    justificationHigh: diversity =>
      `Votre diversité musicale a atteint ${diversity}%, un signe sain de curiosité et de rares enquêtes internes.`,
    justificationLow: concentration =>
      `Votre préférence concentrée a atteint ${concentration}%, suggérant une fidélité à quelques choix et un goût bien défini.`,
    dataComment: (topArtist, topTrack) =>
      `Votre artiste le plus écouté était ${topArtist} et le titre phare était "${topTrack}".`,
    humorHigh: 'La répétition montre de l’engagement — ou que le bouton suivant attend une réparation.',
    humorLow: 'La variété détectée a laissé le service des achats sans explication pour le budget musical.',
  },
  de: {
    intros: {
      'Michael Scott': [
        'Die Personalabteilung hat eine dramatische Analyse abgeschlossen.',
        'Michael hat persönlich eine Überprüfung dieses Berichts verlangt.',
      ],
      'Dwight Schrute': [
        'Nach einer gründlichen Untersuchung war das Ergebnis unvermeidlich.',
        'Dwight hat persönlich darum gebeten, Ihre Daten zu prüfen.',
      ],
      'Jim Halpert': [
        'Ihre Bewertung lief fast zufällig über die offiziellen Kanäle.',
        'Die Personalabteilung hat den gesamten Arbeitstag verglichen und dieses Ergebnis gefunden.',
      ],
      'Pam Beesly': [
        'Ihre Bewertung ist in gutem Zustand am Empfang eingetroffen.',
        'Pam hat die Daten ruhig und mit einem Hauch von Feingefühl geordnet.',
      ],
      'Angela Martin': [
        'Die Analyse wurde in dreifacher Ausfertigung eingereicht und ohne Einwände genehmigt.',
        'Die Personalabteilung folgte dem Protokoll genau nach Angelas Anweisung.',
      ],
      'Stanley Hudson': [
        'Diese Bewertung wurde vorbereitet, damit Sie vor der Mittagspause fertig sind.',
        'Die Personalabteilung hat ein Muster erkannt, das Ruhe und Komfort verdient.',
      ],
      'Kevin Malone': [
        'Kevin hat diese Bewertung mit einem Keks in Reichweite vorbereitet.',
        'Der Bericht hat die Buchhaltung mehr oder weniger heil überstanden.',
      ],
      'Oscar Martinez': [
        'Die Personalabteilung hat eine sorgfältige und leicht skeptische Analyse durchgeführt.',
        'Oscar fand Muster, wo alle anderen nur guten Geschmack erwarteten.',
      ],
      'Ryan Howard': [
        'Die Bewertung zeigt ein Profil, das klar auf den nächsten Trend ausgerichtet ist.',
        'Die Personalabteilung erkannte Ehrgeiz und eine Startup-Playlist.',
      ],
      'Kelly Kapoor': [
        'Ihre Bewertung kam mit viel Meinung und null Wartezeit an.',
        'Kelly hat bereits eine Präsentation über Ihre musikalische Entwicklung geöffnet.',
      ],
      'Andy Bernard': [
        'Die Analyse endete mit einem imaginären Lied.',
        'Andy hat eine Harmonie zwischen Ihren Lieblingskünstlern gefunden.',
      ],
      'Creed Bratton': [
        'Die Personalabteilung erhielt diese Analyse unter mysteriösen Umständen.',
        'Niemand weiß, wie die Daten ankamen, aber das Ergebnis wirkt richtig.',
      ],
    },
    conclusions: {
      'Michael Scott': [
        'Mitarbeiter genehmigt. Applaus und Umarmungen sind optional verpflichtend.',
        'Ein Meeting um 17 Uhr wird empfohlen, um über alle Gefühle zu sprechen.',
      ],
      'Dwight Schrute': [
        'Befördert zum Assistant to the Regional Music Manager.',
        'Mitarbeiter genehmigt. Stellen Sie seine Musikwahl nicht infrage.',
      ],
      'Jim Halpert': [
        'Genehmigt mit der Erlaubnis, während der Arbeitszeit neue Songs zu testen.',
        'Empfohlen, die Vielfalt beizubehalten, aber Kaffeepausen-Streiche zu vermeiden.',
      ],
      'Pam Beesly': [
        'Genehmigt mit einer optionalen kleinen Kunstausstellung.',
        'Die Personalabteilung empfiehlt, den feinfühligen Stil und ersten Eindruck zu bewahren.',
      ],
      'Angela Martin': [
        'Musikwahl innerhalb der festgelegten Grenzen genehmigt.',
        'Keine Änderungen ohne formellen Bericht zulässig.',
      ],
      'Stanley Hudson': [
        'Bewertung abgeschlossen. Der Rest kann bis nach dem Mittagessen warten.',
        'Der Mitarbeiter zeigt angemessene Zufriedenheit und geringe Toleranz für Meetings.',
      ],
      'Kevin Malone': [
        'Genehmigt, solange die Lautstärke angenehm bleibt.',
        'Die Personalabteilung akzeptiert neue Songs, solange es eine einfache Erklärung gibt.',
      ],
      'Oscar Martinez': [
        'Bericht mit Mehrheit genehmigt, ohne an Details zu sparen.',
        'Musikalische Präzision gilt als Wettbewerbsvorteil.',
      ],
      'Ryan Howard': [
        'Profil für die Trendbewertung im nächsten Quartal freigegeben.',
        'Empfohlen, sich vor dem nächsten Meeting neu zu erfinden.',
      ],
      'Kelly Kapoor': [
        'Genehmigt mit Kommentaren, Emojis und dringendem Folgegespräch.',
        'Die Personalabteilung empfiehlt, die Lautstärke Ihrer Meinungen hochzuhalten.',
      ],
      'Andy Bernard': [
        'Genehmigt mit einer Zugabe des Abschlussliedes.',
        'Empfohlen wird eine weniger kompetitive Harmonie.',
      ],
      'Creed Bratton': [
        'Bewertung akzeptiert. Die Personalabteilung stellt lieber keine weiteren Fragen.',
        'Ergebnis in einem unbeschrifteten Ordner abgelegt.',
      ],
    },
    fallbackTopArtist: 'verschiedene Künstler',
    fallbackTopTrack: 'ein geheimnisvoller Titel',
    justificationHigh: diversity =>
      `Ihre musikalische Vielfalt erreichte ${diversity}%, ein gesundes Zeichen von Neugier und wenigen internen Ermittlungen.`,
    justificationLow: concentration =>
      `Ihre konzentrierte Vorliebe erreichte ${concentration}%, was auf Treue zu wenigen Favoriten und einen klaren Geschmack hindeutet.`,
    dataComment: (topArtist, topTrack) =>
      `Ihr meistgehörter Künstler war ${topArtist} und der hervorgehobene Titel war "${topTrack}".`,
    humorHigh: 'Die Wiederholung zeigt Hingabe — oder dass die Weiter-Taste gewartet werden muss.',
    humorLow: 'Die festgestellte Vielfalt ließ die Einkaufsabteilung ratlos über das Musikbudget zurück.',
  },
  ja: {
    intros: {
      'Michael Scott': [
        '人事部がドラマチックな分析を完了しました。',
        'マイケルが自らこのレポートの再確認を要求しました。',
      ],
      'Dwight Schrute': [
        '徹底的な調査の結果、この結論は避けられないものでした。',
        'ドワイトが自らあなたのデータを確認するよう要請しました。',
      ],
      'Jim Halpert': [
        'あなたの評価は、ほとんど偶然に公式ルートを通過しました。',
        '人事部が勤務時間全体を比較し、この結果にたどり着きました。',
      ],
      'Pam Beesly': [
        'あなたの評価は良好な状態で受付に届きました。',
        'パムが落ち着いて、繊細な感性でデータを整理しました。',
      ],
      'Angela Martin': [
        '分析は3部構成で提出され、異議なしで承認されました。',
        '人事部はアンジェラの指示どおりに手順を厳守しました。',
      ],
      'Stanley Hudson': [
        'この評価は昼休み前に終わるように作成されました。',
        '人事部は静けさと快適さにふさわしい傾向を検出しました。',
      ],
      'Kevin Malone': [
        'ケビンはクッキーをそばに置いてこの評価を作成しました。',
        'レポートは経理部をだいたい無傷で通過しました。',
      ],
      'Oscar Martinez': [
        '人事部は慎重で少し懐疑的な分析を行いました。',
        'オスカーは誰もが単なる好みを期待していた場所にパターンを見つけました。',
      ],
      'Ryan Howard': [
        'この評価は、次のトレンドを強く意識したプロフィールを示しています。',
        '人事部は野心とスタートアップ風のプレイリストを検出しました。',
      ],
      'Kelly Kapoor': [
        'あなたの評価はたっぷりの意見と待ち時間ゼロで届きました。',
        'ケリーはすでにあなたの音楽遍歴に関するスライドを開いています。',
      ],
      'Andy Bernard': [
        '分析は架空の歌で締めくくられました。',
        'アンディはお気に入りのアーティストたちの間にハーモニーを見つけました。',
      ],
      'Creed Bratton': [
        '人事部は謎めいた経緯でこの分析を受け取りました。',
        'データがどう届いたかは誰も知りませんが、結果は正確そうです。',
      ],
    },
    conclusions: {
      'Michael Scott': [
        '社員承認。拍手とハグは任意で必須です。',
        'みんなの気持ちを話し合うため、17時の会議が推奨されます。',
      ],
      'Dwight Schrute': [
        '地域音楽マネージャー補佐に昇進しました。',
        '社員承認。音楽の選択に疑問を持たないこと。',
      ],
      'Jim Halpert': [
        '勤務時間中に新しい曲を試す許可付きで承認。',
        '多様性を保ちつつ、コーヒーブレイクのいたずらは避けることを推奨します。',
      ],
      'Pam Beesly': [
        '任意の小さな展示会付きで承認。',
        '人事部は繊細な感性と第一印象を保つことを推奨します。',
      ],
      'Angela Martin': [
        '規定の範囲内で音楽の選択が承認されました。',
        '正式な報告書なしでの変更は認められません。',
      ],
      'Stanley Hudson': [
        '評価完了。残りは昼食後まで待てます。',
        '適切な満足度と会議への低い耐性を示しています。',
      ],
      'Kevin Malone': [
        '音量が快適である限り承認。',
        'シンプルな説明がある限り、人事部は新しい曲を受け入れます。',
      ],
      'Oscar Martinez': [
        '細部を惜しまず、過半数でレポートが承認されました。',
        '音楽的な正確さは競争上の優位性とみなされます。',
      ],
      'Ryan Howard': [
        '来季のトレンド評価対象としてプロフィールが承認されました。',
        '次の会議までに自分を再発明することが推奨されます。',
      ],
      'Kelly Kapoor': [
        'コメント、絵文字、緊急のフォローアップ付きで承認。',
        '人事部はあなたの意見の音量を高く保つことを提案します。',
      ],
      'Andy Bernard': [
        'エンディング曲のアンコール付きで承認。',
        '競争心の少ないハーモニーを使うことを推奨します。',
      ],
      'Creed Bratton': [
        '評価受理。人事部はそれ以上質問しないことを選びました。',
        '結果はラベルのないフォルダーに保管されました。',
      ],
    },
    fallbackTopArtist: 'さまざまなアーティスト',
    fallbackTopTrack: '謎のトラック',
    justificationHigh: diversity =>
      `音楽の多様性は ${diversity}% に達し、好奇心旺盛で社内調査も少ない健全なサインです。`,
    justificationLow: concentration =>
      `集中度は ${concentration}% に達し、厳選されたお気に入りへの忠誠心と明確な好みを示しています。`,
    dataComment: (topArtist, topTrack) =>
      `最も聴かれたアーティストは ${topArtist}、注目曲は「${topTrack}」でした。`,
    humorHigh: 'このリピート率は強いこだわり、あるいはスキップボタンの故障を示しています。',
    humorLow: '検出された多様性の高さに、購買部は音楽予算の説明がつかなくなりました。',
  },
}

export function resolveSupportedLanguage(language: string): SupportedLanguage {
  if (language in evaluationCopy) return language as SupportedLanguage
  const prefix = language.split('-')[0]
  if (prefix === 'pt') return 'pt-BR'
  if (prefix in evaluationCopy) return prefix as SupportedLanguage
  return 'pt-BR'
}

export function getProfileSeed(profile: MusicProfile, fallbackArtist = 'artistas variados'): number {
  const topArtist = profile.topArtists[0]?.name || fallbackArtist
  return topArtist.split('').reduce((sum, char) => sum + char.charCodeAt(0), 0)
}

function pick(items: string[], seed: number): string {
  return items[(seed + items.length) % items.length]
}

export function getLocalizedEvaluationCopy(
  evaluation: Pick<Evaluation, 'character' | 'profile'>,
  language: string,
) {
  const lang = resolveSupportedLanguage(language)
  const copy = evaluationCopy[lang]
  const seed = getProfileSeed(evaluation.profile)
  const topArtist = evaluation.profile.topArtists[0]?.name || copy.fallbackTopArtist
  const topTrack = evaluation.profile.topTracks[0]?.name || copy.fallbackTopTrack

  return {
    intro: pick(copy.intros[evaluation.character], seed),
    justification: evaluation.profile.diversity >= 65
      ? copy.justificationHigh(evaluation.profile.diversity)
      : copy.justificationLow(100 - evaluation.profile.diversity),
    dataComment: copy.dataComment(topArtist, topTrack),
    humor: evaluation.profile.repetition >= 60 ? copy.humorHigh : copy.humorLow,
    conclusion: pick(copy.conclusions[evaluation.character], seed + 1),
  }
}
