// What did they ask Kernel? Turns a sentence into one of the things Kernel can do. There is no network here, so it can be tested alone.
(g=>{
const NOW=new Date().getFullYear();
// name, words people use, Wikipedia category kinds ("American … films"), TVMaze genres
const GENRE=[
 ['romantic comedy',/\brom[- ]?coms?\b|\bromantic[- ]comed(?:y|ies)\b/,'romantic comedy|romantic comedy-drama|teen romance|sex comedy',['Romance']],
 ['dark comedy',/\b(?:dark|black)[- ](?:comed(?:y|ies)|humou?r)\b|\bsatir(?:e|es|ical)\b/,'black comedy|satirical|satire|political satire|comedy horror|crime comedy',['Comedy']],
 ['noir',/\b(?:neo[- ]?)?(?:film )?noirs?\b/,'neo-noir|film noir|crime thriller|detective',['Crime']],
 ['political',/\bpolitic(?:al|s)\b/,'political thriller|political drama|political satire|political|political comedy',['Drama']],
 ['courtroom',/\bcourt ?rooms?\b|\blegal\b|\blawyers?\b/,'legal drama|courtroom|legal thriller|legal|courtroom drama',['Legal']],
 ['police',/\bcops?\b|\bpolice\b/,'police|buddy cop|police detective|police procedural|police drama',['Crime']],
 ['survival',/\bsurvival\b/,'survival|survival thriller|survival drama|disaster',['Adventure']],
 ['disaster',/\bdisasters?\b/,'disaster|apocalyptic|post-apocalyptic',['Adventure']],
 ['supernatural',/\bsupernatural\b|\bparanormal\b/,'supernatural horror|supernatural thriller|supernatural drama|supernatural|ghost|supernatural fantasy|supernatural comedy',['Supernatural']],
 ['indie',/\bind(?:ie|y|ies|ependent)\b/,'independent',['Drama']],
 ['horror',/\b(?:horrors?|scary|spooky|creepy|terrifying|slashers?|frightening)\b/,'horror|supernatural horror|psychological horror|slasher|horror thriller|horror drama|science fiction horror|comedy horror|monster|zombie|haunted house|body horror|folk horror|gothic horror|religious horror|horror comedy',['Horror']],
 ['superhero',/\bsuper[- ]?hero(?:es)?\b/,'superhero|superhero comedy',['Action','Science-Fiction']],
 ['sci-fi',/\bsci[- ]?fi\b|\bscience[- ]fiction\b|\bscifi\b/,'science fiction|science fiction action|science fiction adventure|science fiction thriller|science fiction drama|science fiction horror|science fiction comedy|space adventure|dystopian|post-apocalyptic|cyberpunk|time travel',['Science-Fiction']],
 ['animated',/\banimat(?:ed|ions?)\b|\bcartoons?\b|\banime\b/,'animated|computer-animated|animated feature|animated comedy|animated adventure|animated fantasy|children\'s animated|animated musical|3D animated',['Anime','Children']],
 ['mystery',/\bmyster(?:y|ies)\b|\bwhodun+its?\b|\bdetective\b|\bmurder[- ]mystery\b/,'mystery|murder mystery|mystery thriller|detective|mystery drama|comedy mystery|crime mystery',['Mystery']],
 ['psychological thriller',/\bpsychological(?: thrillers?)?\b|\bmind[- ]?(?:bending|blowing|fuck)\w*\b|\bmind[- ]?benders?\b|\bplot twists?\b|\btwisty\b/,'psychological thriller|mystery thriller|psychological drama|nonlinear narrative',['Thriller']],
 ['spy',/\bspy\b|\bspies\b|\bespionage\b/,'spy|spy action|spy thriller|spy comedy|action spy',['Espionage']],
 ['crime',/\bcrimes?\b|\bgangsters?\b|\bmafia\b|\bmob\b|\bheists?\b/,'crime|crime drama|crime thriller|crime comedy|gangster|heist|action crime|crime action|neo-noir|crime comedy-drama',['Crime']],
 ['thriller',/\bthrillers?\b|\bthrilling\b|\bsuspense(?:ful)?\b/,'thriller|action thriller|crime thriller|psychological thriller|mystery thriller|horror thriller|comedy thriller|spy thriller|political thriller|thriller drama|drama thriller|science fiction thriller|erotic thriller|legal thriller',['Thriller']],
 ['true story',/\btrue[- ](?:story|stories|events?)\b|\bbased on (?:a )?(?:real|true) (?:life )?(?:story|stories|events?|life)\b|\breal[- ]life\b|\bbiopics?\b|\bbiograph(?:y|ies|ical)\b/,'biographical drama|biographical|films based on actual events|drama films based on actual events|crime films based on actual events|biographical sports|war films based on actual events',['History']],
 ['war',/\bwar\b|\bmilitary\b|\barmy\b/,'war|war drama|war epic|war action|anti-war|World War II|World War I',['War']],
 ['sports',/\bsports?\b/,'sports|sports drama|sports comedy|sports comedy-drama|biographical sports|boxing|baseball|cricket|basketball|American football',['Sports']],
 ['historical',/\bhistor(?:y|ical)\b|\bperiod (?=movies|films|dramas?|shows)/,'historical|historical drama|historical action|historical epic|historical romance|epic',['History']],
 ['musical',/\bmusicals?\b/,'musical|romantic musical|musical comedy|musical drama|musical comedy-drama|musical fantasy',['Music']],
 ['western',/\bwesterns?\b|\bcowboys?\b/,'Western (genre)|Western|neo-Western|Western (genre) action',['Western']],
 ['family',/\bfamily\b|\bkids?\b|\bchildren(?:'?s)?\b|\bfor (?:my )?(?:kids|children)\b/,'family|children\'s|children\'s fantasy|children\'s comedy|children\'s adventure|children\'s animated|computer-animated|family comedy',['Family','Children']],
 ['fantasy',/\bfantas(?:y|ies)\b|\bmagical?\b/,'fantasy|fantasy adventure|fantasy action|fantasy drama|dark fantasy|fantasy comedy|high fantasy|romantic fantasy|fantasy comedy-drama',['Fantasy']],
 ['adventure',/\badventures?\b/,'adventure|action adventure|fantasy adventure|adventure comedy|science fiction adventure|adventure drama|adventure thriller',['Adventure']],
 ['teen',/\bteen(?:age|ager|agers|s)?\b|\bhigh school\b|\bcoming[- ]of[- ]age\b/,'teen comedy|teen drama|coming-of-age|coming-of-age drama|coming-of-age comedy|coming-of-age comedy-drama|high school|teen romance|teen',['Family','Drama']],
 ['documentary',/\bdocumentar(?:y|ies)\b|\bdocu?s\b/,'documentary',[]],
 ['romantic',/\bromantic\b|\bromances?\b|\blove stor(?:y|ies)\b|\blove (?=movies|films)|\bdate night\b/,'romance|romantic drama|romantic comedy|romantic comedy-drama|romantic musical|romantic fantasy|romantic thriller|teen romance|historical romance|musical romance',['Romance']],
 ['action',/\bactions?\b|\bmartial arts?\b|\bkung[- ]?fu\b/,'action|action thriller|action comedy|action adventure|science fiction action|spy action|superhero|action drama|martial arts|crime action|vigilante|action crime|war action|masala',['Action']],
 ['comedy',/\bcomed(?:y|ies|ic)\b|\bfunn(?:y|iest)\b|\bhilarious\b|\bfeel[- ]?good\b|\blight[- ]?hearted\b|\blaugh\b|\bsitcoms?\b|\bcheer me up\b/,'comedy|romantic comedy|black comedy|comedy-drama|action comedy|buddy comedy|crime comedy|teen comedy|adventure comedy|sex comedy|fantasy comedy|slapstick|satirical|comedy thriller|comedy horror|horror comedy|animated comedy|family comedy|sports comedy|musical comedy|superhero comedy|spy comedy|war comedy',['Comedy']],
 ['drama',/\bdramas?\b|\bdramatic\b|\bsad(?:dest)?\b|\bemotional\b|\btear[- ]?jerkers?\b|\bmake me cry\b/,'drama|romantic drama|crime drama|legal drama|political drama|biographical drama|war drama|psychological drama|comedy-drama|historical drama|family drama|sports drama|prison drama|social issues',['Drama']]];
// film worlds, with their exact Wikipedia categories
const WORLD=[
 ['Marvel',/\b(?:marvel|mcu)(?: cinematic universe)?\b|\bavengers (?=movies|films)/,'Marvel Studios films|'+['One','Two','Three','Four','Five','Six'].map(p=>`Marvel Cinematic Universe: Phase ${p} films`).join('|')+'|Marvel Cinematic Universe films|Live-action films based on Marvel Comics|Superhero films based on Marvel Comics|Films based on Marvel Comics|Avengers (film series) films|X-Men (film series) films'],
 ['DC',/\b(?:dc|dceu|dcu)(?: comics)?\b/,'DC Extended Universe films|DC Universe (franchise) films|Live-action films based on DC Comics|Superhero films based on DC Comics|The Dark Knight Trilogy'],
 ['Pixar',/\bpixar\b/,'Pixar animated films'],
 ['Disney',/\bdisney\b(?! ?(?:\+|plus))/,'Walt Disney Pictures films|Walt Disney Animation Studios films|Disney animated films|Disney live-action remakes'],
 ['Studio Ghibli',/\b(?:studio )?ghibli\b/,'Studio Ghibli animated films'],
 ['DreamWorks',/\bdreamworks\b/,'DreamWorks Animation animated films'],
 ['Star Wars',/\bstar wars\b/,'Star Wars films|Star Wars Skywalker Saga films|Star Wars spinoff films'],
 ['James Bond',/\b(?:james )?bond (?=movies|films)|\bjames bond\b|\b007\b/,'James Bond films'],
 ['Harry Potter',/\bharry potter\b|\bwizarding world\b/,'Harry Potter (film series)|Fantastic Beasts films'],
 ['Yash Raj',/\byash raj\b|\byrf\b/,'Yash Raj Films films|YRF Spy Universe'],
 ['Oscar-winning',/\b(?:oscars?|academy awards?)(?:[- ]win(?:ning|ners?)?)?\b/,'Best Picture Academy Award winners'],
 ['A24',/\ba24\b/,'A24 (company) films|A24 films']];
// the word that has to be in a film's opening sentence, so a superhero film isn't offered as a thriller
const CORE={thriller:['thriller film',/thriller/],horror:['horror film',/horror|slasher/],'sci-fi':['science fiction',/science[ -]fiction|sci-fi/],comedy:['comedy film',/comedy/],'dark comedy':['comedy film',/black comedy|dark comedy|satir/],'romantic comedy':['romantic comedy',/romantic comedy|romantic[^.]*comedy/],romantic:['romantic',/romantic|romance/],action:['action film',/action|martial/],superhero:['superhero film',/superhero/],animated:['animated',/animat/],fantasy:['fantasy',/fantasy/],crime:['crime',/crime|gangster|heist/],mystery:['mystery film',/mystery|detective/],'psychological thriller':['psychological',/psychological|mystery|neo-noir/],spy:['spy',/\bspy|espionage/],war:['war film',/\bwar\b/],musical:['musical',/musical/],western:['Western film',/western/],documentary:['documentary film',/documentary/],drama:['drama film',/drama/],sports:['sports',/sport/],adventure:['adventure film',/adventure/],political:['political',/political/],noir:['noir',/noir|crime|thriller/],disaster:['disaster film',/disaster|apocalyptic/],survival:['survival',/surviv|disaster/],supernatural:['supernatural',/supernatural|horror|ghost/],courtroom:['legal',/legal|courtroom/]};
const LANG=[['b',/\b(?:hindi|bollywood)\b/],['h',/\b(?:hollywood|english|american)\b/],['British',/\bbritish\b/],['South Korean|Korean-language',/\bkorean\b/],['Japanese|Japanese-language',/\bjapanese\b/],['French|French-language',/\bfrench\b/],['Spanish|Spanish-language|Mexican',/\bspanish\b/],['German|German-language',/\bgerman\b/],['Italian|Italian-language',/\bitalian\b/],['Chinese|Mandarin-language|Hong Kong',/\bchinese\b/],['Tamil-language',/\b(?:tamil|kollywood)\b/],['Telugu-language',/\b(?:telugu|tollywood)\b/],['Malayalam-language',/\bmalayalam\b/],['Kannada-language',/\bkannada\b/],['Marathi-language',/\bmarathi\b/],['Punjabi-language',/\bpunjabi\b/],['Bengali-language',/\bbengali\b/]];
const LNAME={b:'Bollywood',h:'Hollywood'};
const TOPIC=/\b(?:zombies?|vampires?|witch(?:es)?|werewol(?:f|ves)|aliens?|robots?|dinosaurs?|sharks?|space|time[- ]?(?:travel|loop)\w*|christmas|halloween|diwali|prison|courtroom|cricket|football|soccer|basketball|boxing|chess|racing|cars?|heartbreak|friendship|survival|disaster|revenge|serial killers?|artificial intelligence|ai|hackers?|pirates?|dogs?|dragons?|submarines?|road trips?|college|wedding|food|cooking|dance|music|politic(?:s|al)|samurai|apocalyp(?:se|tic)|post[- ]apocalyptic|ghosts?|haunted|multiverse|wall street|finance|journalis[mt]s?|teachers?|doctors?|lawyers?)\b/;
const ALIAS={'the rock':'Dwayne Johnson','srk':'Shah Rukh Khan','king khan':'Shah Rukh Khan','shahrukh':'Shah Rukh Khan','sharukh khan':'Shah Rukh Khan','rdj':'Robert Downey Jr.','robert downey':'Robert Downey Jr.','big b':'Amitabh Bachchan','amitabh':'Amitabh Bachchan','scarjo':'Scarlett Johansson','leo':'Leonardo DiCaprio','dicaprio':'Leonardo DiCaprio','jlaw':'Jennifer Lawrence','jlo':'Jennifer Lopez','sallu':'Salman Khan','bhai':'Salman Khan','aamir':'Aamir Khan','akki':'Akshay Kumar','hrithik':'Hrithik Roshan','deepika':'Deepika Padukone','ranbir':'Ranbir Kapoor','ranveer':'Ranveer Singh','alia':'Alia Bhatt','kareena':'Kareena Kapoor','priyanka':'Priyanka Chopra','tarantino':'Quentin Tarantino','spielberg':'Steven Spielberg','scorsese':'Martin Scorsese','fincher':'David Fincher','villeneuve':'Denis Villeneuve','nolan':'Christopher Nolan','kubrick':'Stanley Kubrick','hitchcock':'Alfred Hitchcock','bhansali':'Sanjay Leela Bhansali','rajamouli':'S. S. Rajamouli','hirani':'Rajkumar Hirani','keanu':'Keanu Reeves','denzel':'Denzel Washington'};
const SERVICE=/\b(?:netflix|prime(?: video)?|amazon(?: prime)?|disney ?(?:\+|plus)|hulu|hbo(?: max)?|max|peacock|paramount ?(?:\+|plus)|apple tv ?\+?|(?:jio)?hotstar|zee5|sony ?liv|tubi|youtube)(?!\w)/;
const VOCAB=['movies','performance','performances','director','directed','starring','filmography','thriller','thrillers','comedies','romantic','animated','similar','streaming','latest','greatest','popular','soundtrack','release','released','hollywood','bollywood','superhero','fantasy','mystery','science','fiction','recommend','suggest'];
const DUDS=new Set(['movie','reality','romania','similarly','director\'s','thrilled','released','directing','directors','recommended','suggested','fantastic']);
const lev=(a,b)=>{const d=[];for(let i=0;i<=a.length;i++){d[i]=[i];for(let j=1;j<=b.length;j++)d[i][j]=!i?j:Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]!==b[j-1]),i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1]?d[i-2][j-2]+1:99)}return d[a.length][b.length]};
const spell=s=>s.replace(/[a-z]{6,}/g,w=>VOCAB.includes(w)||VOCAB.includes(w.replace(/s$/,''))||DUDS.has(w)?w:VOCAB.find(v=>v[0]===w[0]&&lev(w,v)<=(v.length>8?2:1))||w).replace(/\b(?:moives?|movis|moveis|moves)\b/g,'movies').replace(/\b(?:filims?|flims?)\b/g,'films').replace(/\b(?:besst|bst|beest)\b/g,'best');

