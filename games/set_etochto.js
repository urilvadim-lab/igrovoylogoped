window.ETO_SET={
  name:"Это что? Что там?",title:"Это что? Что там? Волшебный карандаш и что в банке",aim:"Обращение-вопрос к взрослому и название предмета: «[Имя], это что?» и «[Имя], что там?»",
  background:"img/new/bg_room_drum_wide.jpg",
  rounds:[
    { name:"мяч", say:"Мяч!",
      initDur:550, doneDur:340,
      svg:
      '<g class="ballAll"><clipPath id="ballClip"><circle cx="300" cy="215" r="184"/></clipPath><g clip-path="url(#ballClip)"><g class="fills">' +
      '<path class="fill" d="M300,30 A185,185 0 0 0 300,400 C173,310 173,120 300,30 Z" fill="#ef476f"/>' +
      '<path class="fill" d="M300,30 C173,120 173,310 300,400 C240,310 240,120 300,30 Z" fill="#ffb703"/>' +
      '<path class="fill" d="M300,30 C240,120 240,310 300,400 C300,310 300,120 300,30 Z" fill="#7bc950"/>' +
      '<path class="fill" d="M300,30 C300,120 300,310 300,400 C360,310 360,120 300,30 Z" fill="#4cc9f0"/>' +
      '<path class="fill" d="M300,30 C360,120 360,310 300,400 C427,310 427,120 300,30 Z" fill="#b388ff"/>' +
      '<path class="fill" d="M300,30 C427,120 427,310 300,400 A185,185 0 0 0 300,30 Z" fill="#ef476f"/>' +
      '<ellipse class="fill" cx="215" cy="140" rx="65" ry="30" fill="#ffffff" fill-opacity=".28" transform="rotate(-24 215 140)"/>' +
      '<ellipse class="fill" cx="300" cy="42" rx="40" ry="15" fill="#fff3d6"/></g>' +
      '<path class="ln init keep" d="M262,105 C252,190 258,300 285,360"/>' +
      '<path class="ln init keep" d="M338,105 C348,190 342,300 315,360"/>' +
      '<path class="ln donep" d="M300,30 C173,120 173,310 300,400"/>' +
      '<path class="ln donep" d="M300,30 C240,120 240,310 300,400"/>' +
      '<path class="ln donep" d="M300,30 C300,120 300,310 300,400"/>' +
      '<path class="ln donep" d="M300,30 C360,120 360,310 300,400"/>' +
      '<path class="ln donep" d="M300,30 C427,120 427,310 300,400"/></g>' +
      '<circle class="ln donep" cx="300" cy="215" r="185"/></g>' },
    { name:"солнце", say:"Солнце!",
      initDur:550, doneDur:340,
      svg:
      '<g class="fills"><g class="sunrays">' +
      '<path class="fill ln ray" d="M300,86 V52"/><path class="fill ln ray" d="M366,122 L390,98"/><path class="fill ln ray" d="M404,215 H438"/><path class="fill ln ray" d="M366,308 L390,332"/><path class="fill ln ray" d="M300,344 V378"/><path class="fill ln ray" d="M234,308 L210,332"/><path class="fill ln ray" d="M196,215 H162"/><path class="fill ln ray" d="M234,122 L210,98"/></g>' +
      '<circle class="fill" cx="300" cy="215" r="95" fill="#ffd166"/><circle class="fill" cx="258" cy="238" r="13" fill="#ff8fa3" fill-opacity=".8"/><circle class="fill" cx="342" cy="238" r="13" fill="#ff8fa3" fill-opacity=".8"/>' +
      '<circle class="fill" cx="272" cy="205" r="8" fill="#5b4128"/><circle class="fill" cx="328" cy="205" r="8" fill="#5b4128"/></g>' +
      '<path class="ln init keep" d="M255,242 Q300,278 345,242"/>' +
      '<path class="ln init keep" d="M242,140 A95,95 0 0 1 358,140"/>' +
      '<circle class="ln donep" cx="300" cy="215" r="95"/>' +
      '<path class="ln donep" d="M255,242 Q300,278 345,242"/>' },
    { name:"машина", say:"Машина!",
      initDur:550, doneDur:340,
      svg:
      '<g class="carAll"><g class="fills">' +
      '<path class="fill" d="M150,285 L152,242 Q160,214 212,208 L266,160 Q282,144 312,144 L368,144 Q400,144 422,176 L452,210 Q476,222 479,250 L479,285 Z" fill="#ef476f"/>' +
      '<path class="fill" d="M286,164 L312,164 L312,202 L262,202 Z" fill="#bde0fe"/><path class="fill" d="M326,164 L366,164 Q388,164 400,184 L412,202 L326,202 Z" fill="#bde0fe"/>' +
      '<g class="wheel"><circle class="fill" cx="225" cy="292" r="33" fill="#3d3d3d"/><path class="fill" d="M225,262 V322 M195,292 H255" stroke="#ffd166" stroke-width="8" stroke-linecap="round" fill="none"/><circle class="fill" cx="225" cy="292" r="11" fill="#ffd166"/></g>' +
      '<g class="wheel"><circle class="fill" cx="392" cy="292" r="33" fill="#3d3d3d"/><path class="fill" d="M392,262 V322 M362,292 H422" stroke="#ffd166" stroke-width="8" stroke-linecap="round" fill="none"/><circle class="fill" cx="392" cy="292" r="11" fill="#ffd166"/></g>' +
      '</g>' +
      '<path class="ln init keep" d="M150,285 L152,242 Q160,214 212,208"/>' +
      '<path class="ln init keep" d="M192,292 A33,33 0 0 1 258,292"/>' +
      '<path class="ln donep" d="M150,285 L152,242 Q160,214 212,208 L266,160 Q282,144 312,144 L368,144 Q400,144 422,176 L452,210 Q476,222 479,250 L479,285"/>' +
      '<path class="ln donep" d="M286,164 L312,164 L312,202 L262,202 Z"/><path class="ln donep" d="M326,164 L366,164 Q388,164 400,184 L412,202 L326,202 Z"/>' +
      '<circle class="ln donep" cx="225" cy="292" r="33"/><circle class="ln donep" cx="392" cy="292" r="33"/>' +
      '<path class="ln donep" d="M105,338 H505"/></g>' },
    { name:"рыбка", say:"Рыбка!",
      initDur:550, doneDur:340,
      svg:
      '<g class="fishAll"><g class="fills">' +
      '<path class="fill" d="M165,215 C230,150 330,145 402,205 C340,272 235,278 165,215 Z" fill="#4cc9f0"/>' +
      '<path class="fill" d="M275,170 C292,118 342,114 362,154 C332,146 300,152 275,170 Z" fill="#ffd166"/>' +
      '<ellipse class="fill" cx="285" cy="242" rx="68" ry="26" fill="#caf0f8" fill-opacity=".85" transform="rotate(-8 285 242)"/>' +
      '<circle class="fill" cx="218" cy="204" r="11" fill="#ffffff"/><circle class="fill" cx="218" cy="204" r="5.5" fill="#333333"/></g>' +
      '<g class="tail"><path class="fill" d="M398,202 L462,142 C478,194 478,242 462,292 Z" fill="#4361ee"/>' +
      '<path class="ln donep" d="M398,202 L462,142 C478,194 478,242 462,292 Z"/></g>' +
      '<path class="ln init keep" d="M165,215 C230,150 330,145 402,205"/>' +
      '<path class="ln init keep" d="M258,176 C242,206 242,232 258,262"/>' +
      '<path class="ln donep" d="M165,215 C230,150 330,145 402,205 C340,272 235,278 165,215 Z"/>' +
      '<path class="ln donep" d="M275,170 C292,118 342,114 362,154 C332,146 300,152 275,170 Z"/>' +
      '<path class="ln donep" d="M258,176 C242,206 242,232 258,262"/></g>' },
    { name:"цветок", say:"Цветок!",
      initDur:550, doneDur:340,
      svg:
      '<g class="flowerAll"><g class="fills">' +
      '<path class="fill" d="M292,175 L308,175 L304,360 L296,360 Z" fill="#7bc950"/>' +
      '<ellipse class="fill" cx="255" cy="285" rx="42" ry="20" fill="#7bc950" transform="rotate(-30 255 285)"/>' +
      '<ellipse class="fill" cx="345" cy="315" rx="36" ry="17" fill="#7bc950" transform="rotate(30 345 315)"/>' +
      '<circle class="fill" cx="300" cy="88" r="34" fill="#ff8fa3"/>' +
      '<circle class="fill" cx="359" cy="131" r="34" fill="#ff8fa3"/>' +
      '<circle class="fill" cx="336" cy="200" r="34" fill="#ff8fa3"/>' +
      '<circle class="fill" cx="264" cy="200" r="34" fill="#ff8fa3"/>' +
      '<circle class="fill" cx="241" cy="131" r="34" fill="#ff8fa3"/></g>' +
      '<path class="ln init keep" d="M292,175 L296,360"/>' +
      '<path class="ln init keep" d="M308,175 L304,360"/>' +
      '<path class="ln donep" d="M292,175 L308,175 L304,360 L296,360 Z"/>' +
      '<ellipse class="ln donep" cx="255" cy="285" rx="42" ry="20" transform="rotate(-30 255 285)"/>' +
      '<ellipse class="ln donep" cx="345" cy="315" rx="36" ry="17" transform="rotate(30 345 315)"/>' +
      '<circle class="ln donep" cx="300" cy="88" r="34"/>' +
      '<circle class="ln donep" cx="359" cy="131" r="34"/>' +
      '<circle class="ln donep" cx="336" cy="200" r="34"/>' +
      '<circle class="ln donep" cx="264" cy="200" r="34"/>' +
      '<circle class="ln donep" cx="241" cy="131" r="34"/>' +
      '<circle class="fill" cx="300" cy="150" r="30" fill="#ffb703"/>' +
      '<circle class="ln donep" cx="300" cy="150" r="30"/></g>' },
    { name:"яблоко", say:"Яблоко!",
      initDur:550, doneDur:340,
      svg:
      '<g class="appleAll"><g class="fills">' +
      '<path class="fill" d="M300,150 C280,120 230,115 205,145 C175,180 185,250 225,300 C255,335 285,345 300,335 C315,345 345,335 375,300 C415,250 425,180 395,145 C370,115 320,120 300,150 Z" fill="#ef476f"/>' +
      '<ellipse class="fill" cx="335" cy="105" rx="38" ry="18" fill="#7bc950" transform="rotate(-25 335 105)"/>' +
      '<path class="fill" d="M295,150 L305,150 L310,105 L300,105 Z" fill="#8a5a33"/>' +
      '<ellipse class="fill" cx="245" cy="210" rx="28" ry="45" fill="#ffffff" fill-opacity=".3" transform="rotate(15 245 210)"/></g>' +
      '<path class="ln init keep" d="M205,145 C175,180 185,250 225,300"/>' +
      '<path class="ln init keep" d="M295,150 L305,150 L310,105 L300,105 Z"/>' +
      '<path class="ln donep" d="M300,150 C280,120 230,115 205,145 C175,180 185,250 225,300 C255,335 285,345 300,335 C315,345 345,335 375,300 C415,250 425,180 395,145 C370,115 320,120 300,150"/>' +
      '<ellipse class="ln donep" cx="335" cy="105" rx="38" ry="18" transform="rotate(-25 335 105)"/>' +
      '<path class="ln donep" d="M295,150 L305,150 L310,105 L300,105 Z"/></g>' },
    { name:"бабочка", say:"Бабочка!",
      initDur:550, doneDur:340,
      svg:
      '<g class="butterflyAll"><g class="fills">' +
      '<g class="wingL"><ellipse class="fill" cx="235" cy="165" rx="80" ry="50" fill="#ff9f1c" transform="rotate(-28 235 165)"/><ellipse class="fill" cx="250" cy="260" rx="64" ry="44" fill="#ef476f" transform="rotate(28 250 260)"/><circle class="fill" cx="212" cy="150" r="12" fill="#ffffff" fill-opacity=".9"/><circle class="fill" cx="238" cy="258" r="9" fill="#ffffff" fill-opacity=".9"/></g>' +
      '<g class="wingR"><ellipse class="fill" cx="365" cy="165" rx="80" ry="50" fill="#ff9f1c" transform="rotate(28 365 165)"/><ellipse class="fill" cx="350" cy="260" rx="64" ry="44" fill="#ef476f" transform="rotate(-28 350 260)"/><circle class="fill" cx="388" cy="150" r="12" fill="#ffffff" fill-opacity=".9"/><circle class="fill" cx="362" cy="258" r="9" fill="#ffffff" fill-opacity=".9"/></g>' +
      '<ellipse class="fill" cx="300" cy="215" rx="15" ry="58" fill="#5b4128"/><circle class="fill" cx="300" cy="140" r="19" fill="#5b4128"/>' +
      '<circle class="fill" cx="248" cy="82" r="6" fill="#5b4128"/><circle class="fill" cx="352" cy="82" r="6" fill="#5b4128"/></g>' +
      '<path class="ln init keep" d="M175,145 C200,115 260,110 295,150"/>' +
      '<path class="ln init keep" d="M320,290 C355,305 395,295 405,260"/>' +
      '<g class="wingL"><ellipse class="ln donep" cx="235" cy="165" rx="80" ry="50" transform="rotate(-28 235 165)"/><ellipse class="ln donep" cx="250" cy="260" rx="64" ry="44" transform="rotate(28 250 260)"/></g>' +
      '<g class="wingR"><ellipse class="ln donep" cx="365" cy="165" rx="80" ry="50" transform="rotate(28 365 165)"/><ellipse class="ln donep" cx="350" cy="260" rx="64" ry="44" transform="rotate(-28 350 260)"/></g>' +
      '<ellipse class="ln donep" cx="300" cy="215" rx="15" ry="58"/><circle class="ln donep" cx="300" cy="140" r="19"/>' +
      '<path class="ln donep" d="M292,128 C275,100 258,88 248,84"/><path class="ln donep" d="M308,128 C325,100 342,88 352,84"/></g>' },
    { name:"самолётик", say:"Самолётик!",
      initDur:550, doneDur:340,
      svg:
      '<g class="planeAll"><g class="fills">' +
      '<path class="fill" d="M150,222 C150,178 166,148 198,134 L240,148 C228,176 222,202 228,220 Z" fill="#ef476f"/>' +
      '<path class="fill" d="M142,244 C158,266 186,274 208,268 L202,248 Z" fill="#ef476f"/>' +
      '<path class="fill" d="M125,235 C160,205 260,190 360,195 C420,198 465,210 478,228 C465,248 420,262 355,268 C260,277 165,262 125,235 Z" fill="#4cc9f0"/>' +
      '<path class="fill" d="M285,252 L355,256 L398,322 L332,324 Z" fill="#ef476f"/>' +
      '<circle class="fill" cx="332" cy="219" r="11" fill="#bde0fe"/><circle class="fill" cx="368" cy="222" r="11" fill="#bde0fe"/><circle class="fill" cx="404" cy="226" r="10" fill="#bde0fe"/></g>' +
      '<path class="ln init keep" d="M125,235 C160,205 260,190 360,195"/>' +
      '<path class="ln init keep" d="M150,222 C150,178 166,148 198,134"/>' +
      '<path class="ln donep" d="M125,235 C160,205 260,190 360,195 C420,198 465,210 478,228 C465,248 420,262 355,268 C260,277 165,262 125,235 Z"/>' +
      '<path class="ln donep" d="M150,222 C150,178 166,148 198,134 L240,148 C228,176 222,202 228,220 Z"/>' +
      '<path class="ln donep" d="M285,252 L355,256 L398,322 L332,324 Z"/>' +
      '<circle class="ln donep" cx="332" cy="219" r="11"/><circle class="ln donep" cx="368" cy="222" r="11"/><circle class="ln donep" cx="404" cy="226" r="10"/>' +
      '<path class="ln donep" d="M142,244 C158,266 186,274 208,268 L202,248 Z"/></g>' },
    { name:"шарик", say:"Шарик!",
      initDur:550, doneDur:340,
      svg:
      '<g class="balloonAll"><g class="fills">' +
      '<ellipse class="fill" cx="300" cy="185" rx="105" ry="125" fill="#ef476f"/>' +
      '<ellipse class="fill" cx="260" cy="140" rx="30" ry="48" fill="#ffffff" fill-opacity=".32" transform="rotate(-18 260 140)"/>' +
      '<path class="fill" d="M288,305 L312,305 L300,325 Z" fill="#d6336c"/></g>' +
      '<path class="ln init keep" d="M300,60 C230,90 195,140 205,210"/>' +
      '<path class="ln init keep" d="M300,325 C280,355 320,375 300,405"/>' +
      '<ellipse class="ln donep" cx="300" cy="185" rx="105" ry="125"/>' +
      '<path class="ln donep" d="M288,305 L312,305 L300,325 Z"/>' +
      '<path class="ln donep" d="M300,325 C280,355 320,375 300,405"/></g>' }
  ],
  containers:[
    {type:"jar", itemName:"мяч", say:"Мяч!", img:"assets/pervye_slova/ps2_ball.webp", alive:"aliveBall"},
    {type:"bag", itemName:"кошка", say:"Кошка!", img:"assets/an_cat.png", alive:"aliveHop"},
    {type:"gift", itemName:"собачка", say:"Собачка!", img:"assets/an_dog.png", alive:"aliveHop"},
    {type:"jar", itemName:"яблоко", say:"Яблоко!", img:"assets/lib/food_apple.webp", alive:"aliveHop"},
    {type:"bag", itemName:"машинка", say:"Машинка!", img:"assets/lib/car.webp", alive:"aliveHop"},
    {type:"gift", itemName:"бабочка", say:"Бабочка!", img:"assets/lib/tell_butterfly.webp", alive:"aliveHop"},
    {type:"jar", itemName:"зайчик", say:"Зайчик!", img:"assets/oy_smotri/rabbit_hop_1.webp", alive:"aliveHop"},
    {type:"bag", itemName:"цветок", say:"Цветок!", img:"assets/lib/var_flower.webp", alive:"aliveHop"}
  ],
  demoCont:{type:"bag",itemName:"уточка",say:"Уточка!",img:"assets/an_duck.png",alive:"aliveHop"}
};
