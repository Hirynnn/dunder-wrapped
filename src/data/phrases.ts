import type { CharacterName } from '../types'

type CharacterDetails = {
  title: string
  accent: string
  portrait: string
  photoPage: string
  photoCredit: string
}

export const characterDetails: Record<CharacterName, CharacterDetails> = {
  'Michael Scott': {
    title: 'Regional Manager', accent: '#153d78',
    portrait: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8b/Steve_Carell_2%2C_2013.jpg/500px-Steve_Carell_2%2C_2013.jpg',
    photoPage: 'https://commons.wikimedia.org/wiki/File:Steve_Carell_2,_2013.jpg', photoCredit: 'Eva Rinaldi',
  },
  'Dwight Schrute': {
    title: 'Assistant to the Regional Music Manager', accent: '#b58a3a',
    portrait: 'https://upload.wikimedia.org/wikipedia/commons/b/b0/RainnWilson2020.png',
    photoPage: 'https://commons.wikimedia.org/wiki/File:RainnWilson2020.png', photoCredit: 'Sadhguru · CC BY 3.0',
  },
  'Jim Halpert': {
    title: 'Assistant Regional Music Manager', accent: '#4f718a',
    portrait: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/82/John_Krasinski.jpg/500px-John_Krasinski.jpg',
    photoPage: 'https://commons.wikimedia.org/wiki/File:John_Krasinski.jpg', photoCredit: 'Kristin Dos Santos',
  },
  'Pam Beesly': {
    title: 'Receptionist & Creative Director', accent: '#b87886',
    portrait: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/42/Brad%27s_Status_02_%2836379772254%29.jpg/500px-Brad%27s_Status_02_%2836379772254%29.jpg',
    photoPage: 'https://commons.wikimedia.org/wiki/File:Brad%27s_Status_02_(36379772254).jpg', photoCredit: 'GabboT',
  },
  'Angela Martin': {
    title: 'Head of Musical Accounting', accent: '#9e7777',
    portrait: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/59/Angela_Kinsey_%282009%29.jpg/500px-Angela_Kinsey_%282009%29.jpg',
    photoPage: 'https://commons.wikimedia.org/wiki/File:Angela_Kinsey_(2009).jpg', photoCredit: 'Kristin Dos Santos',
  },
  'Stanley Hudson': {
    title: 'Crossword & Pretzel Officer', accent: '#7d5b42',
    portrait: 'https://upload.wikimedia.org/wikipedia/commons/0/0c/LeslieBakerOct07-cropped.jpg',
    photoPage: 'https://commons.wikimedia.org/wiki/File:LeslieBakerOct07-cropped.jpg', photoCredit: 'StacyD / Alex Douglas',
  },
  'Kevin Malone': {
    title: 'Comfort Music Specialist', accent: '#6f7f54',
    portrait: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/96/Brian_Baumgartner_LF.JPG/500px-Brian_Baumgartner_LF.JPG',
    photoPage: 'https://commons.wikimedia.org/wiki/File:Brian_Baumgartner_LF.JPG', photoCredit: 'Luke Ford',
  },
  'Oscar Martinez': {
    title: 'Senior Musical Analyst', accent: '#60735d',
    portrait: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e5/Oscar_Nunez_%283818407986%29.jpg/500px-Oscar_Nunez_%283818407986%29.jpg',
    photoPage: 'https://commons.wikimedia.org/wiki/File:Oscar_Nunez_(3818407986).jpg', photoCredit: 'Kristin Dos Santos',
  },
  'Ryan Howard': {
    title: 'Temp of Trending Sounds', accent: '#6f6357',
    portrait: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/76/B.J._Novak%2C_Actor.jpg/500px-B.J._Novak%2C_Actor.jpg',
    photoPage: 'https://commons.wikimedia.org/wiki/File:B.J._Novak,_Actor.jpg', photoCredit: 'Jakub Mosur',
  },
  'Kelly Kapoor': {
    title: 'Customer Service Pop Correspondent', accent: '#be7897',
    portrait: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2d/MindyKaling08.jpg/500px-MindyKaling08.jpg',
    photoPage: 'https://commons.wikimedia.org/wiki/File:MindyKaling08.jpg', photoCredit: 'NoHoDamon',
  },
  'Andy Bernard': {
    title: 'A Cappella Representative', accent: '#5d7893',
    portrait: 'https://upload.wikimedia.org/wikipedia/commons/1/18/EdHelmsJune09.jpg',
    photoPage: 'https://commons.wikimedia.org/wiki/File:EdHelmsJune09.jpg', photoCredit: 'Shana Fagan',
  },
  'Creed Bratton': {
    title: 'Quality Assurance — Unclear Role', accent: '#786d46',
    portrait: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/ca/Creed_Bratton.jpg/500px-Creed_Bratton.jpg',
    photoPage: 'https://commons.wikimedia.org/wiki/File:Creed_Bratton.jpg', photoCredit: 'Kristin Dos Santos',
  },
}

