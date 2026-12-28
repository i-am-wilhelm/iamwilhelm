// Out Loud: what gets said. Each slide: section (0-7 in A B A B C A B D), bars, words (/ marks the beat a phrase lands on), picture, mix.
// v: picture id in wall.js. m: how loud each part plays (k kick, b 808, s snare, h hats, m melody, p pad, n door sounds). cut: phrase at which the beat stops.
export const SAY=[
{x:0,b:4,t:'Men want a woman/who can hold the value/of being picked.',v:'one',m:{k:0,b:0,s:0,h:.5,p:.4}},
{x:0,b:2,t:'Gentlemen,/that one is ours.',v:'ours'},
{x:0,b:4,t:'We rarely say it out loud, because it comes out as/half a compliment/and half a complaint,/and somebody always hears the wrong half.',v:'halves'},
{x:0,b:2,t:'Give me a few minutes/and you’ll have both halves.',v:'both'},
{x:0,b:4,t:'This is a story about men needing women./I know./Stay anyway.',v:'stay',m:{m:.6}},
{x:1,b:4,t:'Ladies,/I see you by the door./You look great./Come in, sit anywhere.',v:'hall',m:{k:.9}},
{x:1,b:4,t:'A good part of this is about men behaving badly,/and I’m pleased you’ll be witnesses.',v:'seq'},
{x:1,b:4,t:'Nobody here is asking you to be/the furnace,/the nurse/or the rehab.',v:'notjob'},
{x:1,b:4,t:'You have your own fire going, and it’s yours./It happens to be the reason/any of this fucking works at all.',v:'fire'},
{x:2,b:4,t:'An option is a door in a hallway./You can stand out there for years/admiring how many you have.',v:'options'},
{x:2,b:4,t:'The worth of any one of them starts/when you walk through it/and hear the others close.',v:'close',cut:2},
{x:2,b:2,t:'Brothers,/I have knelt at that pool.',v:'pool',m:{h:.5,k:.8}},
{x:2,b:2,t:'I came to it thirsty/and I went home thirsty.',v:'scope'},
{x:2,b:4,t:'I have laughed at the joke./I have loved the band./We call it being nice.',v:'nice'},
{x:3,b:4,t:'Ladies, I have no jokes about Echo./A girl who builds herself around some man’s last sentence/learned it somewhere.',v:'echo',m:{h:.6,k:.8}},
{x:3,b:4,t:'Gentlemen, when a woman agrees with everything you say,/get quiet./Find out what she says when she goes first.',v:'quiet',cut:1},
{x:3,b:4,t:'If a woman has to carry it across the bar/and show it to another woman,/she is spending it.',v:'coin'},
{x:3,b:4,t:'You’ll know the woman who can hold it./You tell her she’s the one,/and it goes in.',v:'hold'},
{x:4,b:4,t:'My turn./The day my marriage ended, I heard/“This is it”/ring through my head.',v:'thisis',m:{k:0,b:0,s:0,h:0,n:.4,p:1}},
{x:4,b:2,t:'I felt my heart/vaporize in my chest.',v:'heart',m:{k:1,b:0,s:0,h:0,n:0,p:1}},
{x:4,b:4,t:'It was handed to me/with all the seriousness of a note/passed in middle school.',v:'note',m:{b:.6,s:0,h:.4,p:1}},
{x:4,b:2,t:'I was no fool to plead./I’d need a lot more grace for myself if I hadn’t.',v:'plead',m:{h:.6,p:1}},
{x:4,b:4,t:'2026 cut me down to the bone./I let go of the warmth at other people’s tables,/and I learned to turn some of the love/toward myself.',v:'mend',m:{p:1}},
{x:5,b:4,t:'So the shell is your job, brothers./If you need company in the dark, call a friend./Call your brother./Call somebody who does it for a living.',v:'call'},
{x:5,b:4,t:'A woman who matters to you/is going to end somebody you used to be./You need that./You won’t do it to yourself, because you like him.',v:'him'},
{x:5,b:4,t:'She was worth all of it/before you opened your mouth./What you owe her/is the telling.',v:'tell'},
{x:5,b:4,t:'Say it early./Say it while her coat/is still on the hook.',v:'coat'},
{x:6,b:2,t:'Ladies, you’ve been patient./This part is yours.',v:'yours'},
{x:6,b:4,t:'A good piece of being the one who picks/is just being the one who stood up./Stand up.',v:'stand'},
{x:6,b:4,t:'And hold us to the same line./When you pick a man,/plenty of us can’t hold it either.',v:'two'},
{x:6,b:2,t:'We ask what you see in us/until you start to wonder.',v:'whyme'},
{x:6,b:4,t:'I’ll be on my knees,/because I don’t know another way/to walk into your room.',v:'kneel',m:{h:.7}},
{x:7,b:4,t:'Men want a woman who can hold/the value of being picked./I still mean it.',v:'one2'},
{x:7,b:4,t:'He needs her, too,/and that one is harder to say/out loud.',v:'outloud'},
{x:7,b:4,t:'She’d like a man/who had somewhere else to be/and came here on purpose,',v:'purpose'},
{x:7,b:4,t:'who told her early what she was worth to him,/and who can hold it/when she picks him back.',v:'house'}];
{let b=0,x=-1;for(const s of SAY){if(s.x!==x){x=s.x;b=0}s.at=b;b+=s.b}} // where each slide starts inside its section

/** The last slide: the knock. */
export const END={x:7,b:4,at:0,v:'knock',t:'So go stand at the edge of the trees, brother,/and ask what the boy asked. Is anyone here?/Then be quiet long enough/to hear something you didn’t say.'};
/** The form of the song: eight parts, and the letter each slide's `x` points at. */
export const FORM='ABABCABD';
