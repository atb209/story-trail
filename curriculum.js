/* Story Trail curriculum data.
   Scope and sequence follows the research summarised in the Grown-ups area:
   sound awareness -> letter sounds -> systematic phonics (simple to complex) ->
   fluency -> word parts, vocabulary and comprehension.
   Everything here is plain data so it can be edited or moved to another host later. */
(function (root) {
  const RR = (root.RR = root.RR || {});
  const C = (RR.CURR = {});

  /* ---------- Letters: keyword picture + a speakable version of the sound ---------- */
  C.letters = {
    a: { key: "apple", emoji: "🍎", say: "aah" },
    b: { key: "ball", emoji: "⚾", say: "buh" },
    c: { key: "cat", emoji: "🐱", say: "kuh" },
    d: { key: "drum", emoji: "🥁", say: "duh" },
    e: { key: "egg", emoji: "🥚", say: "eh" },
    f: { key: "flower", emoji: "🌸", say: "fff" },
    g: { key: "goat", emoji: "🐐", say: "guh" },
    h: { key: "horse", emoji: "🐴", say: "huh" },
    i: { key: "insect", emoji: "🐛", say: "ih" },
    j: { key: "juice", emoji: "🧃", say: "juh" },
    k: { key: "key", emoji: "🔑", say: "kuh" },
    l: { key: "lollipop", emoji: "🍭", say: "lll" },
    m: { key: "mountain", emoji: "⛰️", say: "mmm" },
    n: { key: "net", emoji: "🥅", say: "nnn" },
    o: { key: "octopus", emoji: "🐙", say: "ah" },
    p: { key: "pan", emoji: "🍳", say: "puh" },
    q: { key: "queen", emoji: "👸", say: "kwuh" },
    r: { key: "rose", emoji: "🌹", say: "rrr" },
    s: { key: "snake", emoji: "🐍", say: "sss" },
    t: { key: "tower", emoji: "🗼", say: "tuh" },
    u: { key: "umbrella", emoji: "☂️", say: "uh" },
    v: { key: "vase", emoji: "🏺", say: "vvv" },
    w: { key: "wave", emoji: "🌊", say: "wuh" },
    x: { key: "box", emoji: "🎁", say: "", end: true },
    y: { key: "yarn", emoji: "🧶", say: "yuh" },
    z: { key: "zebra", emoji: "🦓", say: "zzz" },
  };
  C.letterOrder = "satpinmdgockeurhbfljvwxyzq".split("");
  /* The key words match the Letter Friends pictures (letterart.js): the letter's shape is the picture. */

  /* Words that sound exactly alike (from the CMU pronouncing dictionary, most common spelling first).
     Speech-to-text has to pick one spelling; a reader who says "eye" for "I" has read it right. */
  C.soundAlikes = "to two too tu tue|and und|a uh uhh|in inn|i eye ai aye|for four fore|you yu yoo yew ewe yue|be bee bea|are ar|he hee|not knot|by buy bye bi bae|but butt|my mai|or ore orr oar|we wee wii|an ann anne ahn|so sew|me mi mea mee|one won|can kan|will wil|when wen|more mor|do due du doo dew deux|no know noe|who hu hoo hou|their there|her hur|which witch wich|been bin|would wood|she xi shi shih|new knew nu gnu|how howe hao|some sum|our hour|good goode|him hymn|see sea si sci sie|back bak|go gogh|way weigh wei whey wy|very vary|where wear ware|may mae mei|here hear|right write wright rite|day dae dey|why wai wye|made maid|say se|great grate|through threw thru|while weil|man mann|home holm|use yous|come cum|part parte|find fined|high hi hye hy|old olde|house haus|mr mister|might mite|please pleas|city citi|days daze|lot lat lotte lott|night knight nite|few phew|real reel|done dunn dun dunne donne|week weak|point pointe|read red redd|mean mein|tell tel|seen scene|white wight whyte|far farr|side sighed syed|though tho|try tri|less les|party parti|war wore wor|whole hole|car carr|per pur purr|story storey|course coarse|least leased|able abel|oh owe au ow ohh aux eau|young yung|court ct|guys guise|mind mined|coming cumming|hours ours|pay pei|win wynn winn wynne|john jon|air heir err ere eyre|york yorke|past passed|cause coz|series ceres|wait weight waite|light lite|low lo lowe|morning mourning|whether weather|check czech cheque|heart hart|ready reddy|son sun|street st|heard herd hurd|meet meat|program programme|board bored|dr drive|main maine mane mayne|road rode rhode rowed|seems seams|de di dee dea|fine fein|price pryce|re ray rey rae rea wray|miss mis|site sight cite|co ko koh coe|eyes ais eis|june joon|died dyed|lead led|share cher|center centre|hold holed|rights writes rites|star starr|view vue|break brake|higher hire|sorry sari|king qing|park parc parke|press presse|role roll|sent cent scent|bill bil|cool kool|ok okay|blue blew bleu|green greene|size sighs|step steppe|forward foreword|hey hay|key ki qui qi quay kee|mom mam|page paige|add ad|born borne bourne|damn dam|council counsel|hair hare herr|lose luiz loos|michael micheal|pick pic|seem seam|sign sine|daily daly daley|die dye dai|knows nose|sir sur|waiting weighting|ways weighs|mark marc|ten tenn|build billed|piece peace|straight strait|wall wal|wrote rote|allowed aloud|boys boyz|february feb|pain payne paine pane|paul pol|rock roc|eight ate|sales sails|addition edition|anti ante auntie|beat beet|brown browne|cross krause|miles myles|fair fare faire|feet feat|kid kidd|sale sail salle|welcome wellcome|sell cell sel cel|favorite favourite|gun gunn|pre prix|bar barr|floor flor|defense defence|none nun nunn|band banned|beach beech|cash cache|lack lac|senior sr|sunday sundae|bought baht|choose chews|color colour|finish finnish|grand grande|sweet suite|caught cot|gay gaye gai|shown shone|trip tripp|male mail|mrs missus|block bloc bloch|holy wholly|peter pieter|sick sic|theory thierry|william wm|foot foote|hall haul|mass masse|coffee coffey|mobile mobil|prior pryor|lie ly lai|raised razed|bus buss|fourth forth|missed mist|realize realise|tom thom|louis lewis|rose rows|chris kris criss cris|ring wring|soul sole seoul|waste waist|wild wilde|cast caste|handle handel|till til|cat kat|joe jo|mary marry merry|birth berth|dear deer deere|inc ink|labor labour|tough tuff|boss bos|aid aide ade|cells sells|frank franc franck|raise rays res|breaking braking|henry henri|sites sights cites|web webb|wine whine|bay bey|core corps cor|guard garde|lee li leigh lea|lies lise|port porte|shoot chute|tea te ti tee|britain britton briton|harry hairy|ill il|links lynx|pair pear pare|plane plain|scott scot|sky skye|bear bare baer|rain reign rein|steel steal steele|vice vise|crew crewe|forest forrest|profit prophet|behavior behaviour|ben benn|homes holmes|honor honour|tech tec tek|flow flo|hero hiro|loan lone|taught taut|grown groan|pool poole|route root|ya ja yah|discuss discus|fox foxx|max macs maxx|pack pac pak|cook cooke|focused focussed|korea correa|leads leeds|taylor tailor|fill phil fil|lay lei ley|phase faze|tony toni|ah ahh awe|bird byrd|dying dyeing|ma mah|mode mowed|neck nec|cream creme|jim gym|mayor mayer|minor miner|wave waive|draft draught|seek sikh|bomb bom balm|row ro roe rowe roh rho|wales whales|bell belle bel|nick nic nik|realized realised|sees seas seize|favor favour favre|guest guessed|ha hah|lane ln lain laine|weekly weakly|combat kombat|el elle ell|premier premiere|ve vee|jr junior|manner manor|matt mat matte|roads rhodes|calm com comm|dumb dum|hide hyde|sing singh|burn byrne bern berne|peak peek pique|pounds lbs|raw ra rah|sydney sidney|edward eduard|joseph josef|license licence|pilot pilate|principal principle|recognize recognise|recognized recognised|theatre theater|aim ame aime|lock locke loch lok|tie thai ty tai pty|bread bred|miller millar|neighborhood neighbourhood|sons suns|stephen steven|bush busch|coal cole kohl kol|eric erik erich erick|kong cong|marks marx marques|rough ruff|earn urn|grey gray|sarah sara serra|sharp sharpe|brian bryan|fishing phishing|gate gait|lesson lessen|mount mt|nights knights|tied tide|breaks brakes|cats katz|colors colours|loose luce|tons tonnes|alan allen allan|jeff geoff|luke luc|mac mack mak|refer rougher|rome roam|jimmy jimi jimmie|kelly kelley kelli|mini minnie|muscle mussel|roles rolls|andy andi|charlie charley|centers centres|flower flour|jane jayne|min minh|na nah naw|op opp|principles principals|suck suk|colonel kernel|deck dec|dies dyes|columbia colombia|crystal krystal|dean deen deane|pray prey|thrown throne|keys keyes|medal meddle|roger rodger|adds ads|clark clarke|grass gras|jay jae|mill mil mille|mo moe mow mau|pen penn penh|styles stiles|matthew mathieu mathew|seed cede|sin sinn syn|sword soared|tongue tung|wayne wane|anderson andersen andersson|cd seedy|cents scents|coat cote|doc dock|fate fait|gene jean jeanne|meets meats|cant kant|heroes heros|johnny johnnie gianni|ought ot|poll pole|rob robb|wolf wolfe wolff woolf|kate cate|roots routes|tail tale|aug auguste|billy billie|gen jen jenn|knee ne ni nee nie|parks parkes|robin robben|russell russel|shake shaikh|del dell delle|eve yves|pound lb|rick ric|ali ollie olly|bite byte|checks cheques czechs|jonathan jonathon|lawrence laurence|oscar oskar|packed pact|praise prays|sean shawn shaun|sec cech|bow bao|craft kraft|hillary hilary|clay klay|delhi deli|dialogue dialog|jet jett|loop lupe|mall mol maul|overseas oversees|ton tonne|con khan conn kahn kohn|dual duel|greece grease|judgment judgement|moore moor|fits fitz|murray marie|pit pitt|traveling travelling|tune toon|barry barrie|bold bowled|borders boarders|fi phi fae|jerry gerry|oral aural|waited weighted|worn warn warne|yea yay|adams addams|aids aides|alpha alfa|gains gaines|inquiry enquiry|lion lyon|mercy merci|reads reeds|roy roi|stewart stuart|wells welles|ye yi yee|burns byrnes|carl karl|er ur|mama momma mamma|marshall martial marshal|mitchell michal|naval navel|neighbors neighbours|picks pix|shoe shu hsu shoo|terry terri teri|aaron aron|cock kok|greg gregg|serial cereal|bearing baring bering|beats beets|bobby bobbi bobbie|cancelled canceled|cruise cruz crews|ho hoe hoh|leaf leif|perry parry|slight sleight|sue su soo sioux|aims ames|arc ark|douglas douglass|duck duc|males mails|meters metres|rolled roald|sink sync|souls soles|swiss suisse|amy aimee|laser lazar|wrap rap|bucks bucs|colored coloured|corn korn|humor humour|insight incite|mar maher marr|pie pi|ram rahm|ceiling sealing|earl earle|lions lyons|victor viktor|von vaughan vaughn|wa wah|apologize apologise|ash ashe|aunt ant|buyers byers|flew flu flue|michelle michel michele|neil neal kneel neill neale|planes plains|harbor harbour|par parr|rachel rachael|stake steak|welsh welch|blank blanc|cow cao|eddie eddy edie|genes jeans|horn horne|lean lien|muscles mussels|pearl perl|peer pier|pile pyle|stairs stares|zoo xu|breach breech|disc disk|eaten eaton eton|guilt gilt|keen keane keene kean|mere mir|pittsburgh pittsburg|seeks sikhs|sterling stirling|um umm|ham hamm|heal heel|juan wan|pete peat|sri shri|canon cannon|freeze frees frieze|hmm hm hmmm|neighbor neighbour|noon noone|pairs pears|sergeant sgt sargent|cam kam|dennis denis|honored honoured|polls poles|pose pows|pour por pore|tales tails|dairy derry|karen karan|leak leek|marcus markus|meter metre|rogers rodgers|todd tod|vi vie|bud budd|fairy ferry|hughes hues|lords lourdes|pale pail|throws throes|wears wares|burger berger|hostile hostel|lucy lucie|penny penney|petty petit|reed reid|sunny sonny|toe tow|bailey bayley baillie|chile chili chilly|demon daemon|doll dahl dol|fiber fibre|heels heals|linda lynda|traveled travelled|alter altar|brass bras|dylan dillon|foul fowl|graph graf graff|hack haq|hannah hanna hana|symbols cymbals|blonde blond|brooks brookes|jesse jessie|cease cece|chapel chappell|differ defer|fur fir fer|harold herald|kenny kenney|nicholas nicolas|pill pil|socks sox|tires tyres|bizarre bazaar|carol carroll carole|doug dug|fisher fischer fissure|gauge gage|helmet helmut|lamb lam|peers piers|rider ryder|stakes steaks|advisor adviser|bail bale|cal kal|derek derrick|hugh hue|liquor liqueur|oz ahs|rumors rumours|salmon salman|seller cellar|sheer shear|bo beau boe|coup ku coo qu koo|indie indy|mc mick mic|pause paws|protesters protestors|clause claws claus|julian julien|praying preying|sore soar sor|stevens stephens|bean bein bien|cart carte|claire clare clair|cord chord|jin gin|lauren loren|wade weighed|whale wail|armor armour|berry bury barre|clan klan|glenn glen|jackie jacky|po poe|thorough thoreau|bees bes|canvas canvass|chen chien|eyed eid ide|katie katy|pee pea|rapper wrapper|wit whit witt|wreck rec|chi kai cai|frederick frederic|kane cane cain caine kaine|lily lilly lili lillie|purse pers|sigh psi cy sai sy|tracked tract|barnes barns|citing sighting|cox cocks|gum gmbh|idol idle|lou lu lieu loo lew|modeling modelling|packs pax pacs|alot allot|berkeley berkley|bloom blum|bore boar boer|descent dissent|es ess|han hon hahn|kay kaye|leicester lester|miners minors|neighborhoods neighbourhoods|noah noaa|pierce pearce peirce|sensors censors|betty bette|hail hale|heroin heroine|ins inns|marco marko|randy randi|sensor censor|aerial ariel|catalog catalogue|labeled labelled|mitch mich|mod maude maud|paste paced|ricky rickie|sack sac|stare stair|eva ava|fe fay faye fey|gosh ghosh|jeffrey geoffrey|lad ladd|leslie lesley|ng eng|riley reilly|shepherd shepard sheppard|striker stryker|tory tori torrey|allah alla|behaviors behaviours|fry frye|hawks hawkes|jenny jennie jenni|ji gee je jee|lacks lax|monroe munro|moss mos|rex wrecks|touring turing|willie willy|abbey abby abbie|baron barren barron|beatles beetles|bt beatty beattie|fu foo|kurt curt|lil lille|alley allie alli|beverly beverley|burke bourke|gem jem|hayes haze hays|jew ju jus joo|maya maia|molly mali mollie|neighboring neighbouring|pros prose|theaters theatres|woo wu whew whoo|breeze brees|brett bret|coral choral|dough doe doh|fulfill fulfil|lime lyme|lynn lin lynne lyn linn|mickey micky|mon moan|owed ode|sh shh|weights waits|aired erred|bait beit bate|bets betts|brighton brighten|halls hauls|kerry carrie carey cary kari carrey|lang lange|levy levee|mock mach|peterson petersen|grill grille|hut hutt|pains panes|que queue cue kew kyu|rains reigns reins|robbie robby|sellers cellars|swan swann|travelers travellers|vic vick|boil boyle|borough burrow boro|cone cohn|diane dianne|isle aisle|licenses licences|newman neumann|christina cristina kristina|fraser frazer|infinity infiniti|nap knapp|nickel nicol|surge serge|tracy tracey|whoa wo woe|barber barbour|flee flea|hawk hawke|honorable honourable|lindsay lindsey|shah sha|stephanie stefani|venus venous|boeing bowing|caesar cesar|cans cannes|crow crowe cro|madame madam|marion marian|natalie nathalie|predominantly predominately|tick tic|wines whines|axe ax|bites bytes|counselor counsellor councilor|elliott elliot eliot|judy judi|phillip philipp|abbott abbot|finn fin|kits kitts|paired pared|sims simms|tenant tennant|whiskey whisky|coleman colman|connor conner|hairs hares|matthews mathews|mcdonald macdonald|mold mould|ou ooh oooh|recognizing recognising|vein vain vane|brooke brook|claude clawed|freddie freddy|gardner gardiner|pots potts|zach zack zak|bowls bowles|knox knocks|paypal papal|realizes realises|summers somers|tray trey tre|bella bela|chased chaste|eli ely|favors favours|palette palate pallet|rainy rainey|sofia sophia|tumblr tumbler|analog analogue|chang chiang|coil coyle|dis diss|dixon dickson|hose hoes|magnet magnate|myers meyers|pearson pierson|rumor rumour|schmidt schmitt|ants aunts|pits pitts|raining reigning|razor raiser|realization realisation|steals steels|tate tait|barred bard|beck bec|bon bonn|boulder bolder|cyprus cypress|klein kline cline|oi oy|teresa theresa|tore tor torre|boulevard blvd|christie christy christi kristy|corey cory corrie|gays gaze|limb lim|porsche portia|ronnie rani ronny|blaze blaise|brendan brendon|chalk chock|flyers fliers|grim grimm|meyer meier myer|mu moo|mustard mustered|patterson paterson|ramsey ramsay|sewing sowing|titan tighten|troop troupe|archaeological archeological|chic sheikh sheik|gerard girard|mets metz|trustee trusty|benefited benefitted|carlton carleton|hal halle|kathy cathy|nikki nicky nicki niki|rafael raphael|randall randle|richie ritchie|sane seine|bonnie bonny|chew chu choo chou chiu|deutsche deutsch|healed heeled|hoffman hoffmann|knit nit|laps lapse|manly manley|perez peres|roland rowland|tara terre|veil vale vail valle|zoe zoey|booze boos|hague haig|herman hermann|kin qin|laurie lori lorry|maze maize mays|peas pease|signaling signalling|veto vito|births berths|cocoa coco koko|cozy cosy|fibers fibres|flare flair|kerr cur ker|knicks nicks nix nyx|nile niall|pedal peddle|poly polly|raf raff|russ rus|wig whig|advisors advisers|apologized apologised|carmen carmine|dicks dix|dow dao|edmund edmond|ella ela|gill gil|knots nots|noel noelle|philly filly|stationary stationery|ellie elie|esther ester|frankfurt frankfort|gale gail gayle gael|gorilla guerrilla guerilla|lena lina|mantle mantel|mohammad mohamed|rudy rudi|savannah savanna|sweets suites|ay ae|decks dex|dominic dominick|fares fairs|hansen hanson|moose mousse|rosie rosy|discs disks|duh dah|kendall kendal|mare mer|ness nes|osborne osborn|poke polk|sammy sami|sylvia silvia|weber webber|brit britt|browse brows|juliet juliette|mackenzie mckenzie|pas paz|sacks sachs sax|spec speck|tease tees teas|baba bubba|casts castes|cheryl sheryl|duct ducked|flyer flier|gina jena|gomez gomes|isles aisles|nichols nicholls nickels|patty patti|peyton payton|wrapping rapping|archaeology archeology|erie eerie|fueled fuelled|hobbies hobbes|hog hogg|isabel isabelle|kenyan kenyon|sid cid syd|traveler traveller|undo undue|wraps raps|discrete discreet|docks docs|endeavor endeavour|erica erika|lennon lenin|macmillan mcmillan|rue ru roux|stevenson stephenson|aires aries|diarrhea diarrhoea|kara cara|lore lor|plum plumb|deferred differed|dolly dali|dryer drier|hussein hussain|mcgregor macgregor|poo pu pooh|shelley shelly|sighted sited|sonia sonja|waved waived|bach bok bock|bryce brice|cues queues|franz frans|marvelous marvellous|waiver waver|aura ora|denim denham|encyclopedia encyclopaedia|horace horus|mast massed|nora norah|rye wry|tex techs|vita vitae|airs heirs ayres|bauer bower|brandy brandi|cas cass|foe pho|judgments judgements|merrill meryl|nico niko|rappers wrappers|tae tay|wiley wylie wily|bert burt|birch burch|bridal bridle|chords cords|cobb cob|damien damian|mckay mackay|overdue overdo|schwartz schwarz|axle axel|brag bragg|loot lute|murdoch murdock|odor odour oder|reese rhys reece|foreigner forerunner|francs franks|haley hayley hailey|kathryn katharine|lama llama|schultz schulz|stew stu|sunni suny|thorn thorne|yates yeats|concord concorde|fanny fannie|friedman freedman|halves haves|leah lia|sas sass|carlisle carlyle|jeez geez|plank planck|ren wren|adele adel|boon boone|donuts doughnuts|farrell ferrell|kramer cramer|mains mainz|marquis marquee|cannons canons|dani donnie donny|duly dooley|pow pao|roach roche|sloan sloane|chaplain chaplin|chow chao ciao|daryl darryl darrell|mead meade|mosquitoes mosquitos|mourn morn|nielsen neilson|shack shaq|sulfur sulphur|vivian vivienne vivien|whack wack|ascent assent|broom broome|decker dekker|hoc hock|coop coupe|emmanuel emanuel|genie jeannie|goo gu|maj madge|mustache moustache|pew pugh|populous populace|ricardo riccardo|stacey stacy|carlson karlsson|kimberly kimberley|oats oates|patton patten paton|pores pours|sherry cherie sherri|cocky khaki|huang hwang|malay melee|pinky pinkie|digs diggs|kale calle cale|luca luka|olsen olson|semen seaman seamen|shea shay chez|sow sao|tanya tania tonya|towed toad toed|zhou zhu|apologizing apologising|dyke dike|johann johan|mcgee magee|sizable sizeable|tack tak|totaled totalled|burr bur|cheney chaney|counselors counsellors|fins finns|itch ich|nero niro|plumber plummer|wheeled wield|braun brawn|dwayne duane|larson larsen larsson|learner lerner|mina mena|renee rene|slay sleigh|vicky vicki|whores hors|davey davy davie|deem diem|hendrix hendricks|lizzie lizzy|parlor parlour|teaming teeming|cali kali collie|doggy doggie|ethel ethyl|flickr flicker|mace mais|molten moulton|monterey monterrey|saline celine|smoky smokey|acknowledgement acknowledgment|benefiting benefitting|berg burg|margot margo|mellow melo|melon mellon|nye nigh|perish parrish|pharaoh farrow ferro|rowan rohan|cancelling canceling|donut doughnut|fairies ferries|gillian jillian|gunner gunnar|mcguire maguire|pious pius|rained reigned|beak baek|emery emory|gall gaul gaulle|haynes haines|lobe loeb|stony stoney|totaling totalling|xiao zhao|burrows boroughs|hangar hanger|louisa luisa|vu vous|eb ebb|fray frey|grizzly grisly|kaufman kauffman kaufmann|leveled levelled|macau macao|topography typography|comma kama|lacey lacy|lao lau lough|picket pickett|privatization privatisation|saver savor|sob saab|bane bain|coli kohli|germain jermaine|keynes canes|lillian lilian|whaling wailing|brood brewed|hawthorne hawthorn|leach leech|maddie maddy|premieres premiers|selena selina|sod saad|suede swayed|wigs whigs|belize bellies|centimeters centimetres|reuben ruben|rigs riggs|russo rousseau|spectre specter spector|susie suzy|whitaker whittaker|cochran cochrane|healy healey|hoard horde|lyndon linden|macarthur mcarthur|marino merino|mateo matteo|pollock pollack|proctor procter|frazier frasier|heinz hines|lineman linemen|boner boehner|brandt brant|doherty dougherty|harmon harman|horsemen horseman|leighton layton|macleod mcleod|marlon marlin|matty mattie|plow plough|scotty scottie|trot trott|ado adieu|airy ary|casper caspar|cereals serials|fireman firemen|gnome noam|judgmental judgemental|millie milly|opal opel|telly tele|terence terrence terrance|beale beal|jos joes|keel kiel|kruger krueger|lemme lemma|marcia marsha|molding moulding|peta pita|basque bask|bruise brews|castor caster|jody jodie jodi|karim kareem|lennox lenox|peking peaking peeking|ret rhett|saber sabre|sewn sown|callahan callaghan|coliseum colosseum|complimented complemented|hess hesse|juno juneau|shilling schilling|cortez cortes|emmett emmet|farah farrah|gabby gaby|kano cano|nelly nellie|ruse roos|tsar czar|zee ze zi xie|coles coals|depp dep|mucus mucous|racking wracking|actin acton|artie arty|dak dac|nell nel|pont ponte|hails hales|micah mica|wiz whiz|cipher cypher|gallup gallop|hartman hartmann|huff hough|marissa marisa|mcintosh macintosh|molds moulds|mori maury|alters altars|bree brie brea|fleas flees|maclean mcclain|mora maura|sous sues|hurst hearst hirst|mcpherson macpherson|signaled signalled|butte bute|fairer ferrer|guerrillas gorillas|pri pry|yoke yolk|ast assed|hoy hoi|leila lila|mathias matthias|ong aung|siegel seagull segal|tact tacked|coon kuhn|kwon kwan kuan|worshipping worshiping|anesthetic anaesthetic|erickson ericsson eriksen eriksson|finley finlay|flak flack|forrester forester|marlborough marlboro|ozzy ozzie|platt platte|pundit pandit|stow stowe|cato kato keto|leapt leaped|sinned sind|stubbs stubs|friar fryer|goody goodie|gough goff|millimeters millimetres|crock croc|gino geno|heywood haywood|marlowe marlow|merck merc|ria rhea|sores soars|bello belo bellow|cus cuss|graze grays|hagen hagan|jens gens|likeable likable|tranquility tranquillity|newbury newberry|oars ores|christophe christoph|furs firs|gull gul|looney loony|sill sil|clermont claremont|forgo forego|lira lire|mckinnon mackinnon|mosley moseley|nous noose|reinhardt rinehart|edmunds edmonds|jansen janssen|jeffries jefferies|lehmann layman|petri petrie|vinny vinnie|cul cull|inquirer enquirer|lustre luster|rhonda ronda|waverly waverley|ano anno|argyle argyll|sena senna|macfarlane mcfarlane|mcneil mcneill|saba sabah|astor aster|dickie dickey|mackey mackie|wreak reek|homme hom|plowed ploughed|schaefer shaffer|verne vern|babel babble|henchman henchmen|duggan dugan|gabriella gabriela|nader nadir|uma yuma|jamieson jamison|imposter impostor|irvin ervin|trisha tricia|mehdi medi|raheem rahim|burley burly|hakeem hakim|amphitheatre amphitheater|conned conde|krista christa|girlie gurley|souza sousa|addy addie|entre entree|moro mauro|sawed saud|glyn glynn|shanti shanty|arnaud arno";

  /* Words the Claude voice is known to say wrong, with a spelling it says right. Speech only:
     the screen always shows the real spelling. Grown-ups can add their own in the Grown-ups area. */
  C.sayAs = { mama: "momma", mamas: "mommas" };

  /* Sound-game lessons: what the skill is, two worked examples (one that fits, one that does not),
     and one to do together. Every spoken piece is a whole real word, because the voice cannot make
     part of a word cleanly. */
  C.paOrder = ["blend", "syll", "rhyme", "first"];
  C.morePics = { snow: "❄️", bow: "🎀", flower: "🌸", basket: "🧺", pop: "💥", butter: "🧈", fly: "🪰", water: "💧", melon: "🍈", straw: "🥤", berry: "🫐" };
  C.paLessons = {
    blend: {
      name: "putting words together", title: "Two small words make a big word",
      idea: "Two small words can go together and make one big word.",
      yes: [["rain", "bow", "rainbow"], ["cup", "cake", "cupcake"]],
      together: ["foot", "ball", "football"],
    },
    syll: {
      name: "clapping the beats in a word", title: "Words have beats",
      idea: "Words have beats. We can clap the beats in a word.",
      yes: [["cup", "cake", "cupcake"], ["cat"], ["rain", "bow", "rainbow"]],
      together: ["snow", "man", "snowman"],
    },
    rhyme: {
      name: "rhyming", title: "Rhyming words sound the same at the end",
      idea: "Rhyming words sound the same at the end.",
      yes: [["cat", "hat"], ["fox", "box"]], no: [["cat", "dog"]],
      together: { ask: "bee", right: "tree", wrong: "sock" },
    },
    first: {
      name: "first sounds", title: "Some words start the same way",
      idea: "Some words start the same way. Listen to the very start of each word.",
      yes: [["sun", "sock"], ["moon", "map"]], no: [["sun", "moon"]],
      together: { ask: "ball", right: "bus", wrong: "fish" },
    },
  };

  /* ---------- Picture words (emoji stand in for pictures) ---------- */
  C.pics = {
    cat: "🐱", hat: "🎩", bat: "🦇", rat: "🐀", dog: "🐶", frog: "🐸", sun: "☀️", pig: "🐷",
    pen: "🖊️", hen: "🐔", ten: "🔟", bed: "🛏️", sled: "🛷", bug: "🐛", fox: "🦊", box: "📦",
    sock: "🧦", clock: "🕐", lock: "🔒", duck: "🦆", truck: "🚚", bee: "🐝", tree: "🌳", key: "🔑",
    car: "🚗", star: "⭐", moon: "🌙", spoon: "🥄", fish: "🐟", dish: "🍽️", cake: "🎂", snake: "🐍",
    boat: "⛵", goat: "🐐", coat: "🧥", bear: "🐻", pear: "🍐", chair: "🪑", mouse: "🐭", house: "🏠",
    ring: "💍", king: "🤴", ball: "⚽", bell: "🔔", shell: "🐚", book: "📖", rain: "🌧️", train: "🚂",
    plane: "✈️", bone: "🦴", phone: "📱", cone: "🍦", nose: "👃", rose: "🌹", corn: "🌽", horn: "📯",
    van: "🚐", can: "🥫", man: "👨", pan: "🍳", map: "🗺️", cap: "🧢", cup: "🥤", ship: "🚢",
    sheep: "🐑", foot: "🦶", leaf: "🍃", hand: "✋", bus: "🚌", egg: "🥚", leg: "🦵", web: "🕸️",
    net: "🥅", nut: "🥜", pot: "🍲", bag: "🎒", flag: "🚩", crab: "🦀", drum: "🥁", snail: "🐌",
    whale: "🐳", pie: "🥧", tie: "👔", light: "💡", kite: "🪁", bike: "🚲", fork: "🍴", horse: "🐴",
    bird: "🐦", girl: "👧", shirt: "👕", turtle: "🐢", cow: "🐄", owl: "🦉", crown: "👑", cloud: "☁️",
    boy: "👦", toy: "🧸", apple: "🍎", banana: "🍌", pizza: "🍕", robot: "🤖", rocket: "🚀",
    rainbow: "🌈", butterfly: "🦋", elephant: "🐘", dinosaur: "🦕", cupcake: "🧁", football: "🏈",
    sunflower: "🌻", popcorn: "🍿", snowman: "⛄", basketball: "🏀", strawberry: "🍓",
    watermelon: "🍉", tomato: "🍅", potato: "🥔", carrot: "🥕", monkey: "🐵", tiger: "🐯",
    lion: "🦁", zebra: "🦓", penguin: "🐧", octopus: "🐙", umbrella: "☂️", guitar: "🎸",
    pencil: "✏️", cookie: "🍪", candy: "🍬", door: "🚪", milk: "🥛", lemon: "🍋", gift: "🎁",
    balloon: "🎈", shoe: "👟", queen: "👸", wolf: "🐺", rabbit: "🐰", shark: "🦈", dolphin: "🐬",
    spider: "🕷️", sandwich: "🥪", hamburger: "🍔", volcano: "🌋", violin: "🎻",     sand: "🏖️", bath: "🛁", soap: "🧼",
  };

  C.rhymes = [
    ["cat", "hat", "bat", "rat"], ["dog", "frog"], ["pen", "hen", "ten"], ["fox", "box"],
    ["clock", "lock", "sock"], ["duck", "truck"], ["bee", "tree", "key"], ["car", "star"],
    ["moon", "spoon"], ["fish", "dish"], ["cake", "snake"], ["boat", "goat", "coat"],
    ["bear", "pear", "chair"], ["mouse", "house"], ["ring", "king"], ["bell", "shell"],
    ["rain", "train", "plane"], ["bone", "phone", "cone"], ["nose", "rose"], ["corn", "horn"],
    ["van", "can", "man", "pan"], ["map", "cap"], ["pie", "tie"], ["light", "kite"],
    ["bed", "sled"], ["snail", "whale"], ["boy", "toy"], ["egg", "leg"],
  ];
  C.syllableWords = {
    cat: 1, dog: 1, fish: 1, moon: 1, star: 1, apple: 2, tiger: 2, robot: 2, pizza: 2, monkey: 2,
    zebra: 2, rabbit: 2, turtle: 2, cookie: 2, pencil: 2, rainbow: 2, cupcake: 2, popcorn: 2,
    penguin: 2, guitar: 2, rocket: 2, lemon: 2, spider: 2, dolphin: 2, balloon: 2, sandwich: 2,
    banana: 3, elephant: 3, dinosaur: 3, butterfly: 3, octopus: 3, umbrella: 3, strawberry: 3,
    tomato: 3, potato: 3, basketball: 3, sunflower: 3, hamburger: 3, volcano: 3, violin: 3,
    watermelon: 4,
  };
  /* How to say each beat of the clapping words, spelled for the voice (one entry per clap). */
  C.beats = {
    cat: ["cat"], dog: ["dog"], fish: ["fish"], moon: ["moon"], star: ["star"],
    apple: ["ap", "pull"], tiger: ["tie", "gur"], robot: ["roe", "bot"], pizza: ["peet", "suh"], monkey: ["mung", "key"],
    zebra: ["zee", "bruh"], rabbit: ["rab", "bit"], turtle: ["tur", "tull"], cookie: ["cook", "ee"], pencil: ["pen", "sill"],
    rainbow: ["rain", "bow"], cupcake: ["cup", "cake"], popcorn: ["pop", "corn"], penguin: ["pen", "gwin"], guitar: ["gih", "tar"],
    rocket: ["rock", "it"], lemon: ["lem", "un"], spider: ["spy", "der"], dolphin: ["doll", "fin"], balloon: ["buh", "loon"],
    sandwich: ["sand", "witch"], snowman: ["snow", "man"], butterfly: ["but", "er", "fly"], banana: ["buh", "nan", "uh"],
    elephant: ["el", "uh", "fent"], dinosaur: ["dye", "nuh", "sore"], octopus: ["ock", "tuh", "puss"], umbrella: ["um", "brell", "uh"],
    strawberry: ["straw", "bear", "ee"], tomato: ["tuh", "may", "toe"], potato: ["puh", "tay", "toe"], basketball: ["bass", "kit", "ball"],
    sunflower: ["sun", "flow", "er"], hamburger: ["ham", "bur", "gur"], volcano: ["vol", "kay", "no"], violin: ["vie", "oh", "lin"],
    watermelon: ["wah", "ter", "mel", "un"],
  };
  C.compounds = [
    ["rain", "bow", "rainbow"], ["cup", "cake", "cupcake"], ["pop", "corn", "popcorn"],
    ["snow", "man", "snowman"], ["sun", "flower", "sunflower"], ["foot", "ball", "football"],
    ["butter", "fly", "butterfly"], ["basket", "ball", "basketball"],
    ["water", "melon", "watermelon"], ["straw", "berry", "strawberry"],
  ];

  /* First names used in the built-in sentences. Speech recognition often mishears names,
     so a capitalised name is never counted as a reading error. */
  C.names = "pat pip nan nat tim kim sam dan tom ben bob meg gus rob ted jan jim max rex val liz jack rick nick bill jill tess russ beth seth chad josh fred fran stan brad greg hank frank jake kate dave mike rose luke pete eve steve bert mark carl kirk roy paul joy".split(" ");

  /* ---------- Heart words: high-frequency words with a part to learn by heart ---------- */
  C.heart = {
    I: "I", a: "a", the: "e", is: "s", his: "s", to: "o", he: "e", we: "e", was: "as",
    you: "ou", my: "y", said: "ai", go: "o", no: "o", so: "o", they: "ey", what: "a",
    are: "e", have: "e", do: "o", some: "o", come: "o", for: "or", want: "a", from: "o",
    one: "one", two: "wo", there: "ere", your: "our", could: "oul", would: "oul",
    again: "ai", people: "eo", friend: "ie", who: "wh", does: "oe", many: "a", were: "ere",
    their: "eir", work: "or", should: "oul", water: "a", once: "once", because: "au",
    thought: "ough", answer: "w", through: "ough", enough: "ough", laugh: "augh",
    beautiful: "eau", special: "ci", sure: "s", ocean: "ce", island: "s", science: "sc",
  };

  /* ---------- Phonics units, in teaching order ---------- */
  C.units = [
    {
      id: "u1", name: "First letters", sub: "s a t p i n", band: "Kindergarten", pattern: "cvc",
      letters: ["s", "a", "t", "p", "i", "n"],
      teach: "Today's letters are S, A, T, P, I, and N. We blend their sounds to read words like sat and pin.",
      words: ["sat", "pin", "tap", "sit", "pan", "nap", "tip", "tin", "pat", "pit", "sip", "tan", "at", "it", "in", "an"],
      extra: ["nip", "pip", "nan", "nat"],
      sight: ["I", "a", "the"],
      sentences: ["I sat.", "Pat sat.", "Pip sat in a pan.", "Tap it in.", "Nan sat in the pit.", "A pin in a tin.", "Pip, sit!"],
    },
    {
      id: "u2", name: "More letters", sub: "m d g o c k", band: "Kindergarten", pattern: "cvc",
      letters: ["m", "d", "g", "o", "c", "k"],
      teach: "New letters: M, D, G, O, C, and K. Now we can read words like dog, cat, and map.",
      words: ["mat", "map", "man", "mad", "mop", "dad", "dig", "dot", "dog", "did", "got", "cat", "cap", "can", "cot", "kid", "kit", "top", "pot", "not", "pig", "on", "mom", "and"],
      extra: ["am", "sam", "tim", "kim", "dan", "tom", "sad", "pad", "dim", "dip", "gap", "cop", "nod", "tag", "sag", "gas", "kin", "skin"],
      sight: ["is", "his", "to"],
      sentences: ["Sam and Dad dig.", "The pig is mad at Sam.", "Tim did a dip.", "A dog sat on a mat.", "The cat is in a cap.", "Dad got a map.", "Tim and Kim dig in the pit.", "Mom can pat the pig.", "Is the kid sad?", "Tom did not nap on the cot."],
    },
    {
      id: "u3", name: "More letters", sub: "e u r h b f l", band: "Kindergarten", pattern: "cvc",
      letters: ["e", "u", "r", "h", "b", "f", "l"],
      teach: "New letters: E, U, R, H, B, F, and L. Now we can read words like red, sun, and big.",
      words: ["red", "bed", "hen", "pen", "ten", "leg", "pet", "sun", "run", "bug", "hug", "cup", "bus", "nut", "hat", "hot", "big", "fan", "lip", "log", "rat", "mud"],
      extra: ["fed", "men", "let", "get", "net", "fun", "bun", "mug", "rug", "pup", "hut", "hop", "him", "had", "has", "hid", "bat", "bad", "fit", "fog", "fin", "lap", "lot", "lid", "ran", "rip", "rub", "tub", "but", "up", "us", "if", "ben", "bob", "meg", "gus", "rob", "ted", "led", "bit", "bag", "beg", "bet", "cub", "cut", "dug", "fat", "gum", "hit", "hum", "lit", "met", "pal", "peg", "rag", "rid", "set", "sub", "tug"],
      sight: ["he", "we", "was"],
      sentences: ["The red sun is up.", "A pet rat ran.", "Meg can run.", "The red hen sat on a bed.", "A bug hid in a mug.", "He was hot in the sun.", "We had fun on the bus.", "Ben fed his pup a nut.", "Run, big dog, run!", "Meg has ten pens in a cup.", "The rat ran up the log."],
    },
    {
      id: "u4", name: "Last letters", sub: "j v w x y z qu", band: "Kindergarten", pattern: "cvc",
      letters: ["j", "v", "w", "x", "y", "z", "q"],
      teach: "The last letters: J, V, W, X, Y, Z, and Q. Q always walks with U. Now we can read words like jam, fox, and quiz.",
      words: ["jam", "jet", "jog", "job", "van", "vet", "wet", "win", "web", "wig", "box", "fox", "six", "mix", "fix", "yes", "yet", "yum", "zip", "zap", "quit", "quiz"],
      extra: ["jug", "wag", "wax", "yak", "yam", "zig", "zag", "jan", "jim", "max", "rex", "val", "liz", "ox", "tax", "me", "be", "she", "wed", "win", "wit", "vat", "jab", "jot"],
      sight: ["you", "my", "said"],
      sentences: ["Jan got wet.", "A van can win.", "Jim had jam.", "The fox sat in a box.", "Six men got wet.", "Yes, you can win!", "My van is big.", "\"Zip it up,\" said Mom.", "Jan had jam on a bun.", "Max can fix the jet.", "You can not quit yet."],
    },
    {
      id: "u5", name: "Double letters", sub: "ck ff ll ss zz", band: "Kindergarten to Grade 1", pattern: "double",
      teach: "Two letters, one sound. C K together sound just like K, as in duck. Double letters like L L and S S make one sound, as in bell and miss.",
      words: ["duck", "sock", "rock", "kick", "pack", "neck", "luck", "back", "pick", "lock", "bell", "hill", "doll", "well", "tell", "fell", "will", "puff", "off", "miss", "kiss", "mess", "buzz", "fizz"],
      extra: ["jack", "rick", "nick", "bill", "jill", "tess", "russ", "sick", "lick", "tick", "tuck", "deck", "peck", "yell", "sell", "fill", "pill", "dull", "huff", "cuff", "boss", "toss", "pass", "less", "fuss", "jazz", "sack", "tack", "rack", "quack", "all", "ball", "call", "fall", "tall", "wall", "small"],
      sight: ["go", "no", "so"],
      sentences: ["The duck sat on a rock.", "Jack will kick it back.", "Tess fell off the hill.", "Bill has a sock on his neck!", "A big bug can buzz.", "Go pick up the mess.", "No, the doll is not in the pack.", "Jill will tell Russ to lock it."],
    },
    {
      id: "u6", name: "New sounds", sub: "sh ch th wh", band: "Kindergarten to Grade 1", pattern: "digraph",
      teach: "Some letters team up to make a brand new sound. S H, as in ship. C H, as in chip. T H, as in thin and that. W H, as in when.",
      words: ["ship", "shop", "shut", "fish", "dish", "wish", "rush", "shell", "chip", "chin", "chop", "chat", "much", "such", "rich", "thin", "that", "this", "them", "then", "with", "bath", "moth", "path", "when", "whip", "which"],
      extra: ["shed", "shot", "cash", "dash", "mash", "gush", "hush", "chick", "check", "chess", "chill", "thick", "thud", "math", "beth", "seth", "chad", "josh", "whiz", "shack", "shock", "than", "thus"],
      sight: ["they", "what", "are"],
      sentences: ["The fish is in a dish.", "This shop has chips.", "When will the ship get back?", "They had a bath.", "What is in that shell?", "Chad and Beth are with Mom.", "I wish I had a pet moth.", "Which path is the thin path?"],
    },
    {
      id: "u7", name: "Blends", sub: "st fr cl mp nd", band: "Kindergarten to Grade 1", pattern: "blends",
      teach: "In a blend, two letters sit side by side and you hear both sounds. Like S T in stop, and M P in jump.",
      words: ["stop", "spot", "step", "flag", "frog", "crab", "drum", "clap", "plan", "slip", "swim", "trip", "glad", "snap", "jump", "hand", "sand", "lamp", "nest", "milk", "help", "fast", "lost", "went"],
      extra: ["spin", "grab", "gift", "best", "just", "camp", "pond", "desk", "next", "fred", "fran", "stan", "brad", "greg", "club", "plug", "sled", "skip", "smell", "spill", "still", "stuck", "truck", "trick", "brick", "block", "clock", "black", "flat", "flip", "drop", "drip", "dress", "grass", "glass", "class", "cross", "end", "bend", "send", "band", "land", "stand", "wind", "must", "dust", "rest", "test", "west", "list", "mist", "soft", "left", "lift", "raft", "felt", "belt", "melt", "held", "self", "shelf", "lunch", "bench", "stamp", "stump", "plant", "print", "spent", "twin", "twig", "swam"],
      sight: ["have", "do", "some"],
      sentences: ["The frog can jump and swim.", "Stop and clap, Fred!", "I have a crab in the sand.", "Do not slip on the step.", "Fran lost a gift at camp.", "Some drums are fast.", "Stan went to help his dad.", "The lamp is on the desk next to the flag."],
    },
    {
      id: "u8", name: "Ring and pink", sub: "ng nk", band: "Grade 1", pattern: "ngnk",
      teach: "N G makes the sound at the end of ring. N K makes the sound at the end of pink.",
      words: ["ring", "sing", "king", "wing", "thing", "long", "song", "hang", "bang", "sang", "sink", "pink", "think", "wink", "bank", "thank", "junk", "trunk", "drink", "honk"],
      extra: ["bring", "swing", "sting", "spring", "strong", "lung", "hung", "rang", "gang", "link", "rink", "stink", "blink", "tank", "sank", "drank", "skunk", "bunk", "dunk", "hank", "frank"],
      sight: ["come", "for", "want", "from"],
      sentences: ["The king sang a long song.", "I think the sink is pink.", "Thank you for the drink.", "Come and sing with us.", "Hank has junk in his trunk.", "I want to swing.", "The skunk drank from the pond.", "Bring that thing to Frank."],
    },
    {
      id: "u9", name: "Magic e", sub: "a_e i_e", band: "Grade 1", pattern: "vce",
      teach: "Magic E! An E at the end stays silent, and it makes the other vowel say its name. Cap becomes cape. Kit becomes kite.",
      words: ["cake", "make", "lake", "game", "name", "same", "gate", "late", "made", "snake", "plane", "bike", "like", "time", "five", "nine", "ride", "hide", "kite", "smile", "slide", "white"],
      extra: ["bake", "take", "wake", "shake", "came", "tame", "date", "skate", "plate", "grape", "shape", "cave", "gave", "save", "wave", "safe", "ate", "jake", "kate", "dave", "mike", "bite", "mine", "line", "fine", "shine", "side", "wide", "pipe", "ripe", "dime", "lime", "hike", "prize", "drive", "life", "mile", "pile", "while"],
      sight: ["one", "two", "there"],
      sentences: ["Jake can ride a bike.", "I like to bake a cake.", "The snake hid in the lake.", "It is time for a game.", "Nine kids slide and smile.", "There is one white plane.", "Kate made two cakes.", "Mike gave Dave the same kite."],
    },
    {
      id: "u10", name: "More magic e", sub: "o_e u_e e_e", band: "Grade 1", pattern: "vce",
      teach: "Magic E works with O, U, and E too. Hop becomes hope. Cub becomes cube.",
      words: ["home", "bone", "nose", "rope", "hope", "joke", "note", "stone", "those", "woke", "hole", "rode", "cube", "cute", "mule", "tube", "rule", "flute", "tune", "these"],
      extra: ["cone", "pole", "mole", "stole", "smoke", "broke", "spoke", "drove", "stove", "globe", "rose", "close", "chose", "vote", "code", "use", "rude", "june", "luke", "pete", "eve", "steve", "theme", "here"],
      sight: ["your", "could", "would"],
      sentences: ["The dog hid a bone at home.", "Pete woke up late.", "Would you like a joke?", "A mule is cute.", "These stones are wide.", "Could you tune the flute?", "Rose made a note for your mom.", "Luke rode his bike to the lake in June."],
    },
    {
      id: "u11", name: "Vowel teams", sub: "ai ay ee ea", band: "Grade 1", pattern: "vteam1",
      teach: "Two vowels can team up. A I and A Y say the name of A, as in rain and play. E E and E A say the name of E, as in tree and eat.",
      words: ["rain", "train", "wait", "tail", "paint", "snail", "mail", "day", "play", "stay", "way", "tray", "say", "see", "tree", "feet", "green", "sleep", "three", "keep", "eat", "sea", "read", "team", "beach", "clean", "leaf"],
      extra: ["main", "pain", "chain", "brain", "sail", "nail", "pail", "trail", "may", "pay", "lay", "hay", "clay", "gray", "spray", "today", "bee", "need", "feed", "seed", "week", "deep", "sheep", "sweet", "street", "queen", "teeth", "wheel", "meet", "feel", "each", "teach", "reach", "meat", "seat", "heat", "neat", "bean", "mean", "dream", "cream", "speak", "peach", "treat", "seal"],
      sight: ["again", "people", "friend"],
      sentences: ["We wait for the train in the rain.", "Three green frogs sleep in a tree.", "I like to play at the beach.", "The snail left a trail.", "Can you read to me?", "My friend has clean feet.", "People eat and play each day.", "See the gray seal swim in the sea again."],
    },
    {
      id: "u12", name: "More vowel teams", sub: "oa ow igh y", band: "Grade 1", pattern: "vteam2",
      teach: "O A and O W can say the name of O, as in boat and snow. I G H says the name of I, as in night, and so does I E, as in pie. At the end of a word, Y can sound like I, as in fly, or like E, as in happy.",
      words: ["boat", "coat", "road", "soap", "toast", "goat", "snow", "grow", "show", "slow", "low", "light", "night", "right", "high", "bright", "pie", "tie", "fly", "sky", "try", "cry", "hap·py", "fun·ny", "pup·py"],
      extra: ["float", "coach", "load", "toad", "foam", "oak", "blow", "glow", "throw", "yellow", "window", "own", "bowl", "might", "sight", "fight", "tight", "flight", "lie", "tied", "by", "why", "dry", "shy", "fry", "baby", "lady", "bunny", "sunny", "silly", "jelly", "penny", "candy", "windy", "lucky"],
      sight: ["who", "does", "many"],
      sentences: ["The goat rode in a boat.", "Snow fell late at night.", "Who left the light on?", "I will try to fly my kite high in the sky.", "Does the slow snail like toast?", "A funny puppy ran on the road.", "Many happy kids play in the snow.", "My coat is bright yellow."],
    },
    {
      id: "u13", name: "Bossy r", sub: "ar or er ir ur", band: "Grade 1 to 2", pattern: "rctrl",
      teach: "When R comes after a vowel, it changes the sound. A R, as in car. O R, as in corn. E R, I R, and U R all sound alike, as in her, bird, and turn.",
      words: ["car", "star", "farm", "park", "hard", "dark", "shark", "corn", "fork", "horse", "storm", "short", "north", "her", "fern", "sis·ter", "un·der", "bird", "girl", "first", "shirt", "turn", "burn", "hurt", "pur·ple"],
      extra: ["far", "jar", "arm", "art", "barn", "card", "yard", "smart", "start", "sharp", "march", "or", "born", "horn", "sport", "porch", "torn", "morning", "forty", "after", "never", "better", "letter", "winter", "summer", "river", "number", "stir", "dirt", "third", "skirt", "fur", "curl", "nurse", "turtle", "bert", "mark", "carl", "kirk"],
      sight: ["were", "their", "work"],
      sentences: ["The girl has a purple shirt.", "A shark swam far in the dark.", "Her horse ate corn on the farm.", "The first bird sat under a fern.", "Turn left at the park.", "They were at their farm in a storm.", "It is hard work to park a car.", "My sister got a letter this morning."],
    },
    {
      id: "u14", name: "New vowel sounds", sub: "oo ou ow oi oy aw", band: "Grade 2", pattern: "diph",
      teach: "Some vowel pairs make brand new sounds. O O, as in moon or book. O U and O W, as in out and cow. O I and O Y, as in coin and boy. A W and A U, as in saw and haul.",
      words: ["moon", "food", "zoo", "spoon", "pool", "soon", "book", "look", "good", "foot", "cook", "took", "out", "loud", "cloud", "house", "mouth", "found", "cow", "now", "down", "town", "brown", "coin", "boil", "point", "boy", "toy", "joy", "saw", "draw", "paw", "yawn", "haul"],
      extra: ["too", "room", "boot", "tooth", "school", "roof", "cool", "broom", "wood", "stood", "shook", "hook", "wool", "our", "shout", "round", "sound", "ground", "about", "count", "how", "owl", "clown", "crown", "flower", "power", "oil", "soil", "join", "noise", "voice", "enjoy", "roy", "law", "jaw", "straw", "crawl", "hawk", "lawn", "paul"],
      sight: ["should", "water", "once"],
      sentences: ["The brown cow looks at the moon.", "A loud sound came from the house.", "The boy found a coin in the pool.", "I saw a dog with a hurt paw.", "We should look for a good book in town.", "Once, a clown fell down.", "Joy took her toy to the zoo.", "The cook will boil water soon."],
    },
    {
      id: "u15", name: "Soft and silent letters", sub: "ce ge kn wr mb ph", band: "Grade 2", pattern: "softsilent",
      teach: "C sounds like S before E, I, or Y, as in city. G can sound like J before E, I, or Y, as in giant. And some letters stay silent: the K in knee, the W in write, the B in lamb.",
      words: ["cit·y", "ice", "face", "race", "nice", "mice", "pen·cil", "cir·cle", "cent", "gem", "gi·ant", "page", "cage", "huge", "bridge", "edge", "knee", "knot", "know", "knife", "write", "wrong", "wrap", "lamb", "climb", "phone", "graph", "catch", "match", "itch"],
      extra: ["place", "space", "dance", "prince", "fence", "rice", "twice", "price", "center", "circus", "germ", "gentle", "giraffe", "large", "change", "stage", "orange", "judge", "badge", "fudge", "knock", "knew", "knight", "wrist", "wrote", "comb", "thumb", "crumb", "photo", "dolphin", "elephant", "kitchen", "patch", "pitch", "stretch", "switch", "fetch"],
      sight: ["because", "thought", "answer"],
      sentences: ["The mice race on the ice.", "A giant giraffe has a huge neck.", "I know how to write my name.", "The lamb will climb the bridge.", "Wrap the gem in a page.", "She has a nice face.", "He hurt his knee in the city because he ran.", "I thought the answer was wrong."],
    },
    {
      id: "u16", name: "Word endings", sub: "-s -ed -ing -er -est", band: "Grade 2", pattern: "endings",
      teach: "Endings change a word a little. E D can sound three ways: jumped, played, wanted. Before I N G, a short word doubles its last letter, as in hopping. A magic E word drops the E, as in hoping.",
      words: ["jumped", "played", "want·ed", "helped", "called", "stopped", "hopped", "hop·ing", "hop·ping", "run·ning", "mak·ing", "rid·ing", "smiled", "wish·es", "box·es", "fox·es", "dish·es", "tried", "cried", "big·ger", "big·gest", "fast·er", "hap·pi·est", "ba·bies"],
      extra: ["looked", "asked", "rested", "needed", "started", "landed", "rained", "clapped", "grabbed", "planned", "sitting", "swimming", "getting", "taking", "coming", "baking", "smiling", "going", "doing", "saying", "playing", "reading", "sleeping", "kisses", "buzzes", "lunches", "benches", "flies", "puppies", "stories", "slower", "slowest", "taller", "tallest", "funnier", "than", "sunny"],
      sight: ["through", "enough", "laugh"],
      sentences: ["The frog hopped and jumped all day.", "She was hoping for a sunny day.", "We are making six boxes.", "He tried and tried, then he smiled.", "The foxes wanted the biggest dish.", "They stopped running and rested.", "The babies laughed and played.", "My puppy is faster and funnier than your puppy."],
    },
    {
      id: "u17", name: "Long words", sub: "syllables", band: "Grade 2 to 3", pattern: "multi",
      teach: "Long words are made of syllables, and every syllable has one vowel sound. Split the word into chunks, read each chunk, then put the chunks together. The word rabbit has two chunks.",
      words: ["rab·bit", "nap·kin", "bas·ket", "sun·set", "pic·nic", "pump·kin", "ro·bot", "ti·ger", "mu·sic", "pa·per", "o·pen", "pi·lot", "lem·on", "cab·in", "sev·en", "ap·ple", "lit·tle", "ta·ble", "can·dle", "bub·ble", "tur·tle", "fan·tas·tic", "re·mem·ber", "im·por·tant", "com·pu·ter"],
      extra: ["kitten", "mitten", "muffin", "button", "hidden", "happen", "sudden", "problem", "hundred", "children", "insect", "contest", "dentist", "magnet", "helmet", "tennis", "even", "begin", "behind", "hotel", "human", "student", "moment", "frozen", "spider", "planet", "robin", "visit", "finish", "travel", "middle", "puzzle", "simple", "giggle", "uncle", "eagle", "animal", "family", "yesterday", "wonderful", "understand", "different", "together", "another", "afternoon", "banana", "potato", "tomato", "tornado", "volcano", "hospital", "dinosaur", "trip"],
      sight: ["beautiful", "special", "sure"],
      sentences: ["The rabbit sat on a napkin in a basket.", "A little turtle hid under the table.", "The pilot will open the paper.", "I remember that fantastic picnic.", "Seven robots play music.", "It is important to bring the pumpkin.", "The tiger has a beautiful coat.", "My family went on a wonderful trip to see a volcano."],
    },
    {
      id: "u18", name: "Word parts", sub: "un- re- -ful -tion", band: "Grade 2 to 3", pattern: "affix",
      teach: "Many long words are built from parts. A prefix sits at the start, like the U N in unhappy. A suffix sits at the end, like the F U L in helpful. Find the parts you know, then read the whole word.",
      words: ["un·hap·py", "un·lock", "re·do", "re·play", "re·write", "dis·like", "dis·a·gree", "pre·view", "mis·take", "help·ful", "care·ful", "hope·less", "care·less", "quick·ly", "slow·ly", "kind·ness", "dark·ness", "move·ment", "en·joy·a·ble", "ac·tion", "sta·tion", "ques·tion", "va·ca·tion", "pic·ture", "na·ture", "ad·ven·ture", "fa·mous", "dan·ger·ous"],
      extra: ["unfair", "unkind", "untie", "unsafe", "return", "rebuild", "reread", "refill", "remind", "disappear", "discover", "prepare", "pretend", "misplace", "misread", "thankful", "playful", "cheerful", "useful", "endless", "fearless", "helpless", "sadly", "gladly", "safely", "loudly", "softly", "finally", "really", "sadness", "illness", "payment", "agreement", "treatment", "washable", "breakable", "comfortable", "nation", "motion", "fiction", "direction", "invention", "mission", "vision", "television", "future", "capture", "creature", "mixture", "furniture", "nervous", "curious", "serious", "enormous", "near", "kind", "care"],
      sight: ["ocean", "island", "science"],
      sentences: ["She was careful not to make a mistake.", "We quickly replayed the action.", "The famous station was in the picture.", "I disagree with that hopeless question.", "It was a dangerous adventure in nature.", "His kindness was helpful on our vacation.", "The careless boy was unhappy in the darkness.", "They discovered an enormous creature near the island."],
    },
  ];

  /* ---------- Placement check: five words per stage, easiest first ---------- */
  C.placement = [
    { unit: 1, words: ["sat", "pin", "hot", "bug", "red"] },
    { unit: 5, words: ["ship", "duck", "chop", "with", "bell"] },
    { unit: 7, words: ["frog", "jump", "sing", "think", "nest"] },
    { unit: 9, words: ["cake", "bike", "home", "cute", "slide"] },
    { unit: 11, words: ["rain", "green", "boat", "night", "play"] },
    { unit: 13, words: ["shark", "bird", "cloud", "coin", "storm"] },
    { unit: 15, words: ["city", "knife", "giant", "stopped", "hoping"] },
    { unit: 17, words: ["rabbit", "remember", "careful", "vacation", "dangerous"] },
  ];

  /* ---------- Listen-along stories (the app reads; the child listens and answers) ---------- */
  C.listen = [
    {
      id: "l1", title: "Pip Finds a Puddle",
      pages: [
        { e: "🦊", t: "Pip the little fox woke up to a tapping sound. Tap, tap, tap. It was rain!" },
        { e: "🌧️", t: "Pip put on red boots and ran outside. The rain had made a big puddle by the gate." },
        { e: "💦", t: "Pip jumped in. Splash! Mud went all over Pip's tail." },
        { e: "🛁", t: "Mother fox laughed. Bath time for muddy foxes, she said. Pip did not mind one bit." },
      ],
      questions: [
        { q: "What woke Pip up?", c: ["The rain", "A dog", "A bell"], e: ["🌧️", "🐶", "🔔"], a: 0 },
        { q: "Why did Pip need a bath?", c: ["Pip was sleepy", "Pip was muddy", "Pip was hungry"], e: ["😴", "💦", "🍎"], a: 1 },
      ],
    },
    {
      id: "l2", title: "The Hungry Little Bird",
      pages: [
        { e: "🐦", t: "A little bird sat in her nest. Her tummy went rumble, rumble." },
        { e: "🐛", t: "She looked down and saw a wiggly worm. But she had never flown before." },
        { e: "🌬️", t: "She took a big breath, flapped her wings, and jumped. Whoosh!" },
        { e: "🌳", t: "She landed softly on the grass. I can fly, she sang. And then she ate her lunch." },
      ],
      questions: [
        { q: "How did the bird feel at the start?", c: ["Hungry", "Sleepy", "Angry"], e: ["🍽️", "😴", "😠"], a: 0 },
        { q: "What did the little bird learn to do?", c: ["Swim", "Dig", "Fly"], e: ["🏊", "⛏️", "🪽"], a: 2 },
      ],
    },
    {
      id: "l3", title: "Bear's Too-Small Hat",
      pages: [
        { e: "🐻", t: "Bear found a tiny blue hat in the snow. He put it on. It was much too small." },
        { e: "🐰", t: "That is my hat, said Rabbit. I lost it this morning." },
        { e: "🧣", t: "Bear gave the hat back. Rabbit was so happy that she shared her long, warm scarf." },
        { e: "❄️", t: "Now Bear and Rabbit were both cozy. They walked home together in the snow." },
      ],
      questions: [
        { q: "Whose hat was it?", c: ["Bear's hat", "Rabbit's hat", "Fox's hat"], e: ["🐻", "🐰", "🦊"], a: 1 },
        { q: "Why did Rabbit share her scarf?", c: ["She was happy Bear gave the hat back", "The scarf was too small", "Bear took it"], e: ["😊", "🧣", "🐻"], a: 0 },
      ],
    },
    {
      id: "l4", title: "The Moon Is Following Me",
      pages: [
        { e: "🚗", t: "Sam looked out the car window. The moon was big and round." },
        { e: "🌙", t: "The car went fast. The moon came too. The car turned. The moon turned too!" },
        { e: "👨", t: "Dad, the moon is following me, said Sam. Dad smiled. The moon is very far away, he said. That is why it seems to stay with us." },
        { e: "🛏️", t: "At home, Sam waved from his bed. Good night, Moon. Thanks for the ride home." },
      ],
      questions: [
        { q: "Where was Sam at the start?", c: ["In a car", "On a boat", "At school"], e: ["🚗", "⛵", "🏫"], a: 0 },
        { q: "Why did the moon seem to follow Sam?", c: ["It has wheels", "It is very far away", "It was lost"], e: ["🛞", "🌙", "❓"], a: 1 },
      ],
    },
    {
      id: "l5", title: "A Seed Wakes Up",
      pages: [
        { e: "🌰", t: "A seed is a baby plant, asleep inside a little coat." },
        { e: "💧", t: "When rain soaks the soil, the seed wakes up. A tiny root pushes down." },
        { e: "☀️", t: "A green shoot pushes up to find the sun. Leaves open like little hands." },
        { e: "🌻", t: "With water and sunlight, the plant grows tall. One day it makes new seeds of its own." },
      ],
      questions: [
        { q: "What wakes the seed up?", c: ["Wind", "Water", "Snow"], e: ["🌬️", "💧", "❄️"], a: 1 },
        { q: "What does a plant need to grow tall?", c: ["Water and sunlight", "Shoes and socks", "Toys and games"], e: ["☀️", "🧦", "🧸"], a: 0 },
      ],
    },
    {
      id: "l6", title: "The Snail Who Was Slow",
      pages: [
        { e: "🐌", t: "Sam the snail wanted to see the big red flower at the end of the garden." },
        { e: "🐞", t: "A ladybug zoomed by. You are so slow, Sam! said the ladybug." },
        { e: "🌧️", t: "Then it began to rain. The ladybug hid under a leaf. But Sam kept going, slow and steady." },
        { e: "🌺", t: "When the sun came out, Sam was at the big red flower. Slow is fine, Sam said, if you keep going." },
      ],
      questions: [
        { q: "What did Sam want to see?", c: ["A big red flower", "A tall tree", "A pond"], e: ["🌺", "🌳", "💧"], a: 0 },
        { q: "What did Sam do in the rain?", c: ["Kept going", "Went to sleep", "Ran home"], e: ["🐌", "😴", "🏠"], a: 0 },
      ],
    },
    {
      id: "l7", title: "Where Is Teddy?",
      pages: [
        { e: "🧸", t: "Mia could not find her teddy bear. It was time for bed, and she needed Teddy." },
        { e: "🛏️", t: "She looked under the bed. Just one sock. She looked in the toy box. Just a ball." },
        { e: "🐶", t: "Then she heard a sound. Woof! Max the dog was on his bed, and he had Teddy." },
        { e: "😴", t: "Mia laughed. You can sleep with Teddy too, Max. And they all went to sleep, cozy and warm." },
      ],
      questions: [
        { q: "What was Mia looking for?", c: ["Her teddy bear", "Her shoes", "Her book"], e: ["🧸", "👟", "📖"], a: 0 },
        { q: "Who had Teddy?", c: ["Max the dog", "The cat", "Dad"], e: ["🐶", "🐱", "👨"], a: 0 },
      ],
    },
    {
      id: "l8", title: "The Big Snowman",
      pages: [
        { e: "❄️", t: "Snow fell all night. In the morning, Leo and his sister Ana ran outside." },
        { e: "⛄", t: "They rolled a big snowball, then a middle one, then a small one for the head." },
        { e: "🥕", t: "Ana gave the snowman a carrot nose. Leo gave him two buttons and a red hat." },
        { e: "☕", t: "Then they went inside for warm cocoa, and the snowman waved at them through the window. Well, almost." },
      ],
      questions: [
        { q: "What did the snowman get for a nose?", c: ["A carrot", "A cookie", "A stick"], e: ["🥕", "🍪", "🪵"], a: 0 },
        { q: "What did they drink inside?", c: ["Warm cocoa", "Cold milk", "Juice"], e: ["☕", "🥛", "🧃"], a: 0 },
      ],
    },
    {
      id: "l9", title: "Duck Learns to Swim",
      pages: [
        { e: "🦆", t: "Little Duck stood at the edge of the pond. The water looked big and cold." },
        { e: "🐟", t: "Come in! called a fish. You will float, said a frog. But Little Duck was scared." },
        { e: "💧", t: "Mother Duck swam close. We can go together, she said. Little Duck put one foot in. Then the other." },
        { e: "🌊", t: "Paddle, paddle, paddle! Little Duck was swimming. I did it! she quacked, and swam a big circle." },
      ],
      questions: [
        { q: "How did Little Duck feel at first?", c: ["Scared", "Silly", "Sleepy"], e: ["😟", "🤪", "😴"], a: 0 },
        { q: "Who helped Little Duck?", c: ["Mother Duck", "A cat", "A bird"], e: ["🦆", "🐱", "🐦"], a: 0 },
      ],
    },
    {
      id: "l10", title: "The Birthday Cake",
      pages: [
        { e: "🎂", t: "It was Grandpa's birthday. Zoe and Dad wanted to bake him a cake." },
        { e: "🥚", t: "They mixed flour, sugar, butter, and two eggs. Zoe stirred and stirred." },
        { e: "🍓", t: "When the cake was baked, Zoe put strawberries on top. One, two, three, four, five!" },
        { e: "🎉", t: "Surprise! called Zoe. Grandpa smiled the biggest smile. This is the best cake ever, he said." },
      ],
      questions: [
        { q: "Whose birthday was it?", c: ["Grandpa's", "Zoe's", "Dad's"], e: ["👴", "👧", "👨"], a: 0 },
        { q: "What did Zoe put on top of the cake?", c: ["Strawberries", "Bananas", "Carrots"], e: ["🍓", "🍌", "🥕"], a: 0 },
      ],
    },
  ];

  /* ---------- Grade 3 to 8 passages (original texts) ---------- */
  C.passages = [
    {
      id: "g3a", scene: "meadow", points: ["The wind snapped the string and the kite flew away.", "Maya made a plan and found the kite stuck high in an oak tree.", "Mr. Lee lifted it down with his fishing pole."], names: ["Maya", "Lee"], grade: 3, kind: "story", title: "The Lost Kite", emoji: "🪁",
      text: [
        "Maya's red kite danced high above the park. Then a strong gust of wind snapped the string. The kite sailed over the trees and out of sight.",
        "Maya wanted to cry, but she made a plan instead. She walked along the creek, looking up into every tree. At last she spotted a flash of red in a tall oak. The kite was stuck on a branch far above her head.",
        "Maya could not reach it, and she knew the branch was too thin to climb. Just then, her neighbor Mr. Lee came by with his fishing pole. He stretched the pole up and gently lifted the kite free.",
        "Maya thanked him and tied on a new, stronger string. This time, she held on tight.",
      ],
      focus: [["spot·ted", "saw or noticed"], ["neigh·bor", "a person who lives near you"], ["stretched", "reached out to make longer"], ["gen·tly", "in a soft, careful way"]],
      questions: [
        { q: "Why did the kite fly away?", c: ["Maya let go on purpose", "The wind snapped the string", "A bird carried it off", "Mr. Lee pulled it"], a: 1, k: "detail" },
        { q: "Why didn't Maya climb the tree?", c: ["She was afraid of the creek", "The branch was too thin to hold her", "Mr. Lee told her not to", "She could not find the tree"], a: 1, k: "inference" },
        { q: "In this story, what does \"spotted\" mean?", c: ["Covered in dots", "Lost", "Saw", "Climbed"], a: 2, k: "vocab" },
        { q: "What is this story mostly about?", c: ["How to build a kite", "A girl who solves a problem with a plan and some help", "A fishing trip at the creek", "Why wind is dangerous"], a: 1, k: "main" },
      ],
    },
    {
      id: "g3b", scene: "forest", points: ["A bee who finds flowers does a waggle dance in the hive.", "The direction of the dance shows which way to fly.", "A longer waggle means the flowers are farther away."], grade: 3, kind: "facts", title: "How Bees Talk", emoji: "🐝",
      text: [
        "Honeybees cannot speak, but they still share news. When a bee finds flowers full of sweet nectar, she flies back to the hive. Then she does a special dance.",
        "She runs in a straight line while wiggling her body, and then she circles back to do it again. This is called the waggle dance. The dance is like a map.",
        "The direction of the straight run shows the other bees which way to fly. The length of the wiggle tells them how far away the flowers are. A longer waggle means a longer trip.",
        "The other bees crowd close to feel the dance in the dark hive. Soon they zoom off to find the same flowers. By working together, the bees gather enough food for the whole hive.",
      ],
      focus: [["nec·tar", "sweet liquid inside flowers"], ["di·rec·tion", "the way something points or moves"], ["wig·gling", "moving with quick little shakes"], ["gath·er", "to collect"]],
      questions: [
        { q: "Why does a bee do the waggle dance?", c: ["To scare away other insects", "To tell other bees where flowers are", "To keep warm in winter", "To build the hive"], a: 1, k: "detail" },
        { q: "What does a longer waggle mean?", c: ["The flowers are farther away", "The flowers are sweeter", "The bee is tired", "The hive is too dark"], a: 0, k: "detail" },
        { q: "What does \"gather\" mean in the last sentence?", c: ["Eat", "Hide", "Collect", "Lose"], a: 2, k: "vocab" },
        { q: "What is the main idea of this passage?", c: ["Bees are dangerous insects", "Flowers make nectar", "Hives are dark inside", "Bees use a dance to share where food is"], a: 3, k: "main" },
      ],
    },
    {
      id: "g3c", scene: "meadow", points: ["Nobody stopped at the lemonade stand at first.", "Nadia noticed that people were walking on the shady side of the street.", "They moved the stand under a tree and sold every cup."], names: ["Omar", "Nadia", "July"], grade: 3, kind: "story", title: "The Lemonade Stand", emoji: "🍋",
      text: [
        "Omar and his sister Nadia set up a lemonade stand on the hottest day of July. They made a big sign and waited. An hour passed, and not one person stopped. Omar wanted to quit.",
        "Nadia looked down the street and noticed something. Everyone was walking on the shady side, far from their table. \"We are in the wrong spot,\" she said.",
        "Together they carried the table, the pitcher, and the cups across the street. They set up again under a wide maple tree. Soon a jogger stopped, then a mail carrier, then a whole family.",
        "By dinner time the pitcher was empty and the jar was full of coins. Omar grinned. \"Next time,\" he said, \"we find the shade first.\"",
      ],
      focus: [["lem·on·ade", "a drink made from lemons, water and sugar"], ["no·ticed", "saw or became aware of"], ["pitch·er", "a container for pouring drinks"], ["shad·y", "out of the sun"]],
      questions: [
        { q: "Why did nobody stop at the stand at first?", c: ["The lemonade was too sour", "The stand was far from where people were walking", "It was raining", "The sign was too small"], a: 1, k: "detail" },
        { q: "How did Nadia solve the problem?", c: ["She lowered the price", "She made a bigger sign", "She saw where people walked and moved the stand there", "She asked a grown-up for help"], a: 2, k: "inference" },
        { q: "In this story, what does \"noticed\" mean?", c: ["Forgot", "Saw", "Carried", "Sold"], a: 1, k: "vocab" },
        { q: "What lesson does this story teach?", c: ["Lemonade sells best in winter", "Look closely at a problem before you give up", "Never work with your sister", "Shade is bad for business"], a: 1, k: "main" },
      ],
    },
    {
      id: "g3d", scene: "forest", points: ["In summer the green in a leaf helps make food for the tree.", "In fall the green fades, so the hidden yellow and orange show.", "The tree drops its leaves to save energy until spring."], names: [], grade: 3, kind: "facts", title: "Why Leaves Change Color", emoji: "🍂",
      text: [
        "In summer, leaves are busy. They use sunlight, water, and air to make food for the tree. The green color inside each leaf helps do this work. That green is so strong that it hides the other colors in the leaf.",
        "When fall comes, the days get shorter and cooler. The tree gets ready to rest for the winter, and the leaves stop making food. Slowly, the green fades away.",
        "Now the hidden yellow and orange can finally show. Some trees also make a new red color in the cool fall air.",
        "At last, the leaves dry out and drop to the ground. The tree is not dying. It is saving its energy, and in spring it will grow fresh green leaves again.",
      ],
      focus: [["sun·light", "light from the sun"], ["hid·den", "kept out of sight"], ["fi·nal·ly", "at last"], ["en·er·gy", "the power to grow and do things"]],
      questions: [
        { q: "What do leaves do in summer?", c: ["They rest", "They make food for the tree", "They turn red", "They fall off"], a: 1, k: "detail" },
        { q: "Why can we see yellow and orange in fall?", c: ["The tree paints its leaves", "The green fades and stops hiding them", "The sun gets brighter", "Rain washes the leaves"], a: 1, k: "inference" },
        { q: "What does \"fades\" mean in this passage?", c: ["Grows quickly", "Slowly disappears", "Falls down", "Gets wet"], a: 1, k: "vocab" },
        { q: "What is the main idea?", c: ["Trees die every winter", "Leaves change color as the green goes away and the tree gets ready for winter", "Red is the best leaf color", "Leaves need shade to grow"], a: 1, k: "main" },
      ],
    },
    {
      id: "g4a", scene: "desert", points: ["Diego's volcano was knocked over just before judging.", "Amara said to use the broken side to show an eruption.", "Diego explained his volcano with confidence."], names: ["Diego", "Amara"], grade: 4, kind: "story", title: "The Science Fair Fix", emoji: "🌋",
      text: [
        "Diego had worked on his volcano for two weeks. On the morning of the science fair, he carried it carefully into the gym. Then disaster struck. A boy racing past bumped the table, and the volcano tumbled to the floor. One whole side crumbled.",
        "Diego stared at the mess. The judges would arrive in an hour. His friend Amara hurried over. \"We can fix this,\" she said. \"But what if we don't hide the damage?\"",
        "Diego was confused. Then he understood. Real volcanoes change shape when they erupt. The broken side could show what happens after an eruption.",
        "Together they added red paint for lava flowing through the gap. Diego rewrote his poster to explain it. When the judges came, he spoke with confidence. His volcano was not perfect, but it told a better story than before.",
      ],
      focus: [["dis·as·ter", "a sudden, terrible event"], ["crum·bled", "broke into small pieces"], ["e·rup·tion", "when a volcano bursts open"], ["con·fi·dence", "a feeling of being sure of yourself"]],
      questions: [
        { q: "What happened to Diego's volcano?", c: ["It erupted too early", "It fell and one side broke", "The judges took it", "He left it at home"], a: 1, k: "detail" },
        { q: "What was Amara's idea?", c: ["Build a new volcano", "Hide the broken side", "Use the damage to show what happens after an eruption", "Skip the science fair"], a: 2, k: "inference" },
        { q: "What does \"confidence\" mean?", c: ["Feeling sure of yourself", "Feeling sleepy", "Speaking very quietly", "Being confused"], a: 0, k: "vocab" },
        { q: "What lesson does this story teach?", c: ["Never carry things into a gym", "A problem can turn into a chance to do something better", "Volcanoes are dangerous", "Friends should work alone"], a: 1, k: "main" },
      ],
    },
    {
      id: "g4b", scene: "beach", points: ["An octopus has no bones, so it can squeeze through tiny gaps.", "It is clever enough to unscrew jar lids.", "It hides by changing color and escapes behind a cloud of ink."], grade: 4, kind: "facts", title: "The Octopus, Master of Escape", emoji: "🐙",
      text: [
        "An octopus has no bones at all. Its soft body can squeeze through any gap larger than its beak, the only hard part of its body. That means a large octopus can slip through a hole not much bigger than a coin.",
        "Octopuses are also clever. In aquariums, they have learned to unscrew jar lids to reach food inside. Some have even climbed out of their tanks at night.",
        "When danger is near, an octopus has several tricks. It can change the color and texture of its skin in less than a second to match the rocks or sand around it. If a predator still attacks, the octopus squirts a cloud of dark ink and jets away.",
        "With three hearts, blue blood, and eight flexible arms, the octopus is one of the most unusual animals in the sea.",
      ],
      focus: [["a·quar·i·ums", "places where sea animals are kept in tanks"], ["tex·ture", "how something feels, rough or smooth"], ["pred·a·tor", "an animal that hunts other animals"], ["flex·i·ble", "able to bend easily"]],
      questions: [
        { q: "Why can an octopus squeeze through small gaps?", c: ["It has no bones", "It is very small", "It has eight arms", "It has blue blood"], a: 0, k: "detail" },
        { q: "Which detail shows that octopuses are clever?", c: ["They have three hearts", "They squirt ink", "They unscrew jar lids to reach food", "They live in the sea"], a: 2, k: "inference" },
        { q: "What is a \"predator\"?", c: ["A kind of rock", "An animal that hunts other animals", "A baby octopus", "A cloud of ink"], a: 1, k: "vocab" },
        { q: "What is the main idea of this passage?", c: ["Aquariums need better tanks", "Octopuses have unusual bodies and clever tricks that help them survive", "Ink is useful for writing", "All sea animals have three hearts"], a: 1, k: "main" },
      ],
    },
    {
      id: "g5a", scene: "forest", points: ["Lena found a hand-drawn map in the attic.", "Her grandmother drew it as a child to mark a time capsule.", "They dug it up and found marbles, a card and a note."], names: ["Lena"], grade: 5, kind: "story", title: "The Map in the Attic", emoji: "🗺️",
      text: [
        "Rain drummed on the roof as Lena climbed the attic ladder. Her grandmother had asked her to find the old photo albums, but a wooden box in the corner caught her attention instead. Inside, beneath a stack of faded letters, lay a hand-drawn map.",
        "Lena recognized the shape of the farm immediately: the barn, the pond, the crooked apple tree. Near the tree, someone had inked a small star. She carried the map downstairs.",
        "Her grandmother studied it for a long moment, and then she began to laugh. \"I drew this when I was ten,\" she said. \"My brother and I buried a time capsule, and we promised to dig it up together. We never did.\"",
        "The next morning, the two of them walked to the apple tree with a shovel. A foot below the surface, the blade struck metal. Inside the rusted tin were two marbles, a baseball card, and a note in a child's handwriting: \"To whoever finds this, I hope the farm is still here.\"",
      ],
      focus: [["at·ten·tion", "careful notice"], ["rec·og·nized", "knew it from seeing it before"], ["im·me·di·ate·ly", "right away"], ["cap·sule", "a small closed container"]],
      questions: [
        { q: "What was Lena supposed to find in the attic?", c: ["A shovel", "Old photo albums", "A baseball card", "Her grandmother's letters"], a: 1, k: "detail" },
        { q: "Why did Lena's grandmother laugh?", c: ["The map was badly drawn", "She recognized a map she drew as a child", "Lena had made a mess", "She did not believe the map was real"], a: 1, k: "inference" },
        { q: "What does \"faded\" mean in the first paragraph?", c: ["Brand new", "Folded neatly", "Lost its color over time", "Very heavy"], a: 2, k: "vocab" },
        { q: "What does the star on the map mark?", c: ["The barn door", "Where the time capsule is buried", "The best apple tree", "Where the pond used to be"], a: 1, k: "inference" },
      ],
    },
    {
      id: "g5b", scene: "night", points: ["Satellites send out their position and the exact time.", "A phone measures tiny delays to work out how far away each one is.", "Four satellites point to one place, so the clocks must be exact."], names: ["Earth"], grade: 5, kind: "facts", title: "How Your Phone Knows Where You Are", emoji: "🛰️",
      text: [
        "How does a phone know exactly where you are? The answer is circling far above your head. About thirty satellites orbit Earth as part of the Global Positioning System. Each satellite constantly broadcasts a radio signal that says, in effect, \"Here is where I am, and here is the exact time.\"",
        "Your phone listens for these signals. Because radio waves travel at the speed of light, a signal from a distant satellite takes slightly longer to arrive than one from a nearby satellite. By measuring those tiny delays, the phone calculates its distance from each satellite.",
        "One distance is not enough. However, when the phone combines the distances from at least four satellites, only one location on Earth fits them all.",
        "The timing must be incredibly precise. An error of one millionth of a second would put your location off by about three hundred meters. That is why every satellite in the system carries an atomic clock.",
      ],
      focus: [["sat·el·lites", "objects that circle a planet"], ["broad·casts", "sends out a signal"], ["cal·cu·lates", "works out with math"], ["pre·cise", "exact"]],
      questions: [
        { q: "What does each satellite broadcast?", c: ["Pictures of Earth", "Its location and the exact time", "Phone calls", "Weather reports"], a: 1, k: "detail" },
        { q: "Why does a phone need signals from at least four satellites?", c: ["Three of them are usually broken", "Only one place on Earth fits all of the distances", "Each one sends a different map", "The signals are too quiet"], a: 1, k: "inference" },
        { q: "What does \"precise\" mean?", c: ["Slow", "Expensive", "Exact", "Bright"], a: 2, k: "vocab" },
        { q: "Why do the satellites carry atomic clocks?", c: ["To tell people on Earth the time", "Because tiny timing errors cause large location errors", "To power the radio", "Because they are light"], a: 1, k: "inference" },
      ],
    },
    {
      id: "g6a", scene: "meadow", points: ["Priya's mind went blank in the middle of her audition.", "She remembered her teacher's advice and kept playing.", "The judge cared most that she could recover."], names: ["Priya"], grade: 6, kind: "story", title: "The Audition", emoji: "🎻",
      text: [
        "Priya had practiced the violin solo so many times that her fingers moved without her permission. Even so, as she waited outside the audition room, her stomach twisted into knots. Through the door she could hear another student playing the same piece, flawlessly and fast.",
        "When her name was called, Priya walked to the center of the room. Three judges watched her over their glasses. She lifted her bow, and for the first eight measures everything went well. Then her mind went blank. The music simply vanished.",
        "In the silence, Priya heard her teacher's voice from a hundred lessons: \"A mistake is only a mistake if you stop.\" She took a breath, found the next phrase she remembered, and continued. She played the ending with more feeling than she ever had, because she had nothing left to lose.",
        "Afterward, one judge leaned forward. \"Plenty of students play without errors,\" she said. \"Very few know how to recover. That is what an orchestra needs.\" Priya walked out unsure whether she had earned a seat, but certain she had learned something worth more.",
      ],
      focus: [["per·mis·sion", "being allowed to do something"], ["au·di·tion", "a tryout for performers"], ["flaw·less·ly", "without any mistakes"], ["or·ches·tra", "a large group of musicians"]],
      questions: [
        { q: "What went wrong during Priya's audition?", c: ["Her violin string broke", "She forgot the music partway through", "She arrived late", "The judges stopped her"], a: 1, k: "detail" },
        { q: "What did the judge value most?", c: ["Playing fast", "Never making an error", "Being able to recover from a mistake", "Practicing many times"], a: 2, k: "inference" },
        { q: "What does \"flawlessly\" mean?", c: ["Loudly", "Without mistakes", "Nervously", "Slowly"], a: 1, k: "vocab" },
        { q: "Which sentence best states the theme?", c: ["Practice is a waste of time", "How you respond to a mistake matters more than the mistake", "Judges are usually unfair", "Music is harder than sports"], a: 1, k: "main" },
      ],
    },
    {
      id: "g6b", scene: "snow", points: ["Each year's snow becomes a thin layer of ice.", "Air bubbles in ice cores hold samples of very old air.", "Ash and dust in the ice show eruptions and droughts."], names: ["Antarctica", "Greenland", "Earth"], grade: 6, kind: "facts", title: "The Library of Ice", emoji: "🧊",
      text: [
        "Scientists who want to study Earth's ancient climate cannot travel back in time. Instead, they drill. In Antarctica and Greenland, snow has piled up for hundreds of thousands of years, and each year's snowfall has been pressed into a thin layer of ice. Like the pages of a book, these layers record what the world was like when they formed.",
        "To read this record, researchers drill out long cylinders of ice called ice cores. Some cores reach more than three kilometers deep. Trapped inside the ice are tiny bubbles of air, sealed off when the snow hardened. Each bubble is a sample of the atmosphere from the time it was captured.",
        "By measuring the gases in these bubbles, scientists can determine how much carbon dioxide the air contained long ago. The ice holds other clues as well. A layer of ash reveals a volcanic eruption. Dust suggests a period of drought and strong winds.",
        "One famous core from Antarctica stretches back about eight hundred thousand years, giving scientists a remarkably detailed history of our planet's climate.",
      ],
      focus: [["an·cient", "very, very old"], ["cyl·in·ders", "shapes like long tubes"], ["at·mos·phere", "the air around a planet"], ["de·ter·mine", "to find out"]],
      questions: [
        { q: "What are ice cores?", c: ["Frozen lakes", "Long cylinders of ice drilled from deep layers", "Tools used for drilling", "Bubbles of air"], a: 1, k: "detail" },
        { q: "What do the trapped air bubbles tell scientists?", c: ["How cold the drill is", "What the atmosphere was like long ago", "How deep the ocean is", "Where volcanoes will erupt next"], a: 1, k: "detail" },
        { q: "What does \"determine\" mean in the third paragraph?", c: ["Forget", "Find out", "Freeze", "Hide"], a: 1, k: "vocab" },
        { q: "Why does the author compare ice layers to the pages of a book?", c: ["Both are made of paper", "Each layer records information about a certain time", "Books are stored in cold rooms", "Scientists write on the ice"], a: 1, k: "inference" },
      ],
    },
    {
      id: "g7a", scene: "desert", points: ["Tomas translated at the store each Saturday and resented it.", "He carried a hard sentence across and calmed an angry customer.", "He saw that he was a bridge between two languages."], names: ["Tomas"], grade: 7, kind: "story", title: "The Bridge", emoji: "🌉",
      text: [
        "Every Saturday, Tomas translated for his grandfather at the hardware store, and every Saturday he resented it a little. While his friends were at the skate park, he stood between the counter and the customers, converting his grandfather's careful Spanish into quick English and back again.",
        "One afternoon, a contractor came in to complain about an order. He spoke sharply, and Tomas softened the words as he passed them along. His grandfather answered calmly, and Tomas translated the reply. Then the old man added something else, a long sentence about how his own father had taught him that a man's name is worth more than his cash register.",
        "Tomas hesitated. There was no neat way to carry that sentence across. He did his best, and to his surprise, the contractor's shoulders dropped. The man nodded, apologized, and placed a larger order than before.",
        "Walking home, Tomas understood that he had not simply been repeating words all these months. He had been standing on a bridge, and he was the only one who could see both sides. The next Saturday, he arrived early.",
      ],
      focus: [["trans·lat·ed", "changed words from one language to another"], ["re·sent·ed", "felt annoyed or bitter about"], ["con·trac·tor", "a person hired to build or repair things"], ["hes·i·tat·ed", "paused before acting"]],
      questions: [
        { q: "Why did Tomas resent Saturdays at first?", c: ["He disliked his grandfather", "He missed time with his friends", "He could not speak Spanish", "The store was far away"], a: 1, k: "detail" },
        { q: "What does the bridge stand for at the end of the story?", c: ["A real bridge near the store", "His role connecting two languages and two people", "The skate park", "The cash register"], a: 1, k: "inference" },
        { q: "What does \"resented\" mean?", c: ["Enjoyed", "Forgot about", "Felt bitter or annoyed about", "Was paid for"], a: 2, k: "vocab" },
        { q: "How does Tomas change by the end?", c: ["He quits the store", "He comes to value the job he once disliked", "He stops speaking English", "He argues with the contractor"], a: 1, k: "main" },
      ],
    },
    {
      id: "g7b", scene: "meadow", points: ["A chemist made a very weak glue by accident.", "Years later a coworker used it for bookmarks that stay put.", "Free samples showed people why they wanted it."], names: ["Spencer", "Silver", "Art", "Fry"], grade: 7, kind: "facts", title: "The Invention Nobody Wanted", emoji: "📝",
      text: [
        "In 1968, a chemist named Spencer Silver was trying to create an extremely strong glue. What he produced instead was the opposite: an adhesive so weak that it could be peeled away without leaving a mark. By any ordinary standard, the experiment had failed.",
        "Silver, however, suspected that his strange glue might be useful for something. For years he described it to colleagues at his company, hoping someone would find a purpose for it. Nobody did.",
        "Then, in 1974, a coworker named Art Fry grew frustrated during choir practice. The paper bookmarks in his songbook kept slipping out. Fry remembered Silver's adhesive and realized that a bookmark coated with it would stay in place yet lift off without tearing the page. The two men had found the problem their solution was waiting for.",
        "Even then, success was not immediate. Early sales were disappointing because customers did not understand the product until they tried it. Only after the company gave away free samples did demand soar. Today, sticky notes are found in offices and classrooms around the world. Their history suggests that a failure is sometimes just an answer to a question no one has asked yet.",
      ],
      focus: [["ad·he·sive", "a substance that makes things stick"], ["col·leagues", "people you work with"], ["frus·trat·ed", "upset because something is not working"], ["im·me·di·ate", "happening right away"]],
      questions: [
        { q: "What was Spencer Silver originally trying to make?", c: ["A weak glue", "A very strong glue", "A better bookmark", "A new kind of paper"], a: 1, k: "detail" },
        { q: "Why were early sales disappointing?", c: ["The notes cost too much", "People did not understand the product until they tried it", "The glue was too strong", "Stores refused to sell them"], a: 1, k: "detail" },
        { q: "What is an \"adhesive\"?", c: ["A substance that makes things stick", "A kind of songbook", "A failed experiment", "A free sample"], a: 0, k: "vocab" },
        { q: "What is the central idea of the passage?", c: ["Choir practice leads to inventions", "A failed experiment can become valuable when it meets the right problem", "Strong glue is better than weak glue", "Free samples always work"], a: 1, k: "main" },
      ],
    },
    {
      id: "g8a", scene: "night", points: ["Noor saw a repeating signal on the night shift.", "She ruled out every ordinary cause she could think of.", "She reported it, even though she might be wrong."], names: ["Noor"], grade: 8, kind: "story", title: "Signal", emoji: "📡",
      text: [
        "The radio telescope had been silent for the eleven weeks Noor had worked the night shift, which was exactly how the senior astronomers liked it. Silence meant the instruments were clean. So when a narrow spike appeared on her monitor just after three in the morning, repeating every ninety seconds, her first emotion was not wonder but suspicion.",
        "She knew the stories. In one famous case, astronomers had chased a mysterious signal for years before tracing it to a microwave oven in their own break room. Noor refused to become that kind of story. She checked the satellite schedules, then the aircraft logs, and then, feeling slightly ridiculous, the kitchen. Nothing. The spike kept its patient rhythm.",
        "By dawn she had eliminated every explanation she could think of, and she was left with a choice. She could wake the director, who did not enjoy being woken, or she could log the event quietly and let the day shift take the credit or the blame.",
        "Her hand hovered over the phone. Being wrong would be embarrassing. But she realized that staying silent for fear of being wrong was its own kind of error, and a worse one. She dialed.",
      ],
      focus: [["as·tron·o·mers", "scientists who study space"], ["sus·pi·cion", "a feeling that something may not be what it seems"], ["e·lim·i·nat·ed", "ruled out"], ["em·bar·rass·ing", "making you feel foolish"]],
      questions: [
        { q: "What was Noor's first reaction to the signal, and why?", c: ["Joy, because she wanted to be famous", "Suspicion, because strange signals often have ordinary causes", "Fear, because the telescope was broken", "Boredom, because it happened every night"], a: 1, k: "inference" },
        { q: "Why does the author mention the microwave oven?", c: ["To show why Noor is so careful", "To explain how telescopes work", "To show that Noor was hungry", "To describe the break room"], a: 0, k: "inference" },
        { q: "What does \"eliminated\" mean in the third paragraph?", c: ["Invented", "Ruled out", "Written down", "Repeated"], a: 1, k: "vocab" },
        { q: "Which statement best expresses the theme?", c: ["Night shifts are lonely", "Staying silent out of fear of being wrong can be the bigger mistake", "Signals from space are always false", "Senior scientists are hard to work with"], a: 1, k: "main" },
      ],
    },
    {
      id: "g8b", scene: "meadow", points: ["Each farmer gains by adding a cow, but together they ruin the pasture.", "Hardin thought this was almost impossible to avoid.", "Ostrom showed that communities can manage shared resources themselves."], names: ["Garrett", "Hardin", "Elinor", "Ostrom", "Nobel"], grade: 8, kind: "facts", title: "The Tragedy of the Commons", emoji: "🐄",
      text: [
        "Imagine a pasture shared by every farmer in a village. Each farmer may graze as many cattle there as he likes. For a single farmer, adding one more cow is a sensible decision: he gains the full value of the animal, while the cost of the extra grazing is spread among everyone.",
        "The trouble is that every farmer reasons the same way. Cow by cow, the herd grows until the grass is stripped bare and the pasture can support no one. Each person acted rationally, yet together they destroyed the resource they all depended on.",
        "The ecologist Garrett Hardin popularized this scenario in 1968, calling it the tragedy of the commons. The pattern appears wherever a shared resource is open to all: fishing grounds emptied by too many boats, rivers polluted by many small sources, even a crowded highway. Hardin believed such tragedies were nearly unavoidable without strict outside control.",
        "Later research complicated that conclusion. The political scientist Elinor Ostrom studied communities that had managed shared forests, fisheries, and irrigation systems successfully for generations. She found that people often create their own rules, monitor one another, and punish cheaters. For this work she received the Nobel Prize in economics in 2009. The commons, it turns out, is not doomed. It simply needs neighbors who are willing to cooperate.",
      ],
      focus: [["ra·tion·al·ly", "in a logical, reasonable way"], ["sce·nar·i·o", "an imagined situation"], ["ir·ri·ga·tion", "bringing water to crops"], ["co·op·er·ate", "to work together"]],
      questions: [
        { q: "Why does each farmer decide to add another cow?", c: ["The village requires it", "He gets the whole benefit while the cost is shared by all", "Cows are free", "The grass grows faster with more cows"], a: 1, k: "detail" },
        { q: "How did Ostrom's findings challenge Hardin's view?", c: ["She proved pastures never run out", "She showed communities can manage shared resources with their own rules", "She argued farmers are not rational", "She said outside control always works"], a: 1, k: "inference" },
        { q: "What does \"rationally\" mean?", c: ["Angrily", "In a logical, reasonable way", "Without thinking", "Secretly"], a: 1, k: "vocab" },
        { q: "Which is another example of the tragedy of the commons?", c: ["A family sharing dinner", "A lake open to everyone being fished until no fish remain", "A farmer fencing his own field", "A town building a new library"], a: 1, k: "inference" },
      ],
    },
  ];

  /* ---------- Word parts (morphology), by grade ---------- */
  C.parts = {
    3: [
      { p: "un-", say: "un", m: "not", ex: [["unhappy", "not happy"], ["unsafe", "not safe"], ["unable", "not able"]] },
      { p: "re-", say: "ree", m: "again", ex: [["rebuild", "build again"], ["reread", "read again"], ["replay", "play again"]] },
      { p: "pre-", say: "pree", m: "before", ex: [["preview", "see before"], ["preheat", "heat before"], ["prepay", "pay before"]] },
      { p: "mis-", say: "miss", m: "wrongly", ex: [["misspell", "spell wrongly"], ["misplace", "put in the wrong place"], ["misread", "read wrongly"]] },
      { p: "-ful", say: "full", m: "full of", ex: [["hopeful", "full of hope"], ["joyful", "full of joy"], ["careful", "full of care"]] },
      { p: "-less", say: "less", m: "without", ex: [["fearless", "without fear"], ["endless", "without end"], ["careless", "without care"]] },
    ],
    4: [
      { p: "dis-", say: "diss", m: "not, or the opposite of", ex: [["disagree", "not agree"], ["disappear", "go out of sight"], ["dishonest", "not honest"]] },
      { p: "im-", say: "im", m: "not", ex: [["impossible", "not possible"], ["impatient", "not patient"], ["imperfect", "not perfect"]] },
      { p: "non-", say: "non", m: "not", ex: [["nonstop", "without stopping"], ["nonfiction", "writing that is not made up"], ["nonsense", "words that make no sense"]] },
      { p: "over-", say: "over", m: "too much", ex: [["overcook", "cook too much"], ["oversleep", "sleep too long"], ["overflow", "flow over the top"]] },
      { p: "-able", say: "able", m: "can be", ex: [["washable", "can be washed"], ["breakable", "can be broken"], ["readable", "can be read"]] },
      { p: "-ness", say: "ness", m: "the state of being", ex: [["kindness", "being kind"], ["darkness", "being dark"], ["sadness", "being sad"]] },
    ],
    5: [
      { p: "sub-", say: "sub", m: "under", ex: [["submarine", "a ship that travels under the sea"], ["subway", "a train that runs under the ground"], ["subzero", "below zero"]] },
      { p: "inter-", say: "inter", m: "between", ex: [["international", "between nations"], ["interact", "act with each other"], ["interrupt", "break in between"]] },
      { p: "trans-", say: "trans", m: "across", ex: [["transport", "carry across"], ["transfer", "move from one place to another"], ["transatlantic", "across the Atlantic"]] },
      { p: "tele", say: "telly", m: "far", ex: [["telescope", "a tool for seeing far away"], ["telephone", "sends sound far away"], ["television", "shows pictures from far away"]] },
      { p: "graph", say: "graph", m: "write or draw", ex: [["autograph", "your own written name"], ["paragraph", "a group of written sentences"], ["photograph", "a picture drawn with light"]] },
      { p: "port", say: "port", m: "carry", ex: [["portable", "able to be carried"], ["import", "carry into a country"], ["export", "carry out of a country"]] },
    ],
    6: [
      { p: "bio", say: "by oh", m: "life", ex: [["biology", "the study of life"], ["biography", "the story of a life"], ["antibiotic", "medicine that fights living germs"]] },
      { p: "geo", say: "jee oh", m: "earth", ex: [["geology", "the study of the earth"], ["geography", "the study of earth's lands and places"], ["geothermal", "heat from inside the earth"]] },
      { p: "photo", say: "photo", m: "light", ex: [["photograph", "a picture made with light"], ["photosynthesis", "how plants make food from light"], ["photon", "a tiny packet of light"]] },
      { p: "struct", say: "struct", m: "build", ex: [["construct", "to build"], ["structure", "something that is built"], ["destruction", "the act of tearing down"]] },
      { p: "rupt", say: "rupt", m: "break", ex: [["erupt", "break out"], ["interrupt", "break into"], ["rupture", "a break or burst"]] },
      { p: "aud", say: "awd", m: "hear", ex: [["audience", "people who listen"], ["audible", "able to be heard"], ["auditorium", "a room for listening"]] },
    ],
    7: [
      { p: "bene", say: "benny", m: "good", ex: [["benefit", "something good you gain"], ["beneficial", "helpful"], ["benevolent", "kind and good"]] },
      { p: "mal", say: "mal", m: "bad", ex: [["malfunction", "to work badly"], ["malnutrition", "poor nutrition"], ["malicious", "meaning to do harm"]] },
      { p: "chron", say: "kron", m: "time", ex: [["chronological", "in time order"], ["chronic", "lasting a long time"], ["synchronize", "make happen at the same time"]] },
      { p: "spec", say: "speck", m: "look", ex: [["inspect", "look at closely"], ["spectator", "someone who watches"], ["perspective", "a way of looking at something"]] },
      { p: "scrib / script", say: "scribe", m: "write", ex: [["describe", "tell or write about"], ["manuscript", "a handwritten or typed work"], ["inscription", "words carved or written on something"]] },
      { p: "ject", say: "jekt", m: "throw", ex: [["eject", "throw out"], ["reject", "throw back or refuse"], ["projectile", "an object thrown forward"]] },
    ],
    8: [
      { p: "anti-", say: "anti", m: "against", ex: [["antifreeze", "works against freezing"], ["antisocial", "against being with others"], ["antidote", "something that works against a poison"]] },
      { p: "hyper-", say: "hyper", m: "over, or too much", ex: [["hyperactive", "too active"], ["hyperbole", "extreme exaggeration"], ["hypersensitive", "too sensitive"]] },
      { p: "cred", say: "kred", m: "believe", ex: [["credible", "believable"], ["incredible", "hard to believe"], ["credentials", "proof that someone can be trusted"]] },
      { p: "path", say: "path", m: "feeling", ex: [["sympathy", "sharing someone's feelings"], ["empathy", "understanding how another person feels"], ["apathy", "a lack of feeling"]] },
      { p: "log / logy", say: "low jee", m: "word, or the study of", ex: [["dialogue", "words spoken between people"], ["zoology", "the study of animals"], ["monologue", "a long speech by one person"]] },
      { p: "morph", say: "morf", m: "form or shape", ex: [["metamorphosis", "a change of form"], ["amorphous", "without a clear shape"], ["morph", "to change form"]] },
    ],
  };

  /* ---------- Oral reading pace: 50th percentile words correct per minute ----------
     Grades 1 to 6: Hasbrouck & Tindal 2017 compiled norms. Grades 7 and 8: their 2006 table.
     [fall, winter, spring] */
  C.wcpm = {
    1: [null, 29, 60], 2: [50, 84, 100], 3: [83, 97, 112], 4: [94, 120, 133],
    5: [121, 133, 146], 6: [132, 145, 146], 7: [128, 136, 150], 8: [133, 146, 151],
  };

  /* ---------- Session length by age, in minutes ---------- */
  C.minutesForAge = function (age) {
    if (age <= 4) return 5;
    if (age === 5) return 8;
    if (age === 6) return 10;
    if (age === 7) return 12;
    if (age <= 9) return 15;
    if (age <= 11) return 18;
    return 20;
  };

  C.scenes = ["meadow", "beach", "night", "snow", "forest", "desert", "ocean", "space", "farm", "jungle", "castle", "dino", "garden", "city"];
  /* Words that set the scene: a story about a whale is drawn under the sea. */
  C.themes = {
    ocean: ["whale", "ocean", "sea", "fish", "shark", "octopus", "crab", "dolphin", "coral", "seal", "submarine", "mermaid", "jellyfish", "seahorse", "starfish", "wave", "underwater", "reef", "squid", "boat", "ship", "sail", "pirate", "diver"],
    beach: ["beach", "sand", "shell", "sandcastle", "bucket", "shore", "seashell", "surf", "towel", "swim"],
    space: ["space", "rocket", "moon", "planet", "astronaut", "alien", "comet", "mars", "orbit", "galaxy", "spaceship", "star", "stars", "telescope"],
    farm: ["farm", "cow", "pig", "hen", "chick", "barn", "tractor", "horse", "sheep", "goat", "duck", "farmer", "rooster", "hay", "lamb", "egg"],
    jungle: ["jungle", "monkey", "tiger", "parrot", "lion", "elephant", "snake", "vine", "gorilla", "zebra", "giraffe", "frog", "toucan", "sloth"],
    castle: ["castle", "king", "queen", "knight", "dragon", "princess", "prince", "crown", "wizard", "magic", "throne", "fairy"],
    dino: ["dinosaur", "dino", "fossil", "volcano", "rex", "dinosaurs", "egg", "bones"],
    garden: ["garden", "bug", "bee", "flower", "ant", "butterfly", "worm", "seed", "plant", "ladybug", "snail", "grow", "rose", "honey", "leaf", "leaves"],
    city: ["city", "bus", "train", "street", "car", "truck", "store", "town", "taxi", "road", "park", "school", "shop", "lemonade"],
    snow: ["snow", "winter", "ice", "sled", "cold", "penguin", "snowman", "frost", "skate", "polar", "mitten"],
    desert: ["desert", "camel", "cactus", "dune", "lizard", "sun", "hot", "dry"],
    night: ["night", "owl", "dark", "bed", "dream", "bat", "sleep", "moonlight", "lantern"],
    forest: ["forest", "woods", "tree", "trees", "bear", "deer", "fox", "squirrel", "camp", "tent", "kite", "hike", "path", "log"],
    meadow: ["meadow", "grass", "picnic", "field", "hill", "puppy", "dog", "cat", "kitten"],
  };
  C.sceneProps = {
    meadow: ["🌼", "🦋", "🐞", "🌷"], beach: ["⛱️", "🐚", "🦀", "🏖️"], night: ["🦉", "🌙", "✨", "🦇"], snow: ["⛄", "❄️", "🐧", "🌲"],
    forest: ["🌲", "🦊", "🍄", "🐿️"], desert: ["🌵", "🦎", "🐪", "☀️"], ocean: ["🐋", "🐠", "🐙", "🐢", "🦀", "🫧"], space: ["🚀", "🪐", "🌙", "⭐", "☄️"],
    farm: ["🐄", "🐖", "🚜", "🐔", "🌾"], jungle: ["🐒", "🦜", "🌴", "🐯", "🐍"], castle: ["🏰", "🐉", "👑", "🛡️"], dino: ["🦕", "🦖", "🌋", "🥚"],
    garden: ["🌻", "🐝", "🦋", "🐞", "🌷"], city: ["🏙️", "🚌", "🚦", "🚕"],
  };

  /* How to name a sound to a child: "the short o in hot". */
  C.soundNames = {
    A: "the short o in hot", "@": "the short a in cat", x: "the short u in cup", E: "the short e in bed", I: "the short i in sit",
    e: "the long a in cake", i: "the long e in see", Y: "the long i in kite", o: "the long o in home", u: "the long u in cube",
    R: "the er in her", U: "the oo in book", W: "the ow in cow", O: "the oy in boy",
  };
  /* Word pairs that differ in one sound, for setting two sounds side by side. In each pair the first
     word has the first sound of the key (key "Ax": hot, then hut). */
  C.pairs = {
    "@E": [["bad", "bed"], ["pan", "pen"], ["man", "men"], ["sat", "set"], ["tan", "ten"]],
    "EI": [["pen", "pin"], ["ten", "tin"], ["bet", "bit"], ["pet", "pit"], ["set", "sit"]],
    "Ii": [["ship", "sheep"], ["bit", "beat"], ["hit", "heat"], ["fill", "feel"], ["sit", "seat"]],
    "Ax": [["hot", "hut"], ["cot", "cut"], ["dog", "dug"], ["lock", "luck"], ["not", "nut"]],
    "@A": [["cat", "cot"], ["hat", "hot"], ["map", "mop"], ["sack", "sock"], ["tap", "top"]],
    "@x": [["cat", "cut"], ["bag", "bug"], ["hat", "hut"], ["fan", "fun"], ["cap", "cup"]],
    "e@": [["cape", "cap"], ["made", "mad"], ["tape", "tap"], ["cane", "can"], ["hate", "hat"]],
    "YI": [["kite", "kit"], ["bite", "bit"], ["pine", "pin"], ["ride", "rid"], ["fine", "fin"]],
    "oA": [["hope", "hop"], ["note", "not"], ["rode", "rod"], ["code", "cod"], ["robe", "rob"]],
    "ux": [["cube", "cub"], ["cute", "cut"], ["tube", "tub"], ["duke", "duck"]],
    "AE": [["far", "fair"], ["car", "care"], ["star", "stair"], ["bar", "bear"], ["are", "air"]],
    "ie": [["see", "say"], ["me", "may"], ["bee", "bay"], ["feet", "fate"], ["meet", "mate"]],
  };

  /* ---------- Reading rules, taught as real lessons ----------
     Each rule is taught the way a good tutor teaches it: say the rule in plain words, show it on real
     words (sounding each one out), set the rule against what happens without it, check the child can
     hear the difference, then read words and a sentence that use it.
     steps: what Pip says and shows, one screen each. show: { w } a word, with hl the letters to light,
       or { from, to } a word changing into another. out: a word Pip sounds out after speaking.
     check: pairs of words; Pip says the first, the child taps it.
     A "{1}" in a step is replaced by an example word from the lesson. */
  C.rules = {
    cvc: {
      title: "Sounds go together",
      idea: "Every letter makes a sound. Say each sound, then push the sounds together. That is blending.",
      steps: [
        { say: "Here is the biggest reading rule of all. Every letter makes a sound. To read a word, we say each sound, and then we push the sounds together. That is called blending.", show: { w: "{1}" } },
        { say: "Watch me blend. Listen to each sound, and then the whole word.", show: { w: "{1}", sweep: true }, out: "{1}" },
        { say: "Here is another word. Blend it with me.", show: { w: "{2}", sweep: true }, out: "{2}" },
        { say: "Look at the letter in the middle. It is a vowel. In short words like these, the vowel makes its short sound.", show: { w: "{1}", hl: [1] } },
        { say: "So when you see a new word, do not guess from the first letter. Say every sound, left to right, then push them together.", show: { w: "{3}", sweep: true }, out: "{3}" },
      ],
      check: [["sat", "sit"], ["pan", "pin"], ["tap", "tip"], ["map", "mop"], ["dog", "dig"], ["bed", "bad"], ["bug", "bag"], ["cup", "cap"], ["pet", "pot"], ["hot", "hut"], ["red", "rid"]],
    },
    double: {
      title: "Two letters, one sound",
      idea: "C K says k. Double letters say their sound just once.",
      steps: [
        { say: "Sometimes two letters stand side by side and make just one sound.", show: { w: "duck", hl: [2, 3] } },
        { say: "C and K together say k. Listen.", show: { w: "duck", hl: [2, 3] }, out: "duck" },
        { say: "We use C K at the end of a short word, right after a short vowel, like in duck, sock and kick.", show: { w: "sock", hl: [2, 3] }, out: "sock" },
        { say: "Double letters work the same way. Two L's say l, like in bell. Two S's say s, like in miss.", show: { w: "bell", hl: [2, 3] }, out: "bell" },
        { say: "So when you see two letters the same, say the sound just once.", show: { w: "miss", hl: [2, 3] }, out: "miss" },
      ],
      check: [["kick", "kit"], ["bell", "bet"], ["hiss", "hit"], ["back", "bat"], ["doll", "dot"]],
    },
    digraph: {
      title: "Letter teams with a new sound",
      idea: "S H, C H, T H and W H each make one new sound.",
      steps: [
        { say: "Some letters team up and make a brand new sound, a sound neither letter makes alone.", show: { w: "ship", hl: [0, 1] } },
        { say: "S and H together say sh, like when you tell someone to be quiet. Ship.", show: { w: "ship", hl: [0, 1] }, out: "ship" },
        { say: "C and H say ch, like a train going choo choo. Chip.", show: { w: "chip", hl: [0, 1] }, out: "chip" },
        { say: "T and H say th. Put the tip of your tongue between your teeth. Thin.", show: { w: "thin", hl: [0, 1] }, out: "thin" },
        { say: "W and H say w, like in when. When you see one of these teams, say one sound for both letters.", show: { w: "when", hl: [0, 1] }, out: "when" },
      ],
      check: [["ship", "sip"], ["chop", "cop"], ["thin", "tin"], ["shell", "sell"], ["chat", "cat"], ["shack", "sack"], ["chip", "hip"]],
    },
    blends: {
      title: "Blends: hear both sounds",
      idea: "In a blend, two consonants sit side by side and you hear both.",
      steps: [
        { say: "In a blend, two consonants sit side by side, and you hear both of them.", show: { w: "stop", hl: [0, 1] } },
        { say: "S and T. You hear the s, and you hear the t. Stop.", show: { w: "stop", hl: [0, 1] }, out: "stop" },
        { say: "Blends can be at the end of a word too. M and P, in jump.", show: { w: "jump", hl: [2, 3] }, out: "jump" },
        { say: "Do not skip a sound. Watch what happens if the r goes missing.", show: { from: "frog", to: "fog", hl: [1] } },
        { say: "Frog has an f and an r. Fog is a different word. Say every sound.", show: { w: "frog", hl: [0, 1] }, out: "frog" },
      ],
      check: [["frog", "fog"], ["stop", "top"], ["jump", "jug"], ["clap", "cap"], ["hand", "had"]],
    },
    ngnk: {
      title: "ng and nk",
      idea: "N G says the end of ring. N K says the end of pink.",
      steps: [
        { say: "N and G at the end of a word make the sound at the end of ring. Your voice goes up into your nose.", show: { w: "ring", hl: [2, 3] }, out: "ring" },
        { say: "Sing. King. Long.", show: { w: "sing", hl: [2, 3] }, out: "sing" },
        { say: "N and K make the sound at the end of pink.", show: { w: "pink", hl: [2, 3] }, out: "pink" },
        { say: "Bank. Think. Look for these at the end of a word.", show: { w: "bank", hl: [2, 3] }, out: "bank" },
      ],
      check: [["sing", "sin"], ["pink", "pick"], ["bang", "bag"], ["thank", "than"], ["wing", "win"]],
    },
    vce: {
      title: "Magic E",
      idea: "An E at the end is silent, and it makes the vowel say its name.",
      steps: [
        { say: "Here is a famous rule. Magic E. When an E comes at the end of a word, the E is silent. We do not say it.", show: { w: "cape", hl: [3] } },
        { say: "But the E has a job. It makes the vowel say its name. Watch. Cap.", show: { w: "cap", hl: [1] }, out: "cap" },
        { say: "Now add an E. Cape. The a says its name, ay.", show: { from: "cap", to: "cape", hl: [1, 3] }, out: "cape" },
        { say: "Kit. Add an E. Kite. The i says its name, eye.", show: { from: "kit", to: "kite", hl: [1, 3] }, out: "kite" },
        { say: "Hop. Add an E. Hope. The o says its name, oh.", show: { from: "hop", to: "hope", hl: [1, 3] }, out: "hope" },
        { say: "So when you see a vowel, then one consonant, then an E at the end: the vowel says its name, and the E stays quiet.", show: { w: "{1}", hl: [] }, out: "{1}" },
      ],
      check: [["cape", "cap"], ["kit", "kite"], ["made", "mad"], ["hope", "hop"], ["cub", "cube"], ["pine", "pin"]],
    },
    vteam1: {
      title: "Vowel teams: ai, ay, ee, ea",
      idea: "When two vowels go walking, the first one does the talking.",
      steps: [
        { say: "When two vowels go walking, the first one does the talking. It says its name, and the second one stays quiet.", show: { w: "rain", hl: [1, 2] } },
        { say: "A and I say ay, like in rain.", show: { w: "rain", hl: [1, 2] }, out: "rain" },
        { say: "A and Y say ay too. You see A Y at the end of a word, like in play.", show: { w: "play", hl: [2, 3] }, out: "play" },
        { say: "E and E say ee, like in tree.", show: { w: "tree", hl: [2, 3] }, out: "tree" },
        { say: "E and A often say ee too, like in eat.", show: { w: "eat", hl: [0, 1] }, out: "eat" },
      ],
      check: [["rain", "ran"], ["meat", "met"], ["paint", "pant"], ["feet", "fit"], ["wait", "wit"]],
    },
    vteam2: {
      title: "oa, ow, igh and y",
      idea: "O A and O W say oh. I G H says eye. Y at the end can say eye or ee.",
      steps: [
        { say: "O and A say oh, like in boat. The o says its name and the a stays quiet.", show: { w: "boat", hl: [1, 2] }, out: "boat" },
        { say: "O and W can say oh too, like in snow.", show: { w: "snow", hl: [2, 3] }, out: "snow" },
        { say: "I, G, H. Three letters, one sound. They say eye, like in night.", show: { w: "night", hl: [1, 2, 3] }, out: "night" },
        { say: "Y at the end of a word works as a vowel. In a short word it says eye, like in fly.", show: { w: "fly", hl: [2] }, out: "fly" },
        { say: "In a longer word, Y at the end says ee, like in happy.", show: { w: "happy", hl: [4] }, out: "happy" },
      ],
      check: [["boat", "bat"], ["light", "lit"], ["coat", "cot"], ["fly", "flee"], ["road", "rod"]],
    },
    rctrl: {
      title: "Bossy R",
      idea: "When R comes right after a vowel, it changes the vowel's sound.",
      steps: [
        { say: "When R comes right after a vowel, the R is bossy. It changes the vowel's sound.", show: { w: "car", hl: [1, 2] } },
        { say: "A R says ar, like in car.", show: { w: "car", hl: [1, 2] }, out: "car" },
        { say: "Watch the R change a word. Cat. Cart.", show: { from: "cat", to: "cart", hl: [2] }, out: "cart" },
        { say: "O R says or, like in corn.", show: { w: "corn", hl: [1, 2] }, out: "corn" },
        { say: "E R, I R and U R all say the same sound, er. Her. Bird. Turn.", show: { w: "bird", hl: [1, 2] }, out: "bird" },
      ],
      check: [["car", "cat"], ["barn", "ban"], ["park", "pack"], ["bird", "bid"], ["fork", "fog"]],
    },
    diph: {
      title: "Vowel teams with new sounds",
      idea: "OO, OU, OW, OI, OY and AW make new vowel sounds.",
      steps: [
        { say: "Some vowel teams make a brand new sound.", show: { w: "moon", hl: [1, 2] } },
        { say: "O O says oo, like in moon. Sometimes it says the shorter oo, like in book.", show: { w: "moon", hl: [1, 2] }, out: "moon" },
        { say: "O U and O W can say ow, like when you bump your toe. Out. Cow.", show: { w: "cow", hl: [1, 2] }, out: "cow" },
        { say: "O I and O Y say oy. Coin. Boy.", show: { w: "boy", hl: [1, 2] }, out: "boy" },
        { say: "A W and A U say aw. Saw. Haul.", show: { w: "saw", hl: [1, 2] }, out: "saw" },
      ],
      check: [["cow", "coat"], ["coin", "cone"], ["saw", "say"], ["out", "oat"], ["boy", "bay"]],
    },
    softsilent: {
      title: "Soft c and g, and silent letters",
      idea: "C before E, I or Y says s. G before E, I or Y often says j. Some letters stay silent.",
      steps: [
        { say: "C usually says k, like in cat. But when C comes before E, I or Y, it goes soft and says s.", show: { w: "face", hl: [2] }, out: "face" },
        { say: "Listen. Race. City. Ice.", show: { w: "city", hl: [0] }, out: "city" },
        { say: "G usually says g, like in go. Before E, I or Y, it often says j. Page. Giant.", show: { w: "page", hl: [2] }, out: "page" },
        { say: "Some letters are silent. K before N: knee. W before R: write. B after M: lamb.", show: { w: "knee", hl: [0] }, out: "knee" },
      ],
      check: [["race", "rake"], ["cage", "cake"], ["face", "fake"], ["huge", "hug"], ["rice", "rick"], ["page", "peg"]],
    },
    endings: {
      title: "Word endings",
      idea: "Endings change a word a little. Always read the ending.",
      steps: [
        { say: "Endings change a word a little. S means more than one. Cat. Cats.", show: { from: "cat", to: "cats", hl: [3] }, out: "cats" },
        { say: "E D means it already happened. It can sound three ways. Jumped ends with a t sound.", show: { w: "jumped", hl: [4, 5] }, out: "jumped" },
        { say: "Played ends with a d sound. Wanted ends with ed.", show: { w: "wanted", hl: [4, 5] }, out: "wanted" },
        { say: "I N G means it is happening right now. Jump. Jumping.", show: { from: "jump", to: "jumping", hl: [4, 5, 6] }, out: "jumping" },
        { say: "Read the whole word, ending and all. Jumped, not jump.", show: { w: "jumped", hl: [4, 5] } },
      ],
      check: [["jumped", "jump"], ["helped", "help"], ["playing", "play"], ["cats", "cat"], ["wanted", "want"]],
    },
    multi: {
      title: "Long words in chunks",
      idea: "Every syllable has one vowel sound. Read each chunk, then put them together.",
      steps: [
        { say: "Long words are made of chunks called syllables. Every syllable has one vowel sound.", show: { w: "rab·bit" } },
        { say: "To read a long word, find the chunks, read each one, then put them together.", show: { w: "rab·bit" }, out: "rabbit" },
        { say: "When two consonants sit between two vowels, split between them. Nap. Kin. Napkin.", show: { w: "nap·kin" }, out: "napkin" },
        { say: "When a chunk ends with a vowel, the vowel usually says its name. Ro. Bot. Robot.", show: { w: "ro·bot" }, out: "robot" },
      ],
      check: [["basket", "blanket"], ["picnic", "panic"], ["robot", "rabbit"], ["napkin", "kitten"]],
    },
    affix: {
      title: "Word parts",
      idea: "Prefixes go at the start, suffixes at the end. Find the parts you know.",
      steps: [
        { say: "Many long words are built from parts. Find the parts you know, and the word gets easier.", show: { w: "un·hap·py", hl: [0, 1] } },
        { say: "A prefix sits at the front and changes the meaning. U N means not. Unhappy means not happy.", show: { w: "un·hap·py", hl: [0, 1] }, out: "unhappy" },
        { say: "R E means again. Redo means do it again.", show: { w: "re·do", hl: [0, 1] }, out: "redo" },
        { say: "A suffix sits at the end. F U L means full of. Helpful means full of help.", show: { w: "help·ful", hl: [5, 6, 7] }, out: "helpful" },
        { say: "T I O N says shun. Action.", show: { w: "ac·tion", hl: [3, 4, 5, 6] }, out: "action" },
      ],
      check: [["unlock", "lock"], ["redo", "do"], ["helpful", "help"], ["replay", "play"], ["unhappy", "happy"]],
    },
  };
  C.interests = ["animals", "space", "sports", "dinosaurs", "trucks and trains", "the ocean", "fairy tales", "robots", "nature", "cooking", "music", "mysteries", "superheroes", "inventions"];
  /* One sticker for every finished session, in this order. */
  /* ---------- Rewards ----------
     Stickers live in albums. Each finished session earns one, picked by the reader from three,
     with two of the three from the album that matches the day's story when there is one. */
  C.albums = [
    { id: "ocean", name: "Ocean", scene: ["ocean", "beach"], items: ["🐋", "🐠", "🐙", "🐢", "🦀", "🐬", "🦈", "🐚"] },
    { id: "forest", name: "Forest", scene: ["forest", "night", "meadow"], items: ["🦊", "🦉", "🐿️", "🍄", "🌲", "🦔", "🐻", "🦌"] },
    { id: "space", name: "Space", scene: ["space"], items: ["🚀", "🪐", "🌙", "⭐", "☄️", "🛸", "🌍", "🔭"] },
    { id: "farm", name: "Farm", scene: ["farm"], items: ["🐄", "🐖", "🐔", "🚜", "🐑", "🐴", "🌾", "🥕"] },
    { id: "jungle", name: "Jungle", scene: ["jungle", "desert"], items: ["🐒", "🦜", "🐯", "🐍", "🦁", "🐘", "🦒", "🌴"] },
    { id: "castle", name: "Castle", scene: ["castle"], items: ["🏰", "🐉", "👑", "🛡️", "🧙", "🦄", "🗝️", "💎"] },
    { id: "dino", name: "Dinosaurs", scene: ["dino"], items: ["🦕", "🦖", "🌋", "🥚", "🦴", "🌿", "🐊", "🦎"] },
    { id: "garden", name: "Garden", scene: ["garden"], items: ["🌻", "🐝", "🦋", "🐞", "🌷", "🐌", "🐛", "🍓"] },
    { id: "treats", name: "Treats", scene: ["city"], items: ["🧁", "🍪", "🍉", "🍎", "🍦", "🍩", "🥞", "🍕"] },
    { id: "play", name: "Play", scene: ["snow"], items: ["⚽", "🎈", "🪁", "🎸", "🎨", "🛼", "🎪", "🎺"] },
  ];
  /* Star prizes: a trophy each time the star total passes one of these. */
  C.prizes = [
    { at: 10, icon: "✨", name: "First Sparkle" }, { at: 25, icon: "🥉", name: "Bronze Star" }, { at: 50, icon: "🥈", name: "Silver Star" },
    { at: 75, icon: "🥇", name: "Gold Star" }, { at: 100, icon: "🌠", name: "Star Catcher" }, { at: 150, icon: "🎖️", name: "Rocket Reader" },
    { at: 200, icon: "🦸", name: "Super Reader" }, { at: 300, icon: "🏆", name: "Trail Hero" }, { at: 400, icon: "🧙", name: "Word Wizard" },
    { at: 500, icon: "👑", name: "Reading Champion" }, { at: 750, icon: "🐲", name: "Legend" }, { at: 1000, icon: "🌟", name: "Story Master" },
  ];
  /* Badges for things other than stars. */
  C.badges = [
    { id: "day1", icon: "🥾", name: "First Trail Day", kind: "sessions", at: 1 }, { id: "day5", icon: "🎒", name: "5 Trail Days", kind: "sessions", at: 5 },
    { id: "day10", icon: "🧭", name: "10 Trail Days", kind: "sessions", at: 10 }, { id: "day25", icon: "⛺", name: "25 Trail Days", kind: "sessions", at: 25 },
    { id: "day50", icon: "🏔️", name: "50 Trail Days", kind: "sessions", at: 50 },
    { id: "row3", icon: "🔥", name: "3 Days in a Row", kind: "streak", at: 3 }, { id: "row5", icon: "🔥", name: "5 Days in a Row", kind: "streak", at: 5 },
    { id: "row7", icon: "🌈", name: "A Whole Week", kind: "streak", at: 7 }, { id: "row14", icon: "⚡", name: "Two Weeks in a Row", kind: "streak", at: 14 },
    { id: "fix5", icon: "🔧", name: "Word Fixer", kind: "fixed", at: 5 }, { id: "fix20", icon: "🛠️", name: "Master Fixer", kind: "fixed", at: 20 },
    { id: "abc", icon: "🔤", name: "Alphabet Ace", kind: "letters", at: 26 },
    { id: "perfect", icon: "💯", name: "Perfect Read", kind: "perfect", at: 1 },
    { id: "trail1", icon: "🏕️", name: "Trail Finished", kind: "trails", at: 1 }, { id: "trail3", icon: "🗻", name: "3 Trails Finished", kind: "trails", at: 3 },
    { id: "album1", icon: "📒", name: "Album Complete", kind: "albums", at: 1 }, { id: "album3", icon: "📚", name: "3 Albums Complete", kind: "albums", at: 3 },
  ];
  C.stickers = ["🦋", "🐢", "🌈", "🚀", "🦖", "🐬", "🍄", "🎈", "🦉", "🐞", "🌻", "⚽", "🎸", "🐙", "🦄", "🍉", "⛺", "🎨", "🐧", "🌟", "🧁", "🪁", "🐳", "🎪", "🦜", "🌵", "🍓", "🏆", "🐝", "🚂", "🦁", "🍪", "🛶", "🐸", "🎺", "🌙", "🦕", "🍎", "🧭", "👑"];
  C.avatars = ["🦊", "🐻", "🐼", "🦁", "🐸", "🐙", "🦉", "🐢", "🦄", "🐬", "🦖", "🚀"];

  /* ---------- Little books: decodable stories for the phonics stops ----------
     Three per stop, written only with that stop's taught letters and patterns plus its heart
     words (checked by the tests), each with a picture per page and two questions. A book is read
     once its letters have all been introduced. Built in, so no story key is needed. */
  C.books = {
    0: [
      { id: "b0a", title: "Pip in a Pan", emoji: "🦊 🍳", pages: [
        { t: "Pip sat.", e: "🦊" }, { t: "Nan sat.", e: "👧" }, { t: "Pip sat in a pan!", e: "🦊 🍳" }, { t: "Nan pats Pip.", e: "👧 🦊" }, { t: "Pip naps in the pan.", e: "🦊 😴 🍳" }],
        questions: [{ q: "Where did Pip sit?", c: ["In a pan", "In a tin", "In a pit"], a: 0, k: "detail" }, { q: "What did Pip do at the end?", c: ["Pip naps", "Pip taps", "Pip sips"], a: 0, k: "detail" }] },
      { id: "b0b", title: "Tap, Tap, Tap", emoji: "🥫 👆", pages: [
        { t: "Nat taps a tin.", e: "👦 🥫" }, { t: "Tap, tap, tap!", e: "👆 🥫" }, { t: "Pip sits.", e: "🦊" }, { t: "Pip taps the tin.", e: "🦊 🥫" }, { t: "I tap it, Nat!", e: "🦊 👆" }],
        questions: [{ q: "What did Nat tap?", c: ["A tin", "A pan", "A pin"], a: 0, k: "detail" }, { q: "Who sits?", c: ["Pip", "Nan", "Nat"], a: 0, k: "detail" }] },
      { id: "b0c", title: "Pip Naps", emoji: "🦊 😴", pages: [
        { t: "Pip naps.", e: "🦊 😴" }, { t: "Nat taps Pip.", e: "👦 👆 🦊" }, { t: "Tap, tap.", e: "👆" }, { t: "Pip sits.", e: "🦊" }, { t: "Pip nips at Nat!", e: "🦊 😮" }, { t: "Nat pats Pip.", e: "👦 🦊 ❤️" }],
        questions: [{ q: "What did Pip do first?", c: ["Pip naps", "Pip sips", "Pip sits"], a: 0, k: "detail" }, { q: "What did Nat do at the end?", c: ["Nat pats Pip", "Nat taps a tin", "Nat sits in a pan"], a: 0, k: "detail" }] },
    ],
    1: [
      { id: "b1a", title: "Dad and the Dog", emoji: "👨 🐶", pages: [
        { t: "Dad got a dog.", e: "👨 🐶" }, { t: "The dog is Tip.", e: "🐶" }, { t: "Tip can dig.", e: "🐶 ⛏️" }, { t: "Tip digs in a pot.", e: "🐶 🪴" }, { t: "Mom is mad!", e: "👩 😠" }, { t: "Tip naps on a mat.", e: "🐶 😴" }],
        questions: [{ q: "What did Tip dig in?", c: ["A pot", "A cap", "A map"], a: 0, k: "detail" }, { q: "How did Mom feel?", c: ["Mad", "Sad"], a: 0, k: "inference" }] },
      { id: "b1b", title: "The Cat and the Cap", emoji: "🐱 🧢", pages: [
        { t: "A cat sat on a cap.", e: "🐱 🧢" }, { t: "Kim got the cap.", e: "👧 🧢" }, { t: "The cat is sad.", e: "🐱 😢" }, { t: "Kim pats the cat.", e: "👧 🐱" }, { t: "The cat naps on the cap.", e: "🐱 😴 🧢" }],
        questions: [{ q: "What did the cat sit on?", c: ["A cap", "A mop", "A pan"], a: 0, k: "detail" }, { q: "Why was the cat sad?", c: ["Kim got the cap", "It was wet", "It had no dog"], a: 0, k: "inference" }] },
      { id: "b1c", title: "A Pig in a Pot", emoji: "🐷 🍲", pages: [
        { t: "Tom and Dan dig.", e: "👦 👦 ⛏️" }, { t: "Dan got a pot.", e: "👦 🍲" }, { t: "A pig is in the pot!", e: "🐷 🍲" }, { t: "The pig did not nap.", e: "🐷" }, { t: "The pig got on top.", e: "🐷 ⬆️" }, { t: "Tom and Dan sat.", e: "👦 👦" }],
        questions: [{ q: "What was in the pot?", c: ["A pig", "A cat", "A dog"], a: 0, k: "detail" }, { q: "Where did the pig get?", c: ["On top", "In a pit", "On a mat"], a: 0, k: "detail" }] },
    ],
    2: [
      { id: "b2a", title: "The Red Hen", emoji: "🐔 🐛", pages: [
        { t: "A red hen sat on a log.", e: "🐔 🪵" }, { t: "The hen had ten bugs.", e: "🐔 🐛" }, { t: "A big rat ran up.", e: "🐀" }, { t: "The rat got a bug!", e: "🐀 🐛" }, { t: "The hen was mad.", e: "🐔 😠" }, { t: "Run, rat, run!", e: "🐀 💨" }],
        questions: [{ q: "What did the hen have?", c: ["Ten bugs", "Ten nuts", "Ten cups"], a: 0, k: "detail" }, { q: "Why was the hen mad?", c: ["The rat got a bug", "It was hot", "She had no log"], a: 0, k: "inference" }] },
      { id: "b2b", title: "Fun in the Sun", emoji: "☀️ 🐶", pages: [
        { t: "Meg and Ben run in the sun.", e: "👧 👦 ☀️" }, { t: "Ben has a red bun.", e: "👦 🍞" }, { t: "Meg has a cup.", e: "👧 ☕" }, { t: "We sit on a rug.", e: "🧺" }, { t: "The pup gets the bun!", e: "🐶 🍞" }, { t: "Ben and Meg hug the pup.", e: "🤗 🐶" }],
        questions: [{ q: "What did the pup get?", c: ["The bun", "The cup", "The rug"], a: 0, k: "detail" }, { q: "Where did they sit?", c: ["On a rug", "On a bus", "In a tub"], a: 0, k: "detail" }] },
      { id: "b2c", title: "Gus on the Bus", emoji: "🚌 🥵", pages: [
        { t: "Gus gets on the bus.", e: "🧒 🚌" }, { t: "The bus is hot.", e: "🚌 🥵" }, { t: "Gus has a fan.", e: "🧒 🌬️" }, { t: "He can fan the men.", e: "🌬️ 👨 👨" }, { t: "The men had fun!", e: "😄" }],
        questions: [{ q: "How was the bus?", c: ["Hot", "Big", "Red"], a: 0, k: "detail" }, { q: "What did Gus do with the fan?", c: ["He fanned the men", "He hid it", "He sat on it"], a: 0, k: "detail" }] },
    ],
    3: [
      { id: "b3a", title: "The Fox in the Box", emoji: "🦊 📦", pages: [
        { t: "A fox got in a box.", e: "🦊 📦" }, { t: "Max said, \"Is the fox in the box?\"", e: "👦 ❓" }, { t: "Yes! The fox sat in the box.", e: "🦊 📦" }, { t: "Six bugs got in the box!", e: "🐛 📦" }, { t: "Yum, yum, said the fox.", e: "🦊 😋" }],
        questions: [{ q: "What did the fox get in?", c: ["A box", "A van", "A jug"], a: 0, k: "detail" }, { q: "How many bugs got in?", c: ["Six", "Ten"], a: 0, k: "detail" }] },
      { id: "b3b", title: "Jan and the Jet", emoji: "✈️ 🔧", pages: [
        { t: "Jan has a red jet.", e: "👧 ✈️" }, { t: "The jet can zip and zap!", e: "✈️ ⚡" }, { t: "Jan and Max jog.", e: "👧 👦 🏃" }, { t: "It is wet!", e: "💧" }, { t: "The jet is in the mud.", e: "✈️ 🟤" }, { t: "Max can fix it.", e: "👦 🔧" }],
        questions: [{ q: "What did Jan have?", c: ["A red jet", "A red van", "A red box"], a: 0, k: "detail" }, { q: "Who can fix it?", c: ["Max", "Jan", "The fox"], a: 0, k: "detail" }] },
      { id: "b3c", title: "The Vet", emoji: "🐶 👩‍⚕️", pages: [
        { t: "My pup is sad.", e: "🐶 😢" }, { t: "We get in the van.", e: "🚐" }, { t: "The vet is Val.", e: "👩‍⚕️" }, { t: "Val pets the pup.", e: "👩‍⚕️ 🐶" }, { t: "The pup wags.", e: "🐶 🐾" }, { t: "Yes! The pup is not sad!", e: "🐶 😄" }],
        questions: [{ q: "Who is the vet?", c: ["Val", "Jan", "Max"], a: 0, k: "detail" }, { q: "How did the pup feel at the end?", c: ["Not sad", "Sad", "Mad"], a: 0, k: "inference" }] },
    ],
    4: [
      { id: "b4a", title: "Jack and the Ball", emoji: "⚽ 🦆", pages: [
        { t: "Jack has a red ball.", e: "👦 ⚽" }, { t: "He kicks the ball up the hill.", e: "⚽ ⛰️" }, { t: "The ball fell back!", e: "⚽ ⬇️" }, { t: "It hit a duck.", e: "🦆" }, { t: "Quack, quack! said the duck.", e: "🦆 💬" }, { t: "Jack gets the ball and runs.", e: "👦 ⚽ 🏃" }],
        questions: [{ q: "What did the ball hit?", c: ["A duck", "A doll", "A bell"], a: 0, k: "detail" }, { q: "Where did Jack kick the ball?", c: ["Up the hill", "In a well", "On a deck"], a: 0, k: "detail" }] },
      { id: "b4b", title: "The Bell", emoji: "🔔 🧱", pages: [
        { t: "Tess has a small bell.", e: "👧 🔔" }, { t: "The bell fell off the wall!", e: "🔔 🧱" }, { t: "It fell on a rock.", e: "🔔 🪨" }, { t: "Tess picks it up.", e: "👧 🔔" }, { t: "Tess will fix the bell.", e: "👧 🔧" }],
        questions: [{ q: "Where did the bell fall from?", c: ["The wall", "The hill", "The deck"], a: 0, k: "detail" }, { q: "Who will fix it?", c: ["Tess", "Bill", "Jack"], a: 0, k: "detail" }] },
      { id: "b4c", title: "Buzz!", emoji: "🐝 🧦", pages: [
        { t: "A bug can buzz.", e: "🐝" }, { t: "Buzz, buzz, buzz!", e: "🐝 💬" }, { t: "The bug is on Nick's sock.", e: "🐝 🧦" }, { t: "Nick kicks his leg.", e: "👦 🦵" }, { t: "Off, bug, off!", e: "🐝 💨" }, { t: "The bug is back on the doll.", e: "🐝 🪆" }],
        questions: [{ q: "Where was the bug?", c: ["On a sock", "On a bell", "On a rock"], a: 0, k: "detail" }, { q: "What did the bug do?", c: ["Buzz", "Quack", "Yell"], a: 0, k: "detail" }] },
    ],
    5: [
      { id: "b5a", title: "The Fish Shop", emoji: "🐟 🍟", pages: [
        { t: "Josh and Beth go to the fish shop.", e: "👦 👧 🐟" }, { t: "They get a fish and chips.", e: "🐟 🍟" }, { t: "Josh has a big dish.", e: "👦 🍽️" }, { t: "Then a cat runs in!", e: "🐱 🏃" }, { t: "The cat gets the fish!", e: "🐱 🐟" }, { t: "\"That cat!\" said Beth.", e: "👧 😮" }],
        questions: [{ q: "What did they get?", c: ["A fish and chips", "A ship", "A shell"], a: 0, k: "detail" }, { q: "Who got the fish?", c: ["The cat", "Josh", "Beth"], a: 0, k: "detail" }] },
      { id: "b5b", title: "Bath Time", emoji: "🛁 🚢", pages: [
        { t: "Chad will not get in the bath.", e: "👦 🛁" }, { t: "Mom said, \"Get in the bath!\"", e: "👩 🛁" }, { t: "Chad gets in with his ship.", e: "👦 🚢" }, { t: "Then the dog gets in!", e: "🐶 🛁" }, { t: "Such a mess!", e: "💦" }, { t: "Chad and the dog are wet.", e: "👦 🐶 💧" }],
        questions: [{ q: "What did Chad take in the bath?", c: ["His ship", "His fish", "His shell"], a: 0, k: "detail" }, { q: "Who got in the bath with Chad?", c: ["The dog", "The cat", "Mom"], a: 0, k: "detail" }] },
      { id: "b5c", title: "The Moth", emoji: "🦋 🏚️", pages: [
        { t: "A moth is on the shed.", e: "🦋 🏚️" }, { t: "Seth checks the moth.", e: "👦 🦋" }, { t: "It is thin and tan.", e: "🦋" }, { t: "Then it is on Seth's chin!", e: "👦 🦋" }, { t: "\"Hush,\" said Seth.", e: "🤫" }, { t: "The moth sits with him.", e: "👦 🦋 💛" }],
        questions: [{ q: "Where did the moth go?", c: ["On Seth's chin", "On a dish", "On a ship"], a: 0, k: "detail" }, { q: "What color was the moth?", c: ["Tan", "Red", "Pink"], a: 0, k: "detail" }] },
    ],
    6: [
      { id: "b6a", title: "The Frog in the Pond", emoji: "🐸 🪵", pages: [
        { t: "A frog sat on a log in the pond.", e: "🐸 🪵" }, { t: "It went jump, jump, jump!", e: "🐸 💨" }, { t: "Fran held a net.", e: "👧 🥅" }, { t: "The frog was fast.", e: "🐸 ⚡" }, { t: "It swam to the sand.", e: "🐸 🏖️" }, { t: "Fran and the frog are glad.", e: "👧 🐸 😄" }],
        questions: [{ q: "Where did the frog sit?", c: ["On a log", "On a rock", "On a sled"], a: 0, k: "detail" }, { q: "Where did it swim to?", c: ["The sand", "The camp", "The desk"], a: 0, k: "detail" }] },
      { id: "b6b", title: "Camp", emoji: "⛺ 🔦", pages: [
        { t: "Stan and Greg went to camp.", e: "👦 👦 ⛺" }, { t: "They held a lamp.", e: "🔦" }, { t: "Greg lost his hat in the wind.", e: "🎩 💨" }, { t: "Stan ran fast and got it.", e: "👦 🏃 🎩" }, { t: "Then they had lunch on a bench.", e: "🥪 🪑" }, { t: "Camp is the best!", e: "⛺ ⭐" }],
        questions: [{ q: "What did Greg lose?", c: ["His hat", "His lamp", "His drum"], a: 0, k: "detail" }, { q: "Where did they have lunch?", c: ["On a bench", "On a raft", "On a sled"], a: 0, k: "detail" }] },
      { id: "b6c", title: "The Black Truck", emoji: "🛻 🟤", pages: [
        { t: "Brad has a black truck.", e: "👦 🛻" }, { t: "It is stuck in the mud!", e: "🛻 🟤" }, { t: "Brad must get help.", e: "👦 📣" }, { t: "Dad and Fred lift the truck.", e: "👨 👨 🛻" }, { t: "The truck is not stuck!", e: "🛻 ✅" }, { t: "Brad claps his hands.", e: "👦 👏" }],
        questions: [{ q: "What was stuck?", c: ["A black truck", "A red sled", "A raft"], a: 0, k: "detail" }, { q: "Who helped lift it?", c: ["Dad and Fred", "Fran and Stan", "The frog"], a: 0, k: "detail" }] },
    ],
    7: [
      { id: "b7a", title: "The King's Ring", emoji: "🤴 💍", pages: [
        { t: "The king has a pink ring.", e: "🤴 💍" }, { t: "The ring fell in the sink!", e: "💍 🚰" }, { t: "The king sang a sad song.", e: "🤴 🎵 😢" }, { t: "Hank can help.", e: "👦" }, { t: "Hank gets the ring from the sink.", e: "👦 💍" }, { t: "\"Thank you!\" said the king.", e: "🤴 😄" }],
        questions: [{ q: "Where did the ring fall?", c: ["In the sink", "In the trunk", "In a tank"], a: 0, k: "detail" }, { q: "Who got the ring?", c: ["Hank", "Frank", "The skunk"], a: 0, k: "detail" }] },
      { id: "b7b", title: "The Skunk", emoji: "🦨 📦", pages: [
        { t: "A skunk is in the junk.", e: "🦨 📦" }, { t: "It is black.", e: "🦨" }, { t: "Frank wants to pet it.", e: "👦 🦨" }, { t: "\"Do not pet a skunk!\" said Mom.", e: "👩 ✋" }, { t: "What a stink!", e: "🦨 💨" }, { t: "Frank and Mom run fast.", e: "👦 👩 🏃" }],
        questions: [{ q: "Where was the skunk?", c: ["In the junk", "In the sink", "On a swing"], a: 0, k: "detail" }, { q: "Who said not to pet it?", c: ["Mom", "Frank", "The king"], a: 0, k: "detail" }] },
      { id: "b7c", title: "Swing and Sing", emoji: "🎵 🥛", pages: [
        { t: "Jill and Kim swing.", e: "👧 👧" }, { t: "They sing a long song.", e: "🎵" }, { t: "Then they drink milk.", e: "🥛" }, { t: "Honk, honk! It is Dad's truck.", e: "🛻 📯" }, { t: "\"Come in for lunch!\"", e: "👨 🥪" }, { t: "\"Thank you, Dad!\"", e: "👧 👧 😄" }],
        questions: [{ q: "What did they drink?", c: ["Milk", "Juice", "Tea"], a: 0, k: "detail" }, { q: "Whose truck honked?", c: ["Dad's", "Mom's", "The king's"], a: 0, k: "detail" }] },
    ],
  };

  /* ---------- Trails: one per grade. Filled in after the levels are built. ---------- */
  C.trails = [
    { name: "Pre-K trail", from: 0, to: 0 }, { name: "Kindergarten trail", from: 1, to: 7 },
    { name: "Grade 1 trail", from: 8, to: 12 }, { name: "Grade 2 trail", from: 13, to: 18 },
    { name: "Grade 3 trail", from: 19, to: 19 }, { name: "Grade 4 trail", from: 20, to: 20 },
    { name: "Grade 5 trail", from: 21, to: 21 }, { name: "Grade 6 trail", from: 22, to: 22 },
    { name: "Grade 7 trail", from: 23, to: 23 }, { name: "Grade 8 trail", from: 24, to: 24 },
  ];

  /* ---------- The trail: every level in order ---------- */
  C.levels = [{ id: "pre", kind: "pre", name: "Sound play", sub: "rhymes and first letters", band: "Pre-K" }]
    .concat(C.units.map((u, i) => ({ id: u.id, kind: "unit", unit: i, name: u.name, sub: u.sub, band: u.band })))
    .concat([3, 4, 5, 6, 7, 8].map((g) => ({ id: "g" + g, kind: "grade", grade: g, name: "Grade " + g + " reading", sub: "fluency, word parts, understanding", band: "Grade " + g })));
})(typeof window !== "undefined" ? window : globalThis);