const NOUN='movies?|films?|flicks?|pictures?|cinema|titles?|tv ?shows?|tv series|web ?series|television (?:shows|series)|shows?|series|serials?|k-?dramas?';
const WORK='performances?|roles?|acting|works?|filmography|career|characters?|credits|appearances?|hits|masterpieces?|blockbusters?';
const EDGE=/^(?:(?:'s|s'|of|by|with|from|in|on|at|for|the|a(?! [a-z]\.? )|an|some|any|all|ever|made|that|which|who|are|were|is|was|has|have|had|been|did|does|do|be|to|watch|and|or|me|my|i|you|can|should|ones?|there|out|released|also|please|actors?|actress|filmmaker|time|his|her|their|really|very|most|more|other|else|must|see|seen|list|both|together|so|far|now|today|tonight|right|stuff|things?|imdb|rated|ratings?|it)\b[ ,]*|[-,&:. ]+)+/;
const TAIL=/(?:[ ,]+(?:'s|of|by|with|from|in|on|for|the|a|an|some|any|all|ever|made|that|which|who|are|were|is|was|has|have|had|been|did|does|do|to|watch|and|or|me|out|released|please|time|his|her|their|really|most|else|must|see|seen|list|together|so far|now|right now|today|tonight)|[-,&:. ]+)+$/;
const trimName=t=>{t=t.replace(/\s+/g,' ').trim();if(ALIAS[t])return ALIAS[t];t=(' '+t).trim().replace(EDGE,'').replace(TAIL,'').replace(/(?:'s|s')$/,m=>m==="s'"?'s':'').replace(/^(?:of|by|with|from|in|on|the|a|an)$/,'').trim();return ALIAS[t]||t};

const TAILS=t=>t.replace(/\b(?:something|anything|stuff|genre|category|type|kind|themed?|related|based|about|like|please|good|nice)\b/g,' ').split(/\s+/).map(trimName).filter(Boolean).join('');
function years(s,hold){
  let r=null;const put=(a,b)=>{r=[Math.min(a,b),Math.max(a,b)];return' | '},D={twenties:1920,thirties:1930,forties:1940,fifties:1950,sixties:1960,seventies:1970,eighties:1980,nineties:1990},dec=n=>+n<100?(+n<30?2000:1900)+ +n:+n,Y='((?:19|20)\\d\\d)';
  s=s.replace(new RegExp(`\\b(?:from |between |in )?${Y} ?(?:-|–|to|and|till|until) ?${Y}\\b`),(m,a,b)=>put(+a,+b));
  if(!r)s=s.replace(/\b(?:from |of |in )?(?:the )?(?:early |late |mid )?((?:19|20)?\d0)'?s\b/,(m,d)=>put(dec(d),dec(d)+9));
  if(!r)s=s.replace(/\b(?:from |of |in )?(?:the )?(twenties|thirties|forties|fifties|sixties|seventies|eighties|nineties)\b/,(m,d)=>put(D[d],D[d]+9));
  if(!r)s=s.replace(new RegExp(`\\b(?:released |made )?(after|since|post|before|until) ${Y}\\b`),(m,w,y)=>/bef|unt/.test(w)?put(1930,+y-(w==='before')):put(+y+(/after|post/.test(w)?1:0),NOW));
  if(!r)s=s.replace(/\b(?:from |of |in |over )?(?:the )?(?:last|past) (\d{1,2}) years\b/,(m,n)=>put(NOW-n+1,NOW));
  if(!r)s=s.replace(/\b(?:from |of |in )?(?:the )?(?:last|past|this) decade\b/,m=>/this/.test(m)?put(Math.floor(NOW/10)*10,NOW):put(NOW-9,NOW));
  if(!r)s=s.replace(/\b(?:from |of |in )?(this|last) year\b/,(m,w)=>w==='this'?put(NOW,NOW):put(NOW-1,NOW-1));
  if(!r)s=s.replace(new RegExp(`\\b(?:from |of |in |released in |made in )?${Y}\\b`),(m,y)=>+y<=NOW+1&&+y>=1920?put(+y,+y):m);
  return[s,r]}

function understand(q){
  const raw=String(q).replace(/[’`‘]/g,"'").replace(/[“”"]/g,'').replace(/\s+/g,' ').trim().replace(/[?!.,;:]+$/,'').trim();if(!raw||raw.length>200)return null;
  const LEAD=/^(?:(?:hey|hi|hello|ok|okay|yo|please|pls|kernel|can you|could you|would you|will you|can u|just|so|i (?:want|need|would like|wanna|wana)(?: to)? (?:see|know|find|watch)?|i'?d like(?: to)? (?:see|know|find|watch)?|i'?m (?:looking for|in the mood for)|(?:am )?looking for|(?:show|give|tell|find|get|suggest|recommend|name|list|bring)(?: (?:me|us))?|search(?: for)?|find out|what(?:'s| is| are|'re| were)(?= (?:some|the (?:best|top|latest|worst|newest|greatest|highest|most)|good|your|all|best|top))|which(?: (?:are|is))?|do you know(?: any)?|any(?: good)? (?=(?:recommendations? for|suggestions? for))|recommendations? for|suggestions? for)[ ,]+)+/i;
  let s=raw.replace(LEAD,'').trim()||raw,l=spell(s.toLowerCase());const at=t=>{const i=s.toLowerCase().indexOf(t);return i<0?t:s.slice(i,i+t.length)},full=spell(raw.toLowerCase()),tvIn=t=>/\b(?:shows?|series|serials?|sitcoms?|k-?dramas?)\b/.test(t);let m;
  const T=t=>at(t.trim().replace(/^(?:the )?(?:movie|film|show|series|tv show) (?:called |named )?/,'').replace(/ (?:movie|film|tv show)$/,'').trim());

  if(/^(?:help|what (?:can|do) (?:you|u|i) (?:do|ask|know).*|how (?:do|does) (?:you|this|it) work|hi|hello|hey|hey there|what else can you do)$/.test(full))return{do:'help',sure:true};
  if(/^(?:thanks|thank you|thx|cool|nice|great|awesome|ok|okay)(?: (?:kernel|you|so much))?$/.test(full))return{do:'thanks',sure:false};

  // about your own list
  if(m=/^(?:(?:what(?:'s| is| are| were)|show me|show|see|list|open) )?(?:all )?my (?:(top|best|favou?rites?|highest rated|worst|lowest rated|least favou?rite|latest|recent) )?(?:\d+ )?(.*)$/.exec(full)){const r=m[2],k=/\bwatch ?list\b|watch later|saved/.test(r)?'want':/^(?:rated |watched |scored )?(?:movies?|films?|shows?|series|list|ratings?|scores?|titles?|ones|favou?rites?)?(?: (?:list|ranking|so far|of all time|i(?:'ve)? (?:watched|seen|rated)))?$/.test(r)&&(r||m[1])?'rank':'';if(k)return{do:'mine',k,tv:tvIn(r),film:/movie|film/.test(r),sort:/worst|lowest|least/.test(m[1]||'')?'low':/latest|recent/.test(m[1]||'')?'new':'top',sure:true}}
  if(/^how many (?:movies|films|shows|series|titles)(?: and (?:movies|shows|series))?(?: have i| did i| i(?:'ve)?)\b.*$/.test(full))return{do:'mine',k:'count',sure:true};
  if(/^what (?:have|did) i (?:watched?|seen?|rated?)(?: (?:so far|recently|lately|this year|last))?$/.test(full))return{do:'mine',k:'rank',sort:/recent|late|last/.test(full)?'new':'top',sure:true};
  if(m=/^(?:did|have) i (?:already )?(?:watch|watched|see|seen|rate|rated)(?: the (?:movie|show))? (.+?)(?: (?:already|yet|before))?$/.exec(full)||/^(?:what|how much) did i (?:rate|give|score|think of) (.+)$/.exec(full))return{do:'fact',f:'mine',t:T(m[1]),sure:true};

  // where a title is streaming
  if(m=/^(?:where (?:can|could|do|should|would) (?:i|we|you|u) (?:watch|stream|see|find|get)|where to (?:watch|stream|see|find)|where(?:'s| is)|how (?:can|do) i (?:watch|stream)|(?:which|what) (?:service|platform|streaming service|app|ott)(?:s)? (?:has|have|is)|on (?:which|what) (?:service|platform|app|ott) is) (.+?)$/.exec(full)){const t=m[1].replace(/(?: (?:streaming|available|online|playing|for free|to (?:watch|stream)|right now|now|tonight|today|on|in the us|in india))+$/,'').trim();if(t&&!/^(?:the )?(?:best |good |some )?(?:movies|films|shows)$/.test(t))return{do:'where',t:T(t),sure:true}}
  if(m=/^is (.+?) (?:(?:available |streaming |playing |out |there )*(?:on|in) (?:any )?(.+)|streaming|available(?: (?:to (?:watch|stream)|online|anywhere))?|on any (?:service|platform).*)(?: right now| now| yet)?$/.exec(full))if(!m[2]||SERVICE.test(m[2])||/service|platform|ott|streaming/.test(m[2]))return{do:'where',t:T(m[1]),on:SERVICE.exec(m[2]||'')?.[0]||'',sure:true};
  if((m=/^can (?:i|we|you) (?:watch|stream|see|find|get) (.+?) (?:on|in) (.+)$/.exec(full))&&(SERVICE.test(m[2])||/service|platform/.test(m[2])))return{do:'where',t:T(m[1]),on:SERVICE.exec(m[2])?.[0]||'',sure:true};
  if(m=/^(?:what|which)(?:'s| is) (.+?) (?:streaming|available|playing) on$/.exec(full)||/^(.+?) (?:where to watch|streaming|watch online|ott(?: release)?)$/.exec(full))return{do:'where',t:T(m[1]),sure:true};
  if(m=/^(?:watch|stream) (.+)$/.exec(l))if(!/\bmovies?|films?|shows?|something|anything\b/.test(m[1]))return{do:'where',t:T(m[1]),sure:false};
  if(SERVICE.test(l)&&(new RegExp(`\\b(?:${NOUN})\\b`).test(l)||/^what(?:'s| is)\b/.test(full))&&/\bon\b/.test(full))return{do:'service',on:SERVICE.exec(l)[0],sure:true};

  // films by the person who wrote the music
  if(m=/^(?:(best|top|good|greatest|latest|new|famous) )?(?:\d+ )?(?:(?:soundtracks|scores|movies|films) (?:(?:with|scored|composed|that have) )?(?:(?:music|score|soundtrack|songs) )?(?:by|of|from) )(.+)$/.exec(l)){if(/soundtracks|scores|scored|composed|music|songs/.test(l.slice(0,l.length-m[2].length)))return{do:'person',name:trimName(m[2]),role:'m',lang:'',tv:false,sort:/latest|new/.test(m[1]||'')?'new':'top',n:10,g:[],y:null,sure:true}}
  if(m=/^(.+?)(?:'s?)? (?:(best|top|greatest|latest|famous) )?(?:soundtracks|film scores|movie scores)$/.exec(l))if(!/^(?:best|top|good|movies?|films?|bollywood|hindi|hollywood)$/.test(m[1]))return{do:'person',name:trimName(m[1]),role:'m',lang:'',tv:false,sort:m[2]==='latest'?'new':'top',n:10,g:[],y:null,sure:true};

  // one fact about a title
  const F=[['end',/^(?:how does|how did) (.+?) end$|^(?:the )?ending of (.+)$|^(.+?) ending(?: explained)?$|^what happens (?:at|in) the end of (.+)$/],
   ['dir',/^who (?:directed|made|created|is the director of|was the director of|directs) (.+)$|^(?:the )?(?:director|creator|maker) of (.+)$|^(.+?) (?:director|directed by(?: who)?)$/],
   ['cast',/^who (?:plays|played|voices|voiced) .+? in (.+)$|^who (?:is|was|are|were|stars?|starred|acts|acted|plays|played|all is)(?: all)?(?: in| on) (.+)$|^(?:the )?(?:full )?(?:cast|actors|actresses|stars) (?:of|in|from) (.+)$|^(.+?) (?:cast|cast list|actors)$|^who (?:starred|stars) (.+)$/],
   ['year',/^when (?:did|does|was|is|will) (.+?) (?:come out|coming out|release|released|releasing|made|out|premiere|air)$|^what year (?:did|was|is) (.+?)(?: (?:come out|released?|made|from))?$|^(?:the )?release (?:date|year) (?:of|for) (.+)$|^(.+?) release (?:date|year)$/],
   ['run',/^how long (?:is|was) (.+)$|^(?:the )?(?:runtime|run time|length|duration) (?:of|for) (.+)$|^(.+?) (?:runtime|run time|duration|length)$/],
   ['rate',/^(?:is|was) (.+?) (?:any good|good|worth (?:it|watching|a watch|seeing)|bad|a good (?:movie|film|show)|a hit|a flop)$|^how good (?:is|was) (.+)$|^(?:how is|how was|how's) (.+)$|^(?:the )?(?:rating|ratings|score|scores|reviews?|critics score|rotten tomatoes(?: score)?|imdb(?: rating| score)?) (?:of|for|on) (.+)$|^(.+?) (?:rating|ratings|reviews?|score|rotten tomatoes(?: score)?|imdb(?: rating| score)?)$|^should i watch (.+)$/],
   ['ost',/^(?:play |listen to )?(?:the )?(?:soundtrack|songs?|music|ost|album|score) (?:of|from|for|in) (.+)$|^(.+?) (?:soundtrack|songs?|ost|music|album)$|^who (?:did|made|composed) the music (?:of|for|in) (.+)$/],
   ['plot',/^what(?:'s| is| was) (.+?) (?:about|all about)$|^(?:the )?(?:plot|story|storyline|synopsis|summary|premise) (?:of|for|behind) (.+)$|^(?:explain|describe|summari[sz]e|tell me about|tell me more about|about|info on|information about|details (?:of|about)) (.+)$|^(.+?) (?:plot|synopsis|summary|storyline|explained)$|^what happens in (.+)$/]];
  for(const[f,re]of F)if(m=re.exec(full)||re.exec(l)){const t=m.slice(1).find(Boolean),noun=new RegExp(`^(?:the |some |all )?(?:(?:best|top|good|great|latest|new) )?(?:${NOUN}|music|songs|love|high|my|that|this|it|a|an)$`);if(t&&!noun.test(t)&&!/^(?:best|top|good|latest|movies?|films?|something|anything|a (?:movie|film|show)) /.test(t)&&!/\b(?:movies|films|shows)$/.test(t))return{do:'fact',f,t:T(t),sure:!/^\S+(?: \S+)? (?:score|music|album|length|ending|director|cast|about|song|songs)$/.test(l)&&!/^about /.test(full)}}
  if(m=/^who(?:'s| is| was) (.+)$/.exec(full))return{do:'person',name:trimName(m[1]),lang:'',tv:false,role:'',sort:'top',n:10,g:[],y:null,sure:true};

  // titles that are close to one they like
  if(m=/^(?:i |if i |if you |since i |because i )(?:really |just )?(?:like|liked|love|loved|enjoyed|watched|finished|saw)(?: watching)? (.+?)(?:[ ,]+(?:what (?:next|should i watch|should i see|else|to watch|now).*|suggest.*|recommend.*|now what|any (?:recommend|suggest).*|and want more.*))?$/.exec(full))if(!/\b(?:movies|films|shows)$/.test(m[1]))return{do:'like',t:T(m[1]),tv:false,sure:true};
  const LIKE=/^(?:(?:some|any|good|best|more|other|great|\d+) )*(?:(movies?|films?|shows?|series|tv shows?|something|anything|stuff|titles?|recommendations?|suggestions?|more|others?|ones) )?(?:(?:that(?:'s|s| is| are)?|which are|to watch) )?(?:(?:just|exactly|a lot|kind of|sort of|very) )?(?:similar to|like|such as|in the (?:style|vein) of|based on|if (?:i|you) (?:like|liked|love|loved|enjoyed)|(?:to watch )?after(?: watching)?|along the lines of) (.+)$/;
  if((m=LIKE.exec(l))&&!(/based on/.test(l)&&!/recommend|suggest/.test(full))&&!(/ after /.test(' '+l)&&/after (?:19|20)\d\d/.test(l)))return{do:'like',t:T(m[2].replace(/ (?:movies?|films?)$/,'')),tv:/show|series/.test(m[1]||''),sure:!!m[1]||/^more like /.test(l)||/similar|vein|along|if (?:i|you)|after/.test(l)&&!/^after /.test(l)};
  if(m=/^what (?:to|should i|do i|can i) watch (?:after|if i (?:like|liked|love|loved|enjoyed)) (.+)$/.exec(full))return{do:'like',t:T(m[1]),tv:false,sure:true};
  if(m=/^(.+?)[ -](?:like|type|style|esque) (movies|films|shows|series)$/.exec(l))return{do:'like',t:T(m[1]),tv:/show|ser/.test(m[2]),sure:true};

  // pick something for me
  if(/^(?:(?:what|which (?:movie|show|film|one)|what (?:movie|show|film|series))(?: (?:should|shall|can|do|to|could|must))?(?: (?:i|we))?(?: to)?(?: (?:watch|see|put on|play))(?: (?:next|tonight|today|now|this weekend|right now|with .*))*|surprise me|(?:something|anything)(?: (?:good|nice|new))?(?: to watch)?(?: tonight| now| today)?|(?:pick|choose|find|decide)(?: (?:one|something|a movie|a show|a film))?(?: for me)?|(?:a )?random(?: (?:movie|show|film|one|pick))?|(?:i'?m |im |feeling )?bored|(?:a |some |good |any |one )*(?:movies?|films?|shows?|series|recommendations?|suggestions?)(?: (?:to watch|for (?:me|tonight|today)|recommendations?|suggestions?))*(?: tonight| now| today)?|(?:recommend|suggest)(?: me)?(?: something| anything)?(?: to watch)?)$/.test(l)&&!/^(?:movies|films|shows|series)$/.test(l)||/^(?:surprise me|what should (?:i|we) watch.*|recommend something.*|suggest something.*|i'?m bored|recommend|suggest)$/.test(full)&&!/after|like|with [a-z]+ [a-z]+$/.test(full))return{do:'pick',tv:tvIn(l),film:/movie|film/.test(l),sure:!/^random|^bored$|^series$/.test(l)};

  // a story they half remember, or a subject
  const STORY=/^(?:(?:(best|top|good|great|worst|latest|new|some|any|the|a|that|this|\d+|old|one|what(?:'s|s| is| was)) )*)((?:[a-z-]+ )?)(movies?|films?|shows?|series|one|story)(?: (?:name|called|title))? (?:about|where|in which|set in|set on|set during|involving|when|with (?:a|an|the|lots|people|someone)\b|that (?:is|are|deals?|talks?|takes) ?(?:about|with|place|set)?(?: in| on)?|regarding|on the topic of|dealing with) (.+)$/;
  if(m=STORY.exec(l)){const[,k]=years(m[4]);const lead=/ with (?:a|an|the|lots|people|someone) /.exec(l.slice(0,l.length-m[4].length+1)),only=/^(?:the )?(?:19|20)\d0'?s$|^(?:19|20)\d\d$/.test(m[4]);if(!only)return{do:'about',t:at(m[4]),a:(m[2].trim()&&!/^(?:the|a|that|good|best|of)$/.test(m[2].trim())?m[2]:'')+(lead?lead[0].replace(/^ with (?:a|an|the)?/,'').trim()+' ':'')+m[4],tv:tvIn(m[3]),y:k,sure:true}}

  // lists: by person, genre, year, language or film world
  const lead=l!==full,fresh=/\b(?:suggest\w*|recommend\w*|something|anything|i want|i wanna|wanna watch|want to watch|in the mood|looking for|give me|find me|haven't (?:seen|watched)|not seen|unseen|what should)\b/.test(full);
  let t=' '+l.replace(/\b(?:that |which )?(?:i |i've )?(?:haven't|have not|not) (?:seen|watched)(?: (?:yet|before))?\b/,' ').replace(/ (?:genre|category|categories)\b/g,' movies')+' ',sort='',noun='',role='',n=0,lang='',g=[],w=null,y,allWork=false;const cut=(re,f)=>{t=t.replace(re,(...a)=>{f?.(...a);return' | '})};
  t=t.replace(/^ (?:what|which|who|name)(?:'s| is| are|'re| was| were)? /,' ');[t,y]=years(t);
  t=t.replace(/ (top|best|first|worst|latest) (\d{1,2}) /,(a,b,c)=>{n=+c;return` ${b} `}).replace(/^ (\d{1,2}) (?=\S+ )/,(a,b)=>{n=+b;return' '});
  for(const x of WORLD)if(x[1].test(t+'')&&!w){w=x;cut(x[1])}
  for(const x of LANG)if(x[1].test(t)){lang=x[0];cut(new RegExp(x[1].source,'g'));break}
  const gn=[];for(const x of GENRE)while(x[1].test(t)&&g.length<3){if(!gn.includes(x[0])){gn.push(x[0]);g.push(x)}const h=x[1].exec(t);if(/s$|ies$/.test(h[0])&&/comed|thrill|drama|horror|romance|myster|western|biopic|musical|cartoon|documentar|rom/.test(h[0]))noun||='movies';cut(x[1])}
  const S=/ (all[- ]time (?:best|greatest)|(?:highest|top|best)[- ]rated|must[- ](?:watch|see)|critically acclaimed|award[- ]winning|most (?:popular|famous|loved|watched)|well[- ]known|lowest[- ]rated|worst[- ]rated|best|top|good|great(?:est)?|finest|famous|popular|favou?rites?|iconic|latest|newest|new|recent|worst|terrible|bad) /;
  for(let i=0;i<3&&S.test(t);i++)cut(S,(a,b)=>{const k=/lowest|worst|terrible|bad/.test(b)?'low':/latest|newest|^new|recent/.test(b)?'new':'top';sort=sort&&sort!=='top'?sort:k});
  let gem=false;cut(/ (?:underrated|hidden gems?|overlooked|lesser[- ]known|under the radar) /,()=>{gem=true;sort||='top';noun||='movies'});if(!y)cut(new RegExp(` (?:movies|films|shows|series|movie|film)[ |]`).test(t)?/ (?:classics?|old|older|vintage|retro|old school) /:/ classics? /,()=>{y=[1930,1989];noun||='movies'});
  cut(/ (?:of all time|all time|ever made|ever) /);
  cut(/ (?:(?:that|which|movies|films) )?(?:are |were |was |is )?(?:directed|made|created|written) by /,a=>{role='d';if(/movies|films/.test(a))noun='movies'});cut(/ (?:did|has|have|does)(?= .+ direct(?:ed)? $)/);cut(/ (?:directed|direct|director|directorial|directing) /,()=>role='d');
  cut(/ (?:starring|featuring|acted (?:in|by)|act in|acts in|starred in|stars in|star in|(?:play|plays|played) in|appeared in|appears in|appear in|who acted|acting) /,()=>role||='a');
  const NR=new RegExp(` (${NOUN}) `),WR=new RegExp(` (${WORK}) `);for(let i=0;i<3&&NR.test(t);i++)cut(NR,(a,b)=>{noun=noun&&!tvIn(b)?noun:b});
  for(let i=0;i<2&&WR.test(t);i++)cut(WR,(a,b)=>{if(noun||sort||/filmography|performance|roles?|career/.test(b)){if(/filmography|career/.test(b))allWork=true;if(/perform|role|acting|character|appear/.test(b))role||='a';noun||='work'}});
  if(g.length||lang||y||w||gem||sort)cut(/ (?:something|anything|stuff) /,()=>noun||='movies');
  if(/ in it /.test(t))t=t.replace(/ in it /,' ');
  const TP=TOPIC.exec(t);if(TP&&!w&&!role&&!TAILS(t.replace(TP[0],' ').split('|').join(' ')))return{do:'about',t:TP[0],a:[TP[0],...g.map(x=>x[0])].join(' '),tv:tvIn(' '+noun),y,lang,sure:!!(noun||lead||sort),fresh,bare:!noun&&!sort};
  const seg=t.split('|').flatMap(p=>p.split(/ (?:and|&|\+|with|together with|along with|alongside) |,/)).map(trimName).filter(p=>p&&!/^\d+$/.test(p)),single=/^(?:movie|film|show|series|serial|picture|title|cinema)$/.test(noun);
  const tv=tvIn(' '+noun),conn=/ (?:of|by|with|from|in|starring|featuring) /.test(' '+l+' '),o={lang,tv,role,sort:gem?'gem':sort||'top',fresh,n:Math.min(20,Math.max(3,n||10)),g:g.map(x=>x[0]),y,w:w?w[0]:''};
  if(!noun&&!sort&&!g.length&&!w&&!lang)return null;
  if(seg.some(p=>p.length>60||p.split(' ').length>6))return noun?{do:'about',t:seg.join(' '),a:seg.join(' ')+' '+o.g.join(' '),tv,y,sure:false}:null;
  if(!seg.length){
    if(sort==='new'&&!y)o.y=[NOW-1,NOW];const cat=g.length||lang||w||y;if(!noun&&!cat)return null;
    if(!noun&&!sort&&!lead&&(g.length||lang||w)&&!y&&!/\d/.test(l))return{do:'list',...o,sure:!/^supernatural$/.test(l),bare:l!=='supernatural'};       // just "thriller" or "sci fi"
    return{do:'list',...o,sure:!(/^(?:scary|superhero|disaster|epic|date|spy|war|teen|family|kids|horror|love|dance|hero) movie$/.test(l)&&!lead)&&!!(noun||sort||lead||y||gem)}}
  const topic=seg.length===1&&TOPIC.exec(seg[0]);if(topic&&noun&&topic[0]===seg[0])return{do:'about',t:seg[0],a:[seg[0],...o.g].join(' '),tv,y,sure:!single||!!sort};
  if(seg.length>=2&&noun){const two=seg.slice(0,2);if(two.every(p=>p.length>1))return{do:'both',names:two.map(at),words:seg.join(' '),...o,sure:true}}
  const name=ALIAS[seg[0]]||Object.values(ALIAS).includes(seg[0])?ALIAS[seg[0]]||seg[0]:at(seg.join(' '));if(norm(name).length<2)return null;
  if(!noun&&!(sort&&/^(?:the )?(?:best|top|latest|worst|good|greatest|newest|popular|famous)\b.* (?:of|by|from|with) /.test(l))&&!(g.length&&conn))return sort||g.length&&seg[0].includes(' ')?{do:'person',name,...o,sure:false}:null;
  return{do:'person',name,...o,sure:!!(sort||role||conn||g.length||y||allWork||noun!=='work')&&!(single&&!sort&&!role&&!conn)}}
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9\u0900-\u097f]+/g,' ').trim();

// a short sentence for what will be looked up, shown in the dropdown
const cap=s=>s&&s[0].toUpperCase()+s.slice(1),nice=n=>/[A-Z]/.test(n)?n:n.replace(/(^|[ .-])([a-z])/g,(a,b,c)=>b+c.toUpperCase());
const span=y=>!y?'':y[0]===y[1]?` of ${y[0]}`:y[0]%10===0&&y[1]===y[0]+9?` of the ${y[0]}s`:y[1]>=NOW?` since ${y[0]}`:y[0]<=1930?` up to ${y[1]}`:` from ${y[0]} to ${y[1]}`;
const langName=l=>LNAME[l]||(l?l.split('|')[0].replace('-language',''):'');
function label(a){
  const what=a.tv?'shows':'movies',best={top:'best',new:'latest',low:'lowest rated',gem:'underrated'}[a.sort],mid=[langName(a.lang),a.w,...(a.g||[])].filter(Boolean).join(' ');
  switch(a.do){case'person':return a.role==='d'||a.role==='m'?`${cap(best)} ${mid?mid+' ':''}${what} ${a.role==='d'?'directed by':'with music by'} ${nice(a.name)}${span(a.y)}`:`${cap(best)} ${nice(a.name)} ${mid?mid+' ':''}${what}${span(a.y)}`;case'list':return`${cap(best)} ${mid?mid+' ':''}${what}${span(a.y)}`;case'both':return`${cap(what)} with ${a.names.map(nice).join(' and ')}`;case'like':return`${a.tv?'Shows':'Titles'} like ${nice(a.t)}`;case'where':return`Where to watch ${nice(a.t)}`;case'about':return/ (?:is|are|was|were|has|have|had|gets?|who|that|and|his|her|their|they|he|she|a|an) /.test(` ${a.t} `)||a.t.split(' ').length>4?`${cap(what)} that match “${a.t}”`:`${cap(what)} about ${a.t}`;case'pick':return'Something to watch';case'mine':return'Your list';case'fact':return`${{dir:'Who made',cast:'Who’s in',year:'When it came out:',run:'How long is',rate:'How good is',ost:'Music from',plot:'What happens in',end:'The end of',mine:'Your score for'}[a.f]} ${nice(a.t)}`}
  return''}
// Wikipedia categories for a genre, language, years or film world
const COUNTRIES={h:['American','English-language','British'],b:['Indian','Hindi-language']};
function cats(a,from=1970){
  const nat=COUNTRIES[a.lang]||(a.lang?a.lang.split('|'):COUNTRIES.h),out=[],q=l=>out.push(`incategory:"${l.join('|')}"`),gen=k=>GENRE.find(x=>x[0]===k)[2].split('|');
  const g2=/-language$/.test(nat[0])?['Indian',...nat]:nat,world=WORLD.find(x=>x[0]===a.w);if(world)q(world[2].split('|'));
  for(const k of a.g||[])q(gen(k).flatMap(x=>/^films |films /.test(x)?[cap(x),...g2.slice(0,2).map(c=>c+' '+x)]:g2.map(c=>`${c} ${x} films`)));
  if(a.y||(!world&&(!a.g?.length||(a.lang&&a.lang!=='h')))){const[lo,hi]=a.y||[from,NOW],ys=Array.from({length:Math.min(80,hi-lo+1)},(_,i)=>hi-i),kinds=a.g?.length&&(!a.lang||a.lang==='h')||world?['']:a.lang==='b'?['Hindi-language']:!a.lang||a.lang==='h'?['American','British']:nat;q(ys.flatMap(v=>kinds.map(c=>`${v} ${c?c+' ':''}films`)))}
  return out.join(' ')}
const anyCats=k=>`incategory:"${GENRE.find(x=>x[0]===k)[2].split('|').filter(x=>!/films /.test(x)).flatMap(x=>['American','Indian','British','English-language','Hindi-language'].map(c=>`${c} ${x} films`)).join('|')}"`;
g.ASK={understand,label,cats,anyCats,span,langName,nice,core:k=>CORE[k],tvGenres:k=>GENRE.find(x=>x[0]===k)?.[3]||[],lev};
})(globalThis);