export const characterIntros: Record<CharacterName, string[]> = {
  'Michael Scott': ['O RH concluiu uma análise dramática.', 'Michael pessoalmente exigiu a revisão deste relatório.'],
  'Dwight Schrute': ['Após uma investigação minuciosa, o resultado foi inevitável.', 'Dwight solicitou pessoalmente que verificássemos seus dados.'],
  'Jim Halpert': ['Sua avaliação passou pelos canais oficiais, quase sem querer.', 'O RH comparou o expediente inteiro e encontrou o resultado.'],
  'Pam Beesly': ['Sua avaliação chegou pela recepção em bom estado.', 'Pam organizou os dados com calma e um pincel de sensibilidade.'],
  'Angela Martin': ['A análise foi apresentada em triplicata e aprovada sem ressalvas.', 'O RH seguiu o protocolo exatamente como Angela mandou.'],
  'Stanley Hudson': ['Esta avaliação foi preparada para você terminar antes da hora do almoço.', 'O RH detectou um padrão que merece silêncio e conforto.'],
  'Kevin Malone': ['Kevin preparou esta avaliação com um biscoito por perto.', 'O relatório passou pela contabilidade mais ou menos direito.'],
  'Oscar Martinez': ['O RH aplicou uma análise cuidadosa e levemente desconfiada.', 'Oscar encontrou padrões onde todos esperavam apenas bom gosto.'],
  'Ryan Howard': ['A avaliação identifica um perfil claramente preocupado com o próximo lance.', 'O RH detectou ambição e uma playlist de startups.'],
  'Kelly Kapoor': ['Sua avaliação chegou com muita opinião e zero espera.', 'Kelly já abriu uma apresentação sobre sua trajetória musical.'],
  'Andy Bernard': ['A análise foi encerrada com uma canção imaginária.', 'Andy encontrou uma harmonia entre seus artistas favoritos.'],
  'Creed Bratton': ['O RH recebeu esta análise de forma misteriosa.', 'Ninguém sabe como os dados chegaram, mas o resultado parece correto.'],
}

export const conclusions: Record<CharacterName, string[]> = {
  'Michael Scott': ['Funcionário aprovado. Aplaudos e abraços opcionalmente obrigatórios.', 'Recomenda-se uma reunião às 17h sobre como todos se sentem.'],
  'Dwight Schrute': ['Promovido a Assistant to the Regional Music Manager.', 'Funcionário aprovado. Não questionar suas escolhas musicais.'],
  'Jim Halpert': ['Aprovado com permisssão para testar novas músicas durante o expediente.', 'Recomenda-se manter a variedade, mas evitar pranchas de café.'],
  'Pam Beesly': ['Aprovada com uma exposição lateral opcional.', 'RH recomenda preservar o jeito sensível e a primeira impressão.'],
  'Angela Martin': ['Escolhas musicais aprovadas dentro dos limites estabelecidos.', 'Nenhuma alteração permitida sem relatório formal.'],
  'Stanley Hudson': ['Avaliação concluída. O restante pode esperar até depois do almoço.', 'O funcionário demonstra satisfação adequada e baixa tolerância a reuniões.'],
  'Kevin Malone': ['Aprovado, desde que o volume esteja confortável.', 'O RH aceitará novas músicas enquanto houver uma explicação simples.'],
  'Oscar Martinez': ['Relatório aprovado por maioria, sem economia de detalhes.', 'A precisão musical é considerada uma vantagem competitiva.'],
  'Ryan Howard': ['Perfil aprovado para avaliação de tendências na próxima temporada.', 'Recomenda-se se reinventar antes da próxima reunião.'],
  'Kelly Kapoor': ['Aprovado com comentários, emojis e uma sequência urgente.', 'O RH sugere manter o volume da opinião alto.'],
  'Andy Bernard': ['Aprovado com uma reprise da canção de encerramento.', 'Recomenda-se o uso de uma harmonia menos competitiva.'],
  'Creed Bratton': ['Avaliação aceita. O RH prefere não fazer outras perguntas.', 'Resultado arquivado em uma pasta sem identificação.'],
}
